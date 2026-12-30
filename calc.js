'use strict';

// Single-source-of-truth adapter delegating all Switzerland 2026 Parcel Import VAT (8.1% / 2.6%),
// CHF 5 de minimis, BAZG R-69-02 § 2.4 clearance mode, Swiss Post 2026 tariff, private gift CHF 100
// exemption, and MWSTG Art. 7(3)(b)/20a DDP/DAP calculations to calculator-kit v1.1.0 + calc-descriptor.js.
const ChPaketZollCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const CH_2026 = DESCRIPTOR.params.ch2026;

const LAW_META = Object.freeze({
  region: 'CH',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function getZurichTodayIso(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('getZurichTodayIso requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Europe/Zurich',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isStrictIsoDate(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const [y, m, d] = str.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function isLawReviewDue(now = new Date()) {
  const iso = getZurichTodayIso(now);
  return Number(iso.replaceAll('-', '')) >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const TAX_DEMINIMIS_RAPPEN = Number(CH_2026.taxDeMinimisRappen);           // 500 (CHF 5.00)
const POST_STD_THRESHOLD_RAPPEN = Number(CH_2026.postStdThresholdRappen);  // 6300 (CHF 63.00)
const POST_RED_THRESHOLD_RAPPEN = Number(CH_2026.postRedThresholdRappen);  // 19400 (CHF 194.00)
const GIFT_CAP_RAPPEN = Number(CH_2026.giftCapRappen);                     // 10000 (CHF 100.00)
const POST_CAP_RAPPEN = Number(CH_2026.postCapRappen);                     // 7000 (CHF 70.00)

const MAX_GOODS_RAPPEN = 500000000;   // CHF 5,000,000.00
const MAX_ANCILLARY_RAPPEN = 50000000; // CHF 500,000.00
const MAX_CUSTOM_FEE_RAPPEN = 50000;   // CHF 500.00

const VALID_VAT_RATES = Object.freeze(['8.1', '2.6']);
const VALID_SHIPMENT_TYPES = Object.freeze(['commercial_order', 'private_gift']);
const VALID_SELLER_REGIMES = Object.freeze(['recipient_dap', 'registered_ddp']);
const VALID_CARRIERS = Object.freeze(['post_eu', 'post_row', 'custom_courier']);
const VALID_CLEARANCE_MODES = Object.freeze(['simplified_fee_waived', 'ordinary_fee_charged']);
const VALID_BOOL_FLAGS = Object.freeze(['0', '1']);

const DEFAULT_STATE = Object.freeze({
  goodsValueRappen: 8000,
  shippingRappen: 1200,
  insuranceRappen: 0,
  estimatedCustomsDutyRappen: 0,
  vatRatePct: '8.1',
  shipmentType: 'commercial_order',
  sellerRegime: 'recipient_dap',
  carrier: 'post_eu',
  clearanceMode: 'simplified_fee_waived',
  onlinePayDiscount: '0',
  customClearanceFeeRappen: 2000
});

const SCENARIO_PRESETS = Object.freeze({
  euPostOnlineShop: Object.freeze({ ...DEFAULT_STATE }),
  belowCliffBooks: Object.freeze({
    ...DEFAULT_STATE,
    goodsValueRappen: 15000,
    shippingRappen: 1200,
    vatRatePct: '2.6'
  }),
  registeredPlatformDdp: Object.freeze({
    ...DEFAULT_STATE,
    sellerRegime: 'registered_ddp'
  }),
  ordinaryCourierTrap: Object.freeze({
    ...DEFAULT_STATE,
    goodsValueRappen: 5000,
    shippingRappen: 0,
    carrier: 'custom_courier',
    clearanceMode: 'ordinary_fee_charged',
    customClearanceFeeRappen: 2000
  })
});

const MONEY_FIELDS = Object.freeze([
  { chfKey: 'goodsValueChf', rappenKey: 'goodsValueRappen', min: 1, max: MAX_GOODS_RAPPEN },
  { chfKey: 'shippingChf', rappenKey: 'shippingRappen', min: 0, max: MAX_ANCILLARY_RAPPEN },
  { chfKey: 'insuranceChf', rappenKey: 'insuranceRappen', min: 0, max: MAX_ANCILLARY_RAPPEN },
  { chfKey: 'estimatedCustomsDutyChf', rappenKey: 'estimatedCustomsDutyRappen', min: 0, max: MAX_ANCILLARY_RAPPEN },
  { chfKey: 'customClearanceFeeChf', rappenKey: 'customClearanceFeeRappen', min: 0, max: MAX_CUSTOM_FEE_RAPPEN }
]);

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze(Object.keys(DEFAULT_STATE));
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);
const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze(MONEY_FIELDS.map(f => f.chfKey));
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);
const COMPUTE_INPUT_KEY_SET = new Set([
  ...RUNTIME_STATE_ALLOWED_KEYS,
  ...MONEY_FIELDS.map(f => f.chfKey),
  'evaluationDate'
]);

function formatRappenForInput(rappen) {
  const n = typeof rappen === 'bigint' ? Number(rappen) : Number(rappen);
  if (!Number.isSafeInteger(n) || n < 0) return '0.00';
  const whole = Math.floor(n / 100);
  const frac = String(n % 100).padStart(2, '0');
  return `${whole}.${frac}`;
}

function fmtChfRappen(rappen, lang = 'de') {
  const bi = typeof rappen === 'bigint' ? rappen : BigInt(Math.round(Number(rappen || 0)));
  const neg = bi < 0n;
  const abs = neg ? -bi : bi;
  const whole = (abs / 100n).toString();
  const frac = (abs % 100n).toString().padStart(2, '0');
  const sep = lang === 'en' ? ',' : "'";
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  const sign = neg ? '−' : '';
  return `${sign}CHF ${grouped}.${frac}`;
}

function fmtPctBps(bps) {
  const bi = typeof bps === 'bigint' ? bps : BigInt(Math.round(Number(bps || 0)));
  const whole = (bi / 100n).toString();
  const frac = (bi % 100n).toString().padStart(2, '0');
  return `${whole}.${frac}%`;
}

// Strict CHF 2-decimal parser: rejects negatives before rounding, rejects grouping separators, rejects non-strings.
function parseChfRappenStrict(raw, minRappen = 0, maxRappen = MAX_GOODS_RAPPEN) {
  if (typeof raw !== 'string') return { ok: false, rappen: null, reason: 'not-string' };
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, rappen: null, reason: 'empty' };
  if (trimmed.startsWith('-')) return { ok: false, rappen: null, reason: 'negative-not-allowed' };
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) {
    return { ok: false, rappen: null, reason: 'invalid-format' };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 2,
    decimal: '.',
    group: "'",
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(minRappen),
    max: BigInt(maxRappen)
  });
  if (parsed.status !== 'ok') return { ok: false, rappen: null, reason: parsed.reason || 'out-of-range' };
  return { ok: true, rappen: Number(parsed.value), reason: null };
}

function checkPlainKeysOnly(obj, allowedSet) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { ok: false, errorField: null, reason: 'invalid-input-object' };
  }
  if (Object.getOwnPropertySymbols(obj).length > 0) {
    return { ok: false, errorField: null, reason: 'symbol-key-not-allowed' };
  }
  for (const k of Object.getOwnPropertyNames(obj)) {
    const desc = Object.getOwnPropertyDescriptor(obj, k);
    if (!desc || !desc.enumerable) {
      return { ok: false, errorField: k, reason: 'non-enumerable-key' };
    }
    if (!allowedSet.has(k)) {
      return { ok: false, errorField: k, reason: 'unknown-field' };
    }
    if (obj[k] === undefined) {
      return { ok: false, errorField: k, reason: 'undefined-field' };
    }
  }
  return { ok: true, errorField: null, reason: null };
}

function rejectResult(reason, errorField = null) {
  return {
    ok: false,
    actionsAllowed: false,
    reason,
    errorField,
    ruleSetId: null
  };
}

function normalizeStateRuntime(input) {
  const keyCheck = checkPlainKeysOnly(input, COMPUTE_INPUT_KEY_SET);
  if (!keyCheck.ok) return keyCheck;

  const out = { ...DEFAULT_STATE };

  const enumChecks = [
    ['vatRatePct', VALID_VAT_RATES],
    ['shipmentType', VALID_SHIPMENT_TYPES],
    ['sellerRegime', VALID_SELLER_REGIMES],
    ['carrier', VALID_CARRIERS],
    ['clearanceMode', VALID_CLEARANCE_MODES],
    ['onlinePayDiscount', VALID_BOOL_FLAGS]
  ];
  for (const [field, allowed] of enumChecks) {
    if (Object.prototype.hasOwnProperty.call(input, field)) {
      const v = String(input[field]);
      if (!allowed.includes(v)) return { ok: false, errorField: field, reason: 'invalid-enum' };
      out[field] = v;
    }
  }

  for (const mf of MONEY_FIELDS) {
    const hasChf = Object.prototype.hasOwnProperty.call(input, mf.chfKey);
    const hasRappen = Object.prototype.hasOwnProperty.call(input, mf.rappenKey);
    if (hasChf && hasRappen) {
      return { ok: false, errorField: mf.chfKey, reason: 'conflicting-money-fields' };
    }
    if (hasChf) {
      if (typeof input[mf.chfKey] !== 'string') {
        return { ok: false, errorField: mf.chfKey, reason: 'major-unit-must-be-string' };
      }
      const p = parseChfRappenStrict(input[mf.chfKey], mf.min, mf.max);
      if (!p.ok) return { ok: false, errorField: mf.chfKey, reason: p.reason };
      out[mf.rappenKey] = p.rappen;
    } else if (hasRappen) {
      const raw = input[mf.rappenKey];
      if (typeof raw !== 'number' || !Number.isSafeInteger(raw) || raw < mf.min || raw > mf.max) {
        return { ok: false, errorField: mf.rappenKey, reason: 'invalid-rappen' };
      }
      out[mf.rappenKey] = raw;
    }
  }

  // Cross-field statutory & carrier contradiction guards (LAW-SPEC Section 3.2)
  if (out.shipmentType === 'private_gift' && out.sellerRegime === 'registered_ddp') {
    return { ok: false, errorField: 'sellerRegime', reason: 'gift-cannot-be-ddp' };
  }
  if (out.onlinePayDiscount === '1' && out.carrier === 'custom_courier') {
    return { ok: false, errorField: 'onlinePayDiscount', reason: 'online-discount-post-only' };
  }
  if (out.clearanceMode === 'ordinary_fee_charged' && out.sellerRegime === 'registered_ddp') {
    return { ok: false, errorField: 'clearanceMode', reason: 'ordinary-mode-not-ddp' };
  }

  return { ok: true, state: out, errorField: null, reason: null };
}

function stateToEngineInput(s) {
  return {
    goodsValueChf: formatRappenForInput(s.goodsValueRappen),
    shippingChf: formatRappenForInput(s.shippingRappen),
    insuranceChf: formatRappenForInput(s.insuranceRappen),
    estimatedCustomsDutyChf: formatRappenForInput(s.estimatedCustomsDutyRappen),
    vatRatePct: s.vatRatePct,
    shipmentType: s.shipmentType,
    sellerRegime: s.sellerRegime,
    carrier: s.carrier,
    clearanceMode: s.clearanceMode,
    onlinePayDiscount: s.onlinePayDiscount,
    customClearanceFeeChf: formatRappenForInput(s.customClearanceFeeRappen)
  };
}

function computeChPaketZoll(input = {}, options = {}) {
  const norm = normalizeStateRuntime(input);
  if (!norm.ok) return rejectResult(norm.reason, norm.errorField);

  const s = norm.state;
  const evalDate = options.evaluationDate !== undefined
    ? options.evaluationDate
    : (input.evaluationDate !== undefined ? input.evaluationDate : getZurichTodayIso(new Date()));

  if (!isStrictIsoDate(evalDate)) {
    return rejectResult('invalid-evaluation-date', 'evaluationDate');
  }

  const eng = kitEngine.evaluate(stateToEngineInput(s), { evaluationDate: evalDate });
  if (!eng || !eng.actionsAllowed || !eng.snapshot || !eng.snapshot.outputs) {
    const errField = eng?.errors?.[0]?.field || eng?.errorField || null;
    const reason = eng?.reason || 'engine-rejected';
    return rejectResult(reason, errField);
  }

  const o = eng.snapshot.outputs;
  const toNum = v => Number(v);

  return {
    ok: true,
    actionsAllowed: true,
    reason: null,
    errorField: null,
    ruleSetId: eng.snapshot.ruleSetId,
    evaluationDate: evalDate,
    orderSubtotalRappen: toNum(o.orderSubtotalRappen),
    preClearanceBaseRappen: toNum(o.preClearanceBaseRappen),
    isRegisteredDdp: Boolean(o.isRegisteredDdp),
    isGiftExempt: Boolean(o.isGiftExempt),
    isDeMinimisExempt: Boolean(o.isDeMinimisExempt),
    isOrdinaryFeeOnly: Boolean(o.isOrdinaryFeeOnly),
    checkoutVatRappen: toNum(o.checkoutVatRappen),
    recipientCustomsDutyRappen: toNum(o.recipientCustomsDutyRappen),
    recipientClearanceFeeRappen: toNum(o.recipientClearanceFeeRappen),
    vatBaseRappen: toNum(o.vatBaseRappen),
    recipientImportVatRappen: toNum(o.recipientImportVatRappen),
    dueAtDeliveryRappen: toNum(o.dueAtDeliveryRappen),
    totalTaxAndFeesRappen: toNum(o.totalTaxAndFeesRappen),
    totalLandedCostRappen: toNum(o.totalLandedCostRappen),
    effectiveOverheadBps: toNum(o.effectiveOverheadBps),
    swissPostCapApplied: Boolean(o.swissPostCapApplied)
  };
}

function evaluateRuntimeWithDrafts(stateObj, draftsObj = {}, options = {}) {
  const sCheck = checkPlainKeysOnly(stateObj, RUNTIME_STATE_KEY_SET);
  if (!sCheck.ok) return rejectResult(sCheck.reason, sCheck.errorField);
  const dCheck = checkPlainKeysOnly(draftsObj, RUNTIME_DRAFT_KEY_SET);
  if (!dCheck.ok) return rejectResult(dCheck.reason, dCheck.errorField);

  if (Object.keys(draftsObj).length > 0) {
    const firstKey = Object.keys(draftsObj)[0];
    return rejectResult('invalid-draft-input', firstKey);
  }
  return computeChPaketZoll(stateObj, options);
}

const HASH_MAP = Object.freeze([
  ['gv', 'goodsValueRappen', 'money', 1, MAX_GOODS_RAPPEN],
  ['sh', 'shippingRappen', 'money', 0, MAX_ANCILLARY_RAPPEN],
  ['in', 'insuranceRappen', 'money', 0, MAX_ANCILLARY_RAPPEN],
  ['du', 'estimatedCustomsDutyRappen', 'money', 0, MAX_ANCILLARY_RAPPEN],
  ['vr', 'vatRatePct', 'enum', VALID_VAT_RATES],
  ['st', 'shipmentType', 'enum', VALID_SHIPMENT_TYPES],
  ['sr', 'sellerRegime', 'enum', VALID_SELLER_REGIMES],
  ['ca', 'carrier', 'enum', VALID_CARRIERS],
  ['cm', 'clearanceMode', 'enum', VALID_CLEARANCE_MODES],
  ['od', 'onlinePayDiscount', 'enum', VALID_BOOL_FLAGS],
  ['cf', 'customClearanceFeeRappen', 'money', 0, MAX_CUSTOM_FEE_RAPPEN]
]);

function statesEqual(a, b) {
  for (const k of RUNTIME_STATE_ALLOWED_KEYS) {
    if (a[k] !== b[k]) return false;
  }
  return true;
}

function encodeScenarioHash(s) {
  if (statesEqual(s, DEFAULT_STATE)) {
    return '#preset=default';
  }
  const params = new URLSearchParams();
  for (const [shortKey, stateKey, kind] of HASH_MAP) {
    if (kind === 'money') params.set(shortKey, formatRappenForInput(s[stateKey]));
    else params.set(shortKey, String(s[stateKey]));
  }
  return `#${params.toString()}`;
}

function parseScenarioHashStatus(hashStr) {
  if (!hashStr || hashStr === '#') return { status: 'empty', state: null, reason: null };
  const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
  if (!raw.trim()) return { status: 'empty', state: null, reason: null };

  const segments = raw.split('&');
  const seen = new Set();
  const pairs = [];
  for (const seg of segments) {
    if (!seg || !seg.includes('=')) {
      return { status: 'invalid', state: null, reason: 'malformed-hash-segment' };
    }
    const eqIdx = seg.indexOf('=');
    const rawK = seg.slice(0, eqIdx);
    const rawV = seg.slice(eqIdx + 1);
    let k;
    let v;
    try {
      k = decodeURIComponent(rawK.replaceAll('+', ' '));
      v = decodeURIComponent(rawV.replaceAll('+', ' '));
    } catch {
      return { status: 'invalid', state: null, reason: 'malformed-hash-encoding' };
    }
    if (!k || seen.has(k)) {
      return { status: 'invalid', state: null, reason: 'duplicate-or-empty-hash-param' };
    }
    seen.add(k);
    pairs.push([k, v]);
  }

  if (pairs.length === 1 && pairs[0][0] === 'preset' && pairs[0][1] === 'default') {
    return { status: 'valid', state: { ...DEFAULT_STATE }, reason: null };
  }

  const byShort = new Map(HASH_MAP.map(row => [row[0], row]));
  const next = { ...DEFAULT_STATE };
  for (const [k, v] of pairs) {
    if (!byShort.has(k)) {
      return { status: 'invalid', state: null, reason: 'unknown-hash-param' };
    }
    const row = byShort.get(k);
    const [, stateKey, kind] = row;
    if (kind === 'enum') {
      if (!row[3].includes(v)) return { status: 'invalid', state: null, reason: 'invalid-hash-enum' };
      next[stateKey] = v;
    } else {
      const p = parseChfRappenStrict(v, row[3], row[4]);
      if (!p.ok) return { status: 'invalid', state: null, reason: 'invalid-hash-money' };
      next[stateKey] = p.rappen;
    }
  }

  const check = computeChPaketZoll(next, { evaluationDate: '2026-06-15' });
  if (!check.ok) return { status: 'invalid', state: null, reason: check.reason };
  return { status: 'valid', state: next, reason: null };
}

function parseScenarioHash(hashStr) {
  const res = parseScenarioHashStatus(hashStr);
  return res.status === 'valid' ? res.state : null;
}

const api = {
  LAW_META,
  TAX_DEMINIMIS_RAPPEN,
  POST_STD_THRESHOLD_RAPPEN,
  POST_RED_THRESHOLD_RAPPEN,
  GIFT_CAP_RAPPEN,
  POST_CAP_RAPPEN,
  VALID_VAT_RATES,
  VALID_SHIPMENT_TYPES,
  VALID_SELLER_REGIMES,
  VALID_CARRIERS,
  VALID_CLEARANCE_MODES,
  VALID_BOOL_FLAGS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  MONEY_FIELDS,
  getZurichTodayIso,
  isStrictIsoDate,
  isLawReviewDue,
  fmtChfRappen,
  fmtPctBps,
  formatRappenForInput,
  parseChfRappenStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeChPaketZoll,
  evaluateRuntimeWithDrafts
};

if (isNodeCjs) module.exports = api;
return api;
})();
