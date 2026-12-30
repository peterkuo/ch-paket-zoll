import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { offlineHTML } from './offline.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const DESCRIPTOR = require('../calc-descriptor.js');
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  getZurichTodayIso,
  isStrictIsoDate,
  isLawReviewDue,
  DEFAULT_STATE,
  fmtChfRappen,
  fmtPctBps,
  formatRappenForInput,
  parseChfRappenStrict,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts,
  computeChPaketZoll
} = require('../calc.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
});

test('HTML invariants, ARIA tablist, sibling panelDetail, dialog aria-labelledby, zero inline styles, and SHA-256 CSP offline bundle', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="de-CH"[^>]*\bdata-region="CH"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.match(page, /role="tablist"/);
  assert.match(page, /role="tab"[^>]*aria-controls="panelResult"/);
  assert.match(page, /role="tabpanel"[^>]*aria-labelledby="tabBtnDetail"/);
  assert.match(page, /<dialog id="helpDialog"[^>]*aria-labelledby="helpDialogTitle"/);
  assert.doesNotMatch(page, /\sstyle="/i, 'index.html must have zero inline style="..." attributes');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(read('style.css'), /@media screen and \(max-width: 960px\)/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);

  const builtOffline = offlineHTML();
  assert.equal(read('offline.html'), builtOffline, 'offline.html must match tools/offline.mjs output');
  assert.doesNotMatch(builtOffline, /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  assert.match(builtOffline, /http-equiv="Content-Security-Policy"/);
  assert.match(builtOffline, /script-src 'sha256-/);
  assert.match(builtOffline, /style-src 'sha256-/);
  assert.doesNotMatch(builtOffline, /unsafe-inline/i);
  assert.doesNotMatch(builtOffline, /script-src 'self'/i);
});

test('Bilingual de + en dictionary completeness (including update keys) and de-CH normalization', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['de', 'en']);
  const deKeys = Object.keys(messages.de).sort();
  const enKeys = Object.keys(messages.en).sort();
  assert.deepEqual(enKeys, deKeys);
  const page = read('index.html');
  for (const [lang, dict] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const k of ['checking', 'latest', 'updated', 'updateFailed']) {
      assert.ok(dict[k]?.trim(), `${lang}.${k}`);
    }
    for (const field of deKeys) assert.ok(dict[field]?.trim(), `${lang}.${field}`);
    for (const [, field] of page.matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} referenced in index.html`);
    }
    for (const [, field] of page.matchAll(/data-aria-label="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} aria-label in index.html`);
    }
  }
  assert.equal(matchLanguage('de-CH'), 'de');
  assert.equal(matchLanguage('en-GB'), 'en');
  assert.equal(detectLanguage(['ja-JP']), 'de');
});

test('All 32 independent-hand-calculation Oracles match BOTH computeChPaketZoll AND native descriptor engine', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  assert.ok(oracleDoc.cases.length >= 32, 'Must have 32+ independent Oracles');
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    assert.ok(['statutory-scenario', 'boundary'].includes(c.kind), c.id);
    const res = computeChPaketZoll(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} computeChPaketZoll failed: ${res.reason}`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);

    const nat = nativeEngine.evaluate(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(nat.actionsAllowed, true, `${c.id} native engine failed: ${nat.reason}`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      const natVal = nat.snapshot.outputs[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
        assert.equal(natVal, exp, `${c.id}.native.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
        assert.equal(String(natVal), String(exp), `${c.id}.native.${k}`);
      }
    }
  }
});

test('Dual-layer input validation & cross-field guards: rejects CHF 0.00 goods, contradictions, negatives, numbers, bad dates', () => {
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const baseDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));

  assert.equal(computeChPaketZoll({ goodsValueChf: '0.00' }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(nativeEngine.evaluate({ ...baseDefaults, goodsValueChf: '0.00' }, { evaluationDate: '2026-06-15' }).actionsAllowed, false);

  // Cross-field statutory & carrier contradictions rejected identically in BOTH calc.js AND native descriptor engine (P1-03)
  assert.equal(computeChPaketZoll({ shipmentType: 'private_gift', sellerRegime: 'registered_ddp' }, { evaluationDate: '2026-06-15' }).reason, 'gift-cannot-be-ddp');
  assert.equal(nativeEngine.evaluate({ ...baseDefaults, shipmentType: 'private_gift', sellerRegime: 'registered_ddp' }, { evaluationDate: '2026-06-15' }).actionsAllowed, false);
  assert.equal(computeChPaketZoll({ carrier: 'custom_courier', onlinePayDiscount: '1' }, { evaluationDate: '2026-06-15' }).reason, 'online-discount-post-only');
  assert.equal(nativeEngine.evaluate({ ...baseDefaults, carrier: 'custom_courier', onlinePayDiscount: '1' }, { evaluationDate: '2026-06-15' }).actionsAllowed, false);
  assert.equal(computeChPaketZoll({ clearanceMode: 'ordinary_fee_charged', sellerRegime: 'registered_ddp' }, { evaluationDate: '2026-06-15' }).reason, 'ordinary-mode-not-ddp');
  assert.equal(nativeEngine.evaluate({ ...baseDefaults, clearanceMode: 'ordinary_fee_charged', sellerRegime: 'registered_ddp' }, { evaluationDate: '2026-06-15' }).actionsAllowed, false);

  // P1-04: Rounded VAT <= CHF 5.00 is never charged (61.73 and 61.79 both round to CHF 5.00 -> exempt; 61.80 -> 5.01 -> taxable)
  assert.equal(computeChPaketZoll({ goodsValueChf: '51.73', shippingChf: '10.00', carrier: 'custom_courier' }, { evaluationDate: '2026-06-15' }).recipientImportVatRappen, 0);
  assert.equal(computeChPaketZoll({ goodsValueChf: '51.79', shippingChf: '10.00', carrier: 'custom_courier' }, { evaluationDate: '2026-06-15' }).recipientImportVatRappen, 0);
  assert.equal(computeChPaketZoll({ goodsValueChf: '51.80', shippingChf: '10.00', carrier: 'custom_courier' }, { evaluationDate: '2026-06-15' }).recipientImportVatRappen, 663);

  // Number-type major-unit mismatch rejected
  assert.equal(computeChPaketZoll({ goodsValueChf: 80 }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeChPaketZoll({ shippingChf: 12 }, { evaluationDate: '2026-06-15' }).ok, false);

  // Invalid calendar dates & out-of-window rejected
  assert.equal(isStrictIsoDate('2026-02-30'), false);
  assert.equal(computeChPaketZoll({}, { evaluationDate: '2026-02-30' }).ok, false);
  assert.equal(computeChPaketZoll({}, { evaluationDate: '2027-01-01' }).ok, false);

  // Negatives & grouping rejected
  assert.equal(parseChfRappenStrict('-0.01').ok, false);
  assert.equal(parseChfRappenStrict("1'200.00").ok, false);

  // Conflicting CHF + Rappen, unknown/Symbol/non-enumerable keys rejected
  assert.equal(computeChPaketZoll({ goodsValueChf: '80.00', goodsValueRappen: 8000 }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeChPaketZoll({ unknownField: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(computeChPaketZoll({ [Symbol('x')]: 1 }, { evaluationDate: '2026-06-15' }).ok, false);
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'goodsValueRappen', { value: 8000, enumerable: false });
  assert.equal(computeChPaketZoll(nonEnum, { evaluationDate: '2026-06-15' }).ok, false);
});

test('Scenario hash round-trip, formatters, Europe/Zurich date & directory names', () => {
  assert.equal(encodeScenarioHash(DEFAULT_STATE), '#preset=default');
  assert.deepEqual(parseScenarioHash('#preset=default'), DEFAULT_STATE);

  const custom = { ...DEFAULT_STATE, goodsValueRappen: 15000, vatRatePct: '2.6' };
  const h = encodeScenarioHash(custom);
  assert.deepEqual(parseScenarioHash(h), custom);

  assert.equal(parseScenarioHashStatus('#bad=1').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#&').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#gv=%').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#gv=80.00&gv=90.00').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#st=private_gift&sr=registered_ddp').status, 'invalid');

  assert.equal(fmtChfRappen(159300, 'de'), "CHF 1'593.00");
  assert.equal(fmtChfRappen(159300, 'en'), 'CHF 1,593.00');
  assert.equal(fmtPctBps(2662), '26.62%');
  assert.equal(formatRappenForInput(8000), '80.00');
  assert.equal(typeof getZurichTodayIso(new Date('2026-06-15T12:00:00Z')), 'string');
  assert.equal(isLawReviewDue(new Date('2026-12-30T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2026-12-31T12:00:00Z')), true);
  assert.equal(evaluateRuntimeWithDrafts(DEFAULT_STATE, { goodsValueChf: 'abc' }, { evaluationDate: '2026-06-15' }).ok, false);
  assert.equal(LAW_META.timeZone, 'Europe/Zurich');
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('Strict V2 persistence, cross-tab conflict, hashchange recovery, webAppCanReload & sw.js checkAndUpdate', async () => {
  function bootApp({ initialStorage = {}, initialHash = '', nowIso = '2026-06-15T12:00:00Z', failSetKey = null, failRemoveKey = null, failGetKey = null } = {}) {
    const store = new Map(Object.entries(initialStorage));
    const currentNow = new Date(nowIso);
    let throwSetKey = failSetKey;
    let throwRemoveKey = failRemoveKey;
    let throwGetKey = failGetKey;
    const nodes = new Map();
    const makeEl = id => {
      if (nodes.has(id)) return nodes.get(id);
      const listeners = new Map();
      const attrs = new Map();
      const n = {
        id,
        value: '',
        textContent: '',
        hidden: false,
        disabled: false,
        dataset: {},
        style: {},
        classList: {
          _set: new Set(),
          add(c) { this._set.add(c); },
          remove(c) { this._set.delete(c); },
          toggle(c, f) { if (f === undefined ? !this._set.has(c) : f) this._set.add(c); else this._set.delete(c); }
        },
        getAttribute: k => attrs.get(k) ?? null,
        setAttribute: (k, v) => attrs.set(k, String(v)),
        addEventListener: (ev, fn) => {
          if (!listeners.has(ev)) listeners.set(ev, []);
          listeners.get(ev).push(fn);
        },
        dispatch(ev, payload = {}) {
          for (const fn of listeners.get(ev) || []) fn({ target: n, ...payload });
        },
        click() { this.dispatch('click'); }
      };
      nodes.set(id, n);
      return n;
    };

    const FakeDate = class extends Date {
      constructor(...args) { super(...(args.length ? args : [currentNow.getTime()])); }
      static now() { return currentNow.getTime(); }
    };

    const localStorage = {
      getItem: k => {
        if (throwGetKey && (throwGetKey === '*' || k === throwGetKey)) throw new Error('StorageReadBlocked');
        return store.has(k) ? store.get(k) : null;
      },
      setItem: (k, v) => {
        if (throwSetKey && k === throwSetKey) throw new Error('QuotaExceededError');
        store.set(k, String(v));
      },
      removeItem: k => {
        if (throwRemoveKey && (throwRemoveKey === '*' || k === throwRemoveKey)) throw new Error('RemoveBlocked');
        store.delete(k);
      }
    };

    const winListeners = new Map();
    const locObj = { protocol: 'https:', origin: 'https://example.test', pathname: '/ch-paket-zoll/', search: '', hash: initialHash };
    const winObj = {
      print: () => {},
      addEventListener: (ev, fn) => {
        if (!winListeners.has(ev)) winListeners.set(ev, []);
        winListeners.get(ev).push(fn);
      },
      dispatch(ev, payload = {}) {
        for (const fn of winListeners.get(ev) || []) fn(payload);
      }
    };

    const ctx = {
      Date: FakeDate,
      Intl, URLSearchParams, Math, JSON, BigInt, Object, Array, Number, String, Boolean, Map, Set, Uint8Array,
      setTimeout: () => 1,
      clearTimeout: () => {},
      setInterval: () => 1,
      clearInterval: () => {},
      crypto: { randomUUID: () => 'gen-ch-1111-2222-3333-444444444444' },
      location: locObj,
      history: { state: null, replaceState: () => {} },
      navigator: { languages: ['de-CH'], language: 'de-CH', clipboard: { writeText: async () => {} } },
      localStorage,
      window: winObj,
      document: {
        documentElement: { lang: 'de-CH' },
        visibilityState: 'visible',
        getElementById: id => makeEl(id),
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener: () => {}
      },
      RELEASE: 'v001',
      messages,
      detectLanguage,
      CalculatorKit: CK,
      CalculatorDescriptor: DESCRIPTOR,
      ChPaketZollCalc: require('../calc.js')
    };
    ctx.globalThis = ctx;
    runInNewContext(read('app.js'), ctx);
    return {
      store, nodes, winObj, locObj, ctx,
      setThrowSet: k => { throwSetKey = k; },
      setThrowRemove: k => { throwRemoveKey = k; },
      setThrowGet: k => { throwGetKey = k; }
    };
  }

  // 1. Corrupt V2 storage triggers banner and retracted output
  const corruptBoot = bootApp({
    initialStorage: {
      'ch-paket-zoll.storageOptIn': '1',
      'ch-paket-zoll.storageOptInGen': 'g1',
      'ch-paket-zoll.state.v2': '{}'
    }
  });
  assert.equal(corruptBoot.nodes.get('heroTotalOut').textContent, '—');
  assert.equal(corruptBoot.nodes.get('storageBanner').hidden, false);

  // 2. Invalid hashchange retracts; clearing back to "" restores valid state
  const hashBoot = bootApp({ initialHash: '#bad=1' });
  assert.equal(hashBoot.nodes.get('heroTotalOut').textContent, '—');
  hashBoot.locObj.hash = '';
  hashBoot.winObj.dispatch('hashchange');
  assert.equal(hashBoot.nodes.get('heroTotalOut').textContent, 'CHF 24.49');

  // 3. Opt-in 2-phase commit, cross-tab re-opt-in conflict & webAppCanReload
  const optBoot = bootApp();
  assert.equal(optBoot.winObj.webAppCanReload(), true);
  optBoot.nodes.get('saveLocalBtn').click();
  assert.equal(optBoot.store.get('ch-paket-zoll.storageOptIn'), '1');
  // Simulate another tab overwriting OPTIN_GEN_KEY
  optBoot.store.set('ch-paket-zoll.storageOptInGen', 'other-tab-gen');
  optBoot.winObj.dispatch('storage', { key: 'ch-paket-zoll.storageOptInGen' });
  assert.equal(optBoot.nodes.get('storageBanner').hidden, false);
  // Attempting to re-opt-in while another tab owns gen is blocked
  optBoot.nodes.get('saveLocalBtn').click();
  assert.equal(optBoot.store.get('ch-paket-zoll.storageOptInGen'), 'other-tab-gen');

  // 4. P0-01: Unknown V2 baseline on boot blocks opt-in, clear, and recover even after storage becomes readable
  const unknownBaseBoot = bootApp({
    initialStorage: { 'ch-paket-zoll.state.v2': '{"sentinel":true}' },
    failGetKey: 'ch-paket-zoll.state.v2'
  });
  unknownBaseBoot.setThrowGet(null);
  unknownBaseBoot.nodes.get('saveLocalBtn').click();
  assert.equal(unknownBaseBoot.store.get('ch-paket-zoll.storageOptIn'), undefined);
  assert.equal(unknownBaseBoot.store.get('ch-paket-zoll.state.v2'), '{"sentinel":true}');
  unknownBaseBoot.nodes.get('clearSavedBtn').click();
  assert.equal(unknownBaseBoot.store.get('ch-paket-zoll.state.v2'), '{"sentinel":true}');

  // 5. P1-01: Boot with OPTIN='1' and missing V2 OR missing OPTIN_GEN enters safe recovery banner & stops autosave
  const missingV2Boot = bootApp({
    initialStorage: { 'ch-paket-zoll.storageOptIn': '1', 'ch-paket-zoll.storageOptInGen': 'g1' }
  });
  assert.equal(missingV2Boot.nodes.get('storageBanner').hidden, false);
  assert.equal(missingV2Boot.nodes.get('heroTotalOut').textContent, '—');
  missingV2Boot.nodes.get('presetBooksBtn').click();
  assert.equal(missingV2Boot.store.get('ch-paket-zoll.state.v2'), undefined);

  const missingGenBoot = bootApp({
    initialStorage: { 'ch-paket-zoll.storageOptIn': '1', 'ch-paket-zoll.state.v2': '{"goodsValueRappen":"8000"}' }
  });
  assert.equal(missingGenBoot.nodes.get('storageBanner').hidden, false);
  assert.equal(missingGenBoot.nodes.get('heroTotalOut').textContent, '—');

  // 5b. P1-01 (R2): First opt-in write failure must restore ONLY written keys and NEVER delete pre-existing V2
  for (const failKey of ['ch-paket-zoll.storageOptInGen', 'ch-paket-zoll.state.v2']) {
    const rbBoot = bootApp({
      initialStorage: { 'ch-paket-zoll.state.v2': '{"preexisting":true}' },
      failSetKey: failKey
    });
    rbBoot.nodes.get('saveLocalBtn').click();
    assert.equal(rbBoot.store.get('ch-paket-zoll.state.v2'), '{"preexisting":true}', `pre-existing V2 preserved on ${failKey} failure`);
    assert.equal(rbBoot.store.get('ch-paket-zoll.storageOptIn'), undefined);
    assert.equal(rbBoot.store.get('ch-paket-zoll.storageOptInGen'), undefined);
  }

  // 6. sw.js: checkAndUpdate NEVER deletes nextCache; prime-installed/browser do 0 addAll & 0 fetch (P1-02); query-string nav falls back to ./index.html (P1-05)
  let deletedCaches = [];
  let addAllCount = 0;
  let fetchCount = 0;
  const swListeners = new Map();
  const swCtx = {
    RELEASE: 'v001',
    importScripts: () => {},
    URL,
    fetch: async () => { fetchCount++; return { ok: true, text: async () => "const RELEASE = 'v002';" }; },
    caches: {
      open: async name => ({
        match: async req => {
          if (name === 'ch-paket-zoll-v002') return null;
          const u = typeof req === 'string' ? req : req?.url;
          if (u === './index.html') return { ok: true, body: 'INDEX_HTML' };
          if (typeof req === 'string') return { ok: true };
          return null;
        },
        addAll: async () => { addAllCount++; throw new Error('network-fail'); }
      }),
      delete: async k => { deletedCaches.push(k); return true; },
      keys: async () => []
    },
    self: {
      location: { origin: 'https://example.test' },
      addEventListener: (ev, fn) => swListeners.set(ev, fn),
      skipWaiting: () => {},
      clients: { claim: async () => {} }
    }
  };
  runInNewContext(read('sw.js'), swCtx);

  // P1-02: prime-installed & prime-browser must NOT call addAll or fetch
  for (const ping of ['prime-installed', 'prime-browser']) {
    let pingRes = null;
    let wp = null;
    swListeners.get('message')({
      data: ping,
      ports: [{ postMessage: v => { pingRes = v; } }],
      waitUntil: p => { wp = p; }
    });
    await wp;
    assert.equal(pingRes, true);
  }
  assert.equal(addAllCount, 0);
  assert.equal(fetchCount, 0);

  // P1-05: query-string navigation fallback to cached ./index.html
  let navRespPromise = null;
  swListeners.get('fetch')({
    request: { method: 'GET', mode: 'navigate', url: 'https://example.test/ch-paket-zoll/?utm=1' },
    respondWith: p => { navRespPromise = p; }
  });
  const navResp = await navRespPromise;
  assert.equal(navResp.body, 'INDEX_HTML');
  assert.equal(fetchCount, 0);

  // checkAndUpdate never deletes nextCache on failure
  let posted = 'unset';
  let waitPromise = null;
  swListeners.get('message')({
    data: 'check-and-update',
    ports: [{ postMessage: v => { posted = v; } }],
    waitUntil: p => { waitPromise = p; }
  });
  await waitPromise;
  assert.equal(posted, null);
  assert.deepEqual(deletedCaches, []);
});
