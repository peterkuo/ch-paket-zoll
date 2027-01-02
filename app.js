'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof ChPaketZollCalc !== 'undefined' ? ChPaketZollCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('ChPaketZollCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
  VALID_VAT_RATES,
  VALID_SHIPMENT_TYPES,
  VALID_SELLER_REGIMES,
  VALID_CARRIERS,
  VALID_CLEARANCE_MODES,
  VALID_BOOL_FLAGS,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  getZurichTodayIso,
  isLawReviewDue,
  fmtChfRappen,
  fmtPctBps,
  formatRappenForInput,
  parseChfRappenStrict,
  encodeScenarioHash,
  parseScenarioHashStatus,
  computeChPaketZoll,
  evaluateRuntimeWithDrafts
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const OPTIN_KEY = 'ch-paket-zoll.storageOptIn';
  const OPTIN_GEN_KEY = 'ch-paket-zoll.storageOptInGen';
  const STORAGE_V2_KEY = 'ch-paket-zoll.state.v2';
  const STORAGE_V1_KEY = 'ch-paket-zoll.state.v1';
  const STORAGE_MIRROR_KEY = 'ch-paket-zoll.state.v2.mirror';
  const LANG_KEY = 'ch-paket-zoll.language';

  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barOrderVal', 'barVatBaseVal', 'barDueVal', 'barLandedVal',
    'importVatOut', 'importVatSub',
    'clearanceOut', 'clearanceSub',
    'checkoutVatOut', 'checkoutVatSub',
    'landedOut', 'landedSub',
    'rowOrderSubtotalOut', 'rowDutyOut', 'rowClearanceOut', 'rowVatBaseOut', 'rowTaxModeOut',
    'traceRuleVal'
  ]);

  const STATE_KEYS = Object.freeze(Object.keys(DEFAULT_STATE));

  // Strict V2 schema: enum + int only
  const stateSchema = CK.createStrictStateSchema({
    goodsValueRappen: { type: 'int', min: 1, max: 500000000, default: DEFAULT_STATE.goodsValueRappen, v2String: true },
    shippingRappen: { type: 'int', min: 0, max: 50000000, default: DEFAULT_STATE.shippingRappen, v2String: true },
    insuranceRappen: { type: 'int', min: 0, max: 50000000, default: DEFAULT_STATE.insuranceRappen, v2String: true },
    estimatedCustomsDutyRappen: { type: 'int', min: 0, max: 50000000, default: DEFAULT_STATE.estimatedCustomsDutyRappen, v2String: true },
    vatRatePct: { type: 'enum', options: [...VALID_VAT_RATES], default: DEFAULT_STATE.vatRatePct },
    shipmentType: { type: 'enum', options: [...VALID_SHIPMENT_TYPES], default: DEFAULT_STATE.shipmentType },
    sellerRegime: { type: 'enum', options: [...VALID_SELLER_REGIMES], default: DEFAULT_STATE.sellerRegime },
    carrier: { type: 'enum', options: [...VALID_CARRIERS], default: DEFAULT_STATE.carrier },
    clearanceMode: { type: 'enum', options: [...VALID_CLEARANCE_MODES], default: DEFAULT_STATE.clearanceMode },
    onlinePayDiscount: { type: 'enum', options: [...VALID_BOOL_FLAGS], default: DEFAULT_STATE.onlinePayDiscount },
    customClearanceFeeRappen: { type: 'int', min: 0, max: 50000, default: DEFAULT_STATE.customClearanceFeeRappen, v2String: true }
  });

  // Strict V2 validator: call stateSchema.isValidV2(parsed) BEFORE v2ToRuntime()
  function validateV2StorageStrict(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
    const keys = Object.keys(parsed);
    if (keys.length === 0) return false;
    if (!stateSchema.isValidV2(parsed)) return false;
    const payload = (parsed.data && typeof parsed.data === 'object' && !Array.isArray(parsed.data))
      ? parsed.data
      : parsed;
    for (const k of STATE_KEYS) {
      if (!Object.prototype.hasOwnProperty.call(payload, k)) return false;
    }
    return true;
  }

  let currentLang = typeof detectLanguage === 'function'
    ? detectLanguage(typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language]) : ['de-CH'])
    : 'de';
  let storageOptIn = false;
  let optInGen = null;
  let knownOptInGenKnown = false;
  let knownOptInGen = null;
  let lastKnownV2Known = false;
  let lastKnownV2Raw = null;
  let pendingClear = false;
  let clearedV2DuringPendingClear = false;
  let storageCorruptError = false;
  let corruptSeenGen = null;
  let corruptSeenRawKnown = false;
  let corruptSeenRaw = undefined;
  let storageBannerMode = 'none';
  let shareIncludeScenario = false;
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;
  let midnightTimer = null;
  let lastEvaluatedDate = null;
  let printDetailsState = null;

  function todayEvaluationDate() {
    return getZurichTodayIso(new Date());
  }

  function t(key) {
    const dict = (typeof messages !== 'undefined' && (messages[currentLang] || messages.de)) || {};
    return Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : '';
  }

  function applyLocaleTexts() {
    document.documentElement.lang = currentLang === 'de' ? 'de-CH' : 'en';
    for (const node of document.querySelectorAll('[data-text]')) {
      const k = node.getAttribute('data-text');
      if (k) node.textContent = t(k);
    }
    for (const node of document.querySelectorAll('[data-aria-label]')) {
      const k = node.getAttribute('data-aria-label');
      if (k) node.setAttribute('aria-label', t(k));
    }
    if (storageBannerMode !== 'none') updateStorageBanner(storageBannerMode);
  }

  function safeGetStorageItem(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch {
      return { ok: false, value: null };
    }
  }

  function captureStorageBaseline() {
    const genRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const v2Res = safeGetStorageItem(STORAGE_V2_KEY);
    if (genRes.ok) {
      knownOptInGenKnown = true;
      knownOptInGen = genRes.value;
    } else {
      knownOptInGenKnown = false;
      knownOptInGen = null;
    }
    if (v2Res.ok) {
      lastKnownV2Known = true;
      lastKnownV2Raw = v2Res.value;
    } else {
      lastKnownV2Known = false;
      lastKnownV2Raw = null;
    }
  }

  function newGenToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const b = new Uint8Array(16);
      crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    return '00000000-0000-4000-8000-000000000000';
  }

  function updateStorageBanner(mode) {
    storageBannerMode = mode;
    const banner = el('storageBanner');
    const txt = el('storageBannerText');
    const btn = el('recoverStorageBtn');
    if (!banner) return;
    if (mode === 'none') {
      banner.hidden = true;
      return;
    }
    if (mode === 'corrupt') {
      if (txt) txt.textContent = t('storageRecoveryMsg');
      if (btn) btn.textContent = t('storageRecoverBtn');
      banner.hidden = false;
    } else if (mode === 'conflict') {
      if (txt) txt.textContent = t('storageConflictMsg');
      if (btn) btn.textContent = t('storageDismissBtn');
      banner.hidden = false;
    }
  }

  // Fail-Fast clearAllAppStorage(): delete data keys FIRST; if ANY fails, abort before touching OPTIN keys
  function clearAllAppStorage() {
    let clearedV2 = false;
    for (const k of [STORAGE_V2_KEY, STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
      try {
        localStorage.removeItem(k);
        if (k === STORAGE_V2_KEY) clearedV2 = true;
      } catch {
        return { ok: false, clearedV2 };
      }
    }
    for (const k of [OPTIN_KEY, OPTIN_GEN_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        return { ok: false, clearedV2 };
      }
    }
    return { ok: true, clearedV2: true };
  }

  function createGatedAdapter(ctrlGen) {
    return {
      writeV2(v2Obj) {
        if (!ctrlGen || pendingClear) return { ok: false, reason: pendingClear ? 'pending-clear' : 'no-gen' };
        if (!lastKnownV2Known || !knownOptInGenKnown) {
          return { ok: false, reason: 'unknown-v2-baseline' };
        }
        const liveOptRes = safeGetStorageItem(OPTIN_KEY);
        const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        if (!liveOptRes.ok || !liveGenRes.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (liveOptRes.value !== '1' || liveGenRes.value !== ctrlGen) {
          return { ok: false, reason: 'stale-gen' };
        }
        const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
        if (!liveV2Res.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (liveV2Res.value !== lastKnownV2Raw) {
          return { ok: false, reason: 'stale-v2-conflict' };
        }
        try {
          const serialized = JSON.stringify(v2Obj);
          localStorage.setItem(STORAGE_V2_KEY, serialized);
          lastKnownV2Known = true;
          lastKnownV2Raw = serialized;
          return { ok: true, reason: null };
        } catch (err) {
          return { ok: false, reason: 'quota-error', err };
        }
      }
    };
  }

  let historyStack = null;

  function syncUndoButtons() {
    if (!historyStack) return;
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function clearAllHistory(cleanState = state) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    if (historyStack) historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  function handleCrossTabRevoke() {
    storageOptIn = false;
    optInGen = null;
    pendingClear = false;
    clearedV2DuringPendingClear = false;
    // Retain baseline knownOptInGen & lastKnownV2Known/lastKnownV2Raw to catch subsequent cross-tab re-opt-in & unowned clear conflicts!
    captureStorageBaseline();
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
    clearAllHistory(state);
    updateStorageBanner('conflict');
  }

  function isValidWritableState() {
    return Boolean(
      lastValidResult &&
      lastValidResult.ok &&
      lastValidResult.actionsAllowed &&
      !activeHashError &&
      !storageCorruptError &&
      !pendingClear &&
      Object.keys(drafts).length === 0
    );
  }

  function saveStateIfOptIn() {
    if (!storageOptIn || !optInGen || !isValidWritableState()) return true;
    const adapter = createGatedAdapter(optInGen);
    const res = adapter.writeV2(stateSchema.runtimeToV2(state));
    if (!res.ok && (res.reason === 'stale-gen' || res.reason === 'stale-v2-conflict')) {
      handleCrossTabRevoke();
      return false;
    }
    if (!res.ok) {
      storageOptIn = false;
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      showToast(t('toastSaveFailed'));
      return false;
    }
    return true;
  }

  function loadInitialStorageAndHash() {
    const optRes = safeGetStorageItem(OPTIN_KEY);
    if (!optRes.ok) {
      storageCorruptError = true;
      storageOptIn = false;
      optInGen = null;
      knownOptInGenKnown = false;
      knownOptInGen = null;
      lastKnownV2Known = false;
      lastKnownV2Raw = null;
      corruptSeenGen = null;
      corruptSeenRawKnown = false;
      corruptSeenRaw = undefined;
      updateStorageBanner('corrupt');
    } else if (optRes.value === '1') {
      const genRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const rawRes = safeGetStorageItem(STORAGE_V2_KEY);
      knownOptInGenKnown = genRes.ok;
      knownOptInGen = genRes.ok ? genRes.value : null;
      lastKnownV2Known = rawRes.ok;
      lastKnownV2Raw = rawRes.ok ? rawRes.value : null;

      const langRes = safeGetStorageItem(LANG_KEY);
      if (langRes.ok && (langRes.value === 'de' || langRes.value === 'en')) {
        currentLang = langRes.value;
      }

      // P1-01: Opted-in with missing OPTIN_GEN or missing STORAGE_V2 enters safe recovery banner & stops autosave
      if (!genRes.ok || genRes.value === null || !rawRes.ok || rawRes.value === null) {
        storageCorruptError = true;
        storageOptIn = false;
        optInGen = null;
        corruptSeenGen = genRes.ok ? genRes.value : null;
        corruptSeenRawKnown = rawRes.ok;
        corruptSeenRaw = rawRes.ok ? rawRes.value : undefined;
        updateStorageBanner('corrupt');
      } else {
        try {
          const parsed = JSON.parse(rawRes.value);
          if (validateV2StorageStrict(parsed)) {
            const candidate = { ...stateSchema.v2ToRuntime(parsed) };
            if (computeChPaketZoll(candidate, { evaluationDate: '2026-06-15' }).ok) {
              state = candidate;
              storageOptIn = true;
              optInGen = genRes.value;
            } else {
              storageCorruptError = true;
              storageOptIn = false;
              optInGen = null;
              corruptSeenGen = genRes.value;
              corruptSeenRawKnown = true;
              corruptSeenRaw = rawRes.value;
              updateStorageBanner('corrupt');
            }
          } else {
            storageCorruptError = true;
            storageOptIn = false;
            optInGen = null;
            corruptSeenGen = genRes.value;
            corruptSeenRawKnown = true;
            corruptSeenRaw = rawRes.value;
            updateStorageBanner('corrupt');
          }
        } catch {
          storageCorruptError = true;
          storageOptIn = false;
          optInGen = null;
          corruptSeenGen = genRes.value;
          corruptSeenRawKnown = true;
          corruptSeenRaw = rawRes.value;
          updateStorageBanner('corrupt');
        }
      }
    } else {
      captureStorageBaseline();
    }

    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
      state = { ...DEFAULT_STATE };
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
  }

  loadInitialStorageAndHash();

  historyStack = CK.createHistoryStack({
    limit: 50,
    initial: { state: { ...state }, drafts: {} }
  });

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 3000);
  }

  function clearStaleHashOnEdit() {
    activeHashError = null;
    if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
      try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
    }
  }

  const PRESET_BTN_MAP = [
    ['euPostOnlineShop', 'presetEuPostBtn'],
    ['belowCliffBooks', 'presetBooksBtn'],
    ['registeredPlatformDdp', 'presetDdpBtn'],
    ['ordinaryCourierTrap', 'presetOrdinaryBtn']
  ];

  function statesMatch(a, b) {
    for (const k of STATE_KEYS) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  if (typeof window !== 'undefined') {
    window.webAppCanReload = () => {
      if (pendingClear) return false;
      if (Object.keys(drafts).length > 0) return false;
      if (!storageOptIn && !statesMatch(state, DEFAULT_STATE)) return false;
      return true;
    };
  }

  function syncControlsFromState() {
    const setSel = (id, v) => { if (el(id)) el(id).value = String(v); };
    setSel('vatRatePctIn', state.vatRatePct);
    setSel('shipmentTypeIn', state.shipmentType);
    setSel('sellerRegimeIn', state.sellerRegime);
    setSel('carrierIn', state.carrier);
    setSel('clearanceModeIn', state.clearanceMode);
    setSel('onlinePayDiscountIn', state.onlinePayDiscount);

    const syncMoney = (domId, draftKey, valRappen) => {
      const inp = el(domId);
      if (!inp) return;
      const isBad = Object.prototype.hasOwnProperty.call(drafts, draftKey);
      if (editingDomId !== domId && !isBad) {
        inp.value = formatRappenForInput(valRappen);
      }
      inp.classList.toggle('is-invalid', isBad);
      inp.setAttribute('aria-invalid', isBad ? 'true' : 'false');
    };

    syncMoney('goodsValueIn', 'goodsValueChf', state.goodsValueRappen);
    syncMoney('shippingIn', 'shippingChf', state.shippingRappen);
    syncMoney('insuranceIn', 'insuranceChf', state.insuranceRappen);
    syncMoney('estimatedCustomsDutyIn', 'estimatedCustomsDutyChf', state.estimatedCustomsDutyRappen);
    syncMoney('customClearanceFeeIn', 'customClearanceFeeChf', state.customClearanceFeeRappen);

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message) {
    lastValidResult = null;
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    for (const id of ['barOrderFill', 'barVatBaseFill', 'barDueFill', 'barLandedFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    const inMsgEl = el('inputValidationMsg');
    if (inMsgEl) {
      inMsgEl.textContent = message;
      inMsgEl.hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    switch (reason) {
      case 'gift-cannot-be-ddp': return t('errGiftDdp');
      case 'online-discount-post-only': return t('errOnlineDiscountCustom');
      case 'ordinary-mode-not-ddp': return t('errOrdinaryDdp');
      case 'out-of-effective-window':
      case 'no-matching-rule-set':
      case 'date-outside-all-rulesets':
      case 'invalid-evaluation-date': return t('errOutOfWindow');
      default: return t('errInvalidInput');
    }
  }

  function render() {
    syncControlsFromState();

    try {
      if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue(new Date());
    } catch { /* ignore */ }

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return false;
    }
    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return false;
    }

    const liveDate = todayEvaluationDate();
    lastEvaluatedDate = liveDate;
    const res = evaluateRuntimeWithDrafts(state, drafts, { evaluationDate: liveDate });
    if (!res.ok || !res.actionsAllowed) {
      setRetracted(errorMessageForReason(res.reason));
      return false;
    }

    lastValidResult = res;
    if (el('validationMsg')) el('validationMsg').hidden = true;
    if (el('inputValidationMsg')) el('inputValidationMsg').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    const f = rp => fmtChfRappen(rp, currentLang);
    if (el('heroTotalOut')) el('heroTotalOut').textContent = f(res.dueAtDeliveryRappen);
    if (el('heroSubOut')) {
      if (res.isRegisteredDdp) {
        el('heroSubOut').textContent = currentLang === 'de'
          ? `Checkout-MWST ${f(res.checkoutVatRappen)} · Bei Zustellung CHF 0.00 · Total ${f(res.totalLandedCostRappen)}`
          : `Checkout VAT ${f(res.checkoutVatRappen)} · Due at delivery CHF 0.00 · Total ${f(res.totalLandedCostRappen)}`;
      } else {
        const dutyPart = res.recipientCustomsDutyRappen > 0
          ? (currentLang === 'de' ? `Zoll ${f(res.recipientCustomsDutyRappen)} + ` : `Duty ${f(res.recipientCustomsDutyRappen)} + `)
          : '';
        el('heroSubOut').textContent = currentLang === 'de'
          ? `${dutyPart}MWST ${f(res.recipientImportVatRappen)} + Verzollung ${f(res.recipientClearanceFeeRappen)} · Total ${f(res.totalLandedCostRappen)}`
          : `${dutyPart}VAT ${f(res.recipientImportVatRappen)} + Clearance ${f(res.recipientClearanceFeeRappen)} · Total ${f(res.totalLandedCostRappen)}`;
      }
    }

    let statusText = t('statusTaxable');
    let statusTone = 'warn';
    if (res.isRegisteredDdp) {
      statusText = t('statusDdp');
      statusTone = 'info';
    } else if (res.isGiftExempt) {
      statusText = t('statusGiftExempt');
      statusTone = 'ok';
    } else if (res.isDeMinimisExempt) {
      statusText = t('statusExemptDeMinimis');
      statusTone = 'ok';
    } else if (res.isOrdinaryFeeOnly) {
      statusText = t('statusOrdinaryFeeOnly');
      statusTone = 'warn';
    }

    const pill = el('statusPill');
    if (pill) {
      pill.textContent = statusText;
      pill.dataset.status = statusTone;
    }

    const maxBar = Math.max(res.totalLandedCostRappen, res.vatBaseRappen, 1);
    const pct = v => `${Math.min(100, Math.round((v / maxBar) * 100))}%`;
    if (el('barOrderFill')) el('barOrderFill').style.width = pct(res.orderSubtotalRappen);
    if (el('barVatBaseFill')) el('barVatBaseFill').style.width = pct(res.vatBaseRappen);
    if (el('barDueFill')) el('barDueFill').style.width = pct(res.dueAtDeliveryRappen);
    if (el('barLandedFill')) el('barLandedFill').style.width = pct(res.totalLandedCostRappen);

    if (el('barOrderVal')) el('barOrderVal').textContent = f(res.orderSubtotalRappen);
    if (el('barVatBaseVal')) el('barVatBaseVal').textContent = f(res.vatBaseRappen);
    if (el('barDueVal')) el('barDueVal').textContent = f(res.dueAtDeliveryRappen);
    if (el('barLandedVal')) el('barLandedVal').textContent = f(res.totalLandedCostRappen);

    const rateLabel = currentLang === 'de' ? `${state.vatRatePct.replace('.', ',')} %` : `${state.vatRatePct}%`;
    if (el('importVatOut')) el('importVatOut').textContent = f(res.recipientImportVatRappen);
    if (el('importVatSub')) {
      el('importVatSub').textContent = res.recipientImportVatRappen > 0
        ? (currentLang === 'de' ? `${rateLabel} auf ${f(res.vatBaseRappen)}` : `${rateLabel} on ${f(res.vatBaseRappen)}`)
        : (currentLang === 'de' ? 'Keine Einfuhrsteuer fällig' : 'No border import VAT');
    }

    if (el('clearanceOut')) el('clearanceOut').textContent = f(res.recipientClearanceFeeRappen);
    if (el('clearanceSub')) {
      if (res.recipientClearanceFeeRappen === 0) {
        el('clearanceSub').textContent = currentLang === 'de' ? 'Keine Empfängergebühr' : 'No recipient fee';
      } else if (res.swissPostCapApplied) {
        el('clearanceSub').textContent = currentLang === 'de' ? 'Post-Maximum CHF 70.00' : 'Swiss Post CHF 70.00 cap';
      } else if (state.carrier === 'custom_courier') {
        el('clearanceSub').textContent = currentLang === 'de' ? 'Kurier (exkl. MWST)' : 'Courier (excl. VAT)';
      } else {
        const z = state.carrier === 'post_eu' ? 'Post EU' : (currentLang === 'de' ? 'Post Welt' : 'Post RoW');
        el('clearanceSub').textContent = state.onlinePayDiscount === '1'
          ? (currentLang === 'de' ? `${z} (−CHF 1.50 online)` : `${z} (−CHF 1.50 online)`)
          : (currentLang === 'de' ? `${z} (exkl. MWST)` : `${z} (excl. VAT)`);
      }
    }

    if (el('checkoutVatOut')) el('checkoutVatOut').textContent = f(res.checkoutVatRappen);
    if (el('checkoutVatSub')) {
      el('checkoutVatSub').textContent = res.isRegisteredDdp
        ? (currentLang === 'de' ? `${rateLabel} ab CHF 0.01 (DDP)` : `${rateLabel} from CHF 0.01 (DDP)`)
        : (currentLang === 'de' ? 'DAP (nicht im Checkout)' : 'DAP (not at checkout)');
    }

    if (el('landedOut')) el('landedOut').textContent = f(res.totalLandedCostRappen);
    if (el('landedSub')) {
      el('landedSub').textContent = currentLang === 'de'
        ? `Aufschlag: ${fmtPctBps(res.effectiveOverheadBps)}`
        : `Overhead: ${fmtPctBps(res.effectiveOverheadBps)}`;
    }

    if (el('rowOrderSubtotalOut')) el('rowOrderSubtotalOut').textContent = f(res.orderSubtotalRappen);
    if (el('rowDutyOut')) el('rowDutyOut').textContent = f(res.recipientCustomsDutyRappen);
    if (el('rowClearanceOut')) el('rowClearanceOut').textContent = f(res.recipientClearanceFeeRappen);
    if (el('rowVatBaseOut')) el('rowVatBaseOut').textContent = f(res.vatBaseRappen);
    if (el('rowTaxModeOut')) el('rowTaxModeOut').textContent = statusText;
    if (el('traceRuleVal')) el('traceRuleVal').textContent = `${res.ruleSetId} (${liveDate})`;

    const pNotice = el('policyNotice');
    if (pNotice) {
      if (res.isRegisteredDdp) {
        pNotice.dataset.tone = 'info';
        pNotice.textContent = t('policyNoticeDdp');
      } else if (res.isGiftExempt) {
        pNotice.dataset.tone = 'ok';
        pNotice.textContent = t('policyNoticeGift');
      } else if (res.isDeMinimisExempt) {
        pNotice.dataset.tone = 'ok';
        pNotice.textContent = state.carrier === 'custom_courier' ? t('policyNoticeDeMinimisCourier') : t('policyNoticeDeMinimis');
      } else if (state.clearanceMode === 'ordinary_fee_charged') {
        pNotice.dataset.tone = 'danger';
        pNotice.textContent = t('policyNoticeOrdinary');
      } else {
        pNotice.dataset.tone = 'warn';
        pNotice.textContent = t('policyNoticeTaxable');
      }
      pNotice.hidden = false;
    }
    return true;
  }

  function commitState(nextState, { pushHistory = true } = {}) {
    state = { ...nextState };
    if (pushHistory && historyStack) {
      historyStack.push({ state: { ...state }, drafts: { ...drafts } });
      syncUndoButtons();
    }
    const ok = render();
    if (ok) saveStateIfOptIn();
    return ok;
  }

  const bindSelect = (domId, key) => {
    el(domId)?.addEventListener('change', e => {
      clearStaleHashOnEdit();
      const next = { ...state, [key]: e.target.value };
      // Smooth UX auto-alignment when switching to incompatible combinations via UI select
      if (key === 'carrier' && next.carrier === 'custom_courier' && next.onlinePayDiscount === '1') {
        next.onlinePayDiscount = '0';
      }
      if (key === 'sellerRegime' && next.sellerRegime === 'registered_ddp') {
        if (next.shipmentType === 'private_gift') next.shipmentType = 'commercial_order';
        if (next.clearanceMode === 'ordinary_fee_charged') next.clearanceMode = 'simplified_fee_waived';
      }
      if (key === 'shipmentType' && next.shipmentType === 'private_gift' && next.sellerRegime === 'registered_ddp') {
        next.sellerRegime = 'recipient_dap';
      }
      commitState(next);
    });
  };
  bindSelect('vatRatePctIn', 'vatRatePct');
  bindSelect('shipmentTypeIn', 'shipmentType');
  bindSelect('sellerRegimeIn', 'sellerRegime');
  bindSelect('carrierIn', 'carrier');
  bindSelect('clearanceModeIn', 'clearanceMode');
  bindSelect('onlinePayDiscountIn', 'onlinePayDiscount');

  const bindMoney = (domId, draftKey, rappenKey, minRappen, maxRappen) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatRappenForInput(state[rappenKey]);
      }
    });
    inp.addEventListener('input', () => {
      clearStaleHashOnEdit();
      const raw = inp.value;
      const parsed = parseChfRappenStrict(raw, minRappen, maxRappen);
      if (parsed.ok) {
        delete drafts[draftKey];
        commitState({ ...state, [rappenKey]: parsed.rappen });
      } else {
        drafts[draftKey] = raw;
        render();
      }
    });
  };

  bindMoney('goodsValueIn', 'goodsValueChf', 'goodsValueRappen', 1, 500000000);
  bindMoney('shippingIn', 'shippingChf', 'shippingRappen', 0, 50000000);
  bindMoney('insuranceIn', 'insuranceChf', 'insuranceRappen', 0, 50000000);
  bindMoney('estimatedCustomsDutyIn', 'estimatedCustomsDutyChf', 'estimatedCustomsDutyRappen', 0, 50000000);
  bindMoney('customClearanceFeeIn', 'customClearanceFeeChf', 'customClearanceFeeRappen', 0, 50000);

  for (const [presetKey, btnId] of PRESET_BTN_MAP) {
    el(btnId)?.addEventListener('click', () => {
      clearStaleHashOnEdit();
      drafts = {};
      editingDomId = null;
      commitState({ ...SCENARIO_PRESETS[presetKey] });
    });
  }

  function performReset() {
    clearStaleHashOnEdit();
    toastUndoSnapshot = { state: { ...state }, drafts: { ...drafts } };
    drafts = {};
    editingDomId = null;
    state = { ...DEFAULT_STATE };
    if (historyStack) {
      historyStack.push({ state: { ...state }, drafts: {} });
      syncUndoButtons();
    }
    const ok = render();
    const savedOk = ok ? saveStateIfOptIn() : true;
    if (savedOk) showToast(t('toastReset'), { withUndo: true });
  }
  el('resetBtn')?.addEventListener('click', performReset);
  el('errorReset')?.addEventListener('click', () => {
    if (el('errorBanner')) el('errorBanner').hidden = true;
    performReset();
  });

  el('undoBtn')?.addEventListener('click', () => {
    if (!toastUndoSnapshot) return;
    clearStaleHashOnEdit();
    state = { ...toastUndoSnapshot.state };
    drafts = {};
    editingDomId = null;
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    if (historyStack) {
      historyStack.push({ state: { ...state }, drafts: {} });
      syncUndoButtons();
    }
    render();
    saveStateIfOptIn();
  });

  el('undoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canUndo()) return;
    const prev = historyStack.undo();
    if (prev) {
      clearStaleHashOnEdit();
      toastUndoSnapshot = null;
      if (el('undoBtn')) el('undoBtn').hidden = true;
      state = { ...prev.state };
      drafts = {};
      editingDomId = null;
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('redoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canRedo()) return;
    const next = historyStack.redo();
    if (next) {
      clearStaleHashOnEdit();
      toastUndoSnapshot = null;
      if (el('undoBtn')) el('undoBtn').hidden = true;
      state = { ...next.state };
      drafts = {};
      editingDomId = null;
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('langToggleBtn')?.addEventListener('click', () => {
    currentLang = currentLang === 'de' ? 'en' : 'de';
    applyLocaleTexts();
    render();
    if (storageOptIn && optInGen && lastKnownV2Known && knownOptInGenKnown && isValidWritableState()) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
      if (liveOptRes.ok && liveGenRes.ok && liveV2Res.ok && liveOptRes.value === '1' && liveGenRes.value === optInGen && liveV2Res.value === lastKnownV2Raw) {
        try { localStorage.setItem(LANG_KEY, currentLang); } catch { /* ignore */ }
      } else if (liveOptRes.ok && liveGenRes.ok && liveV2Res.ok) {
        handleCrossTabRevoke();
      }
    }
  });

  const tabButtons = [...document.querySelectorAll('.tab-btn')];
  function activateTab(btn, { focus = false } = {}) {
    const tab = btn.dataset.tab || 'result';
    const grid = document.querySelector('.workbench-grid');
    if (grid) grid.dataset.activeTab = tab;
    for (const b of tabButtons) {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
      b.setAttribute('tabindex', active ? '0' : '-1');
    }
    if (focus && typeof btn.focus === 'function') btn.focus();
  }
  for (let i = 0; i < tabButtons.length; i++) {
    const btn = tabButtons[i];
    btn.addEventListener('click', () => activateTab(btn));
    btn.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (i + dir + tabButtons.length) % tabButtons.length;
        activateTab(tabButtons[nextIdx], { focus: true });
      }
    });
  }

  function ensureFreshValidResult() {
    const ok = render();
    return ok && lastValidResult && lastValidResult.ok && lastValidResult.actionsAllowed ? lastValidResult : null;
  }

  function buildSummaryText(r) {
    const f = rp => fmtChfRappen(rp, currentLang);
    const rulePrefix = currentLang === 'de' ? 'Regel' : 'Rule';
    return [
      `${t('appTitle')} (2026 · CH)`,
      `${rulePrefix}: ${r.ruleSetId} (${r.evaluationDate})`,
      `${t('rowOrderSubtotalLabel')}: ${f(r.orderSubtotalRappen)}`,
      `${t('rowDutyLabel')}: ${f(r.recipientCustomsDutyRappen)}`,
      `${t('rowClearanceLabel')}: ${f(r.recipientClearanceFeeRappen)}`,
      `${t('rowVatBaseLabel')}: ${f(r.vatBaseRappen)}`,
      `${t('kpiImportVatLabel')}: ${f(r.recipientImportVatRappen)}`,
      `${t('kpiCheckoutVatLabel')}: ${f(r.checkoutVatRappen)}`,
      `${t('heroLabel')}: ${f(r.dueAtDeliveryRappen)}`,
      `${t('kpiLandedLabel')}: ${f(r.totalLandedCostRappen)}`
    ].join('\n');
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch { /* fallback */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  el('copySummaryBtn')?.addEventListener('click', async () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const ok = await copyText(buildSummaryText(r));
    showToast(ok ? t('copied') : t('shareFailed'));
  });

  el('exportCsvBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const rows = [
      ['Metric', 'Value_CHF', 'RuleSet', 'EvaluationDate'],
      ['Order_Subtotal_Net', formatRappenForInput(r.orderSubtotalRappen), r.ruleSetId, r.evaluationDate],
      ['Recipient_Customs_Duty', formatRappenForInput(r.recipientCustomsDutyRappen), r.ruleSetId, r.evaluationDate],
      ['Recipient_Clearance_Fee_Excl_VAT', formatRappenForInput(r.recipientClearanceFeeRappen), r.ruleSetId, r.evaluationDate],
      ['VAT_Base_MWSTG_Art54', formatRappenForInput(r.vatBaseRappen), r.ruleSetId, r.evaluationDate],
      ['Recipient_Import_VAT', formatRappenForInput(r.recipientImportVatRappen), r.ruleSetId, r.evaluationDate],
      ['Checkout_VAT_DDP', formatRappenForInput(r.checkoutVatRappen), r.ruleSetId, r.evaluationDate],
      ['Due_At_Delivery', formatRappenForInput(r.dueAtDeliveryRappen), r.ruleSetId, r.evaluationDate],
      ['Total_Tax_And_Fees', formatRappenForInput(r.totalTaxAndFeesRappen), r.ruleSetId, r.evaluationDate],
      ['Total_Landed_Cost', formatRappenForInput(r.totalLandedCostRappen), r.ruleSetId, r.evaluationDate]
    ];
    const csv = CK.serializeCsvWithBom(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ch-paket-zoll-2026-${r.evaluationDate}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  });

  el('printBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    window.print();
  });

  el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
    shareIncludeScenario = !shareIncludeScenario;
    el('shareIncludeScenarioBtn')?.setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
  });

  async function handleShare(withScenario) {
    const r = ensureFreshValidResult();
    if (!r) return;
    const base = (typeof location !== 'undefined' && location.protocol === 'file:')
      ? 'https://peterkuo.github.io/ch-paket-zoll/'
      : `${location.origin}${location.pathname}${location.search}`;
    const url = withScenario ? `${base}${encodeScenarioHash(state)}` : base;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: t('appTitle'), url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyText(url);
    showToast(ok ? t('shareCopied') : t('shareFailed'));
  }

  el('shareBtn')?.addEventListener('click', () => handleShare(shareIncludeScenario));
  el('share')?.addEventListener('click', () => handleShare(false));

  const helpDialog = el('helpDialog');
  el('help')?.addEventListener('click', () => {
    if (helpDialog && typeof helpDialog.showModal === 'function') helpDialog.showModal();
  });
  el('closeHelpBtn')?.addEventListener('click', () => helpDialog?.close());

  function verifyClearOwnershipAndSnapshot() {
    // P0-01: Fail-closed on unknown V2 or generation baseline!
    if (!lastKnownV2Known || !knownOptInGenKnown) {
      return { ok: false, conflict: false, reason: 'unknown-v2-baseline' };
    }
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
    if (!liveGenRes.ok || !liveV2Res.ok) {
      return { ok: false, conflict: false };
    }
    const expectedGen = optInGen !== null ? optInGen : knownOptInGen;
    const canDelete = !liveGenRes.value || (expectedGen !== null && liveGenRes.value === expectedGen && optInGen !== null);
    if (!canDelete) {
      return { ok: false, conflict: true };
    }
    if (pendingClear) {
      if (clearedV2DuringPendingClear && liveV2Res.value !== null) {
        return { ok: false, conflict: true };
      }
      if (!clearedV2DuringPendingClear && liveV2Res.value !== lastKnownV2Raw) {
        return { ok: false, conflict: true };
      }
    } else if (liveV2Res.value !== lastKnownV2Raw) {
      return { ok: false, conflict: true };
    }
    return { ok: true, conflict: false };
  }

  el('saveLocalBtn')?.addEventListener('click', () => {
    if (storageOptIn) {
      const check = verifyClearOwnershipAndSnapshot();
      if (check.conflict) {
        handleCrossTabRevoke();
        return;
      }
      if (!check.ok) {
        showToast(t('toastClearFailed'));
        return;
      }
      const res = clearAllAppStorage();
      if (!res.ok) {
        storageOptIn = false;
        pendingClear = true;
        clearedV2DuringPendingClear = res.clearedV2;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        updateStorageBanner('conflict');
        showToast(t('toastClearFailed'));
        return;
      }
      storageOptIn = false;
      optInGen = null;
      knownOptInGen = null;
      lastKnownV2Known = true;
      lastKnownV2Raw = null;
      pendingClear = false;
      clearedV2DuringPendingClear = false;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      updateStorageBanner('none');
      showToast(t('toastSavedClear'));
      return;
    }

    if (pendingClear) {
      showToast(t('toastClearFailed'));
      return;
    }

    // P0-01: Fail-closed on unknown V2 or generation baseline before ANY opt-in or manual retry!
    if (!lastKnownV2Known || !knownOptInGenKnown) {
      showToast(t('toastQuotaFail'));
      return;
    }

    const fresh = ensureFreshValidResult();
    if (!fresh || !isValidWritableState()) {
      showToast(t('errInvalidInput'));
      return;
    }

    const liveOptRes = safeGetStorageItem(OPTIN_KEY);
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
    if (!liveOptRes.ok || !liveGenRes.ok || !liveV2Res.ok) {
      showToast(t('toastQuotaFail'));
      return;
    }
    // Catch cross-tab re-opt-in or unowned V2 write while this tab was not opted-in!
    if (liveOptRes.value === '1' && liveGenRes.value && liveGenRes.value !== optInGen) {
      handleCrossTabRevoke();
      return;
    }
    if (optInGen === null && (liveGenRes.value !== knownOptInGen || liveV2Res.value !== lastKnownV2Raw)) {
      handleCrossTabRevoke();
      return;
    }

    const isOwnedRetry = optInGen !== null && liveOptRes.value === '1' && liveGenRes.value === optInGen;
    if (isOwnedRetry) {
      if (liveV2Res.value !== lastKnownV2Raw) {
        handleCrossTabRevoke();
        return;
      }
      const prevStateRaw = liveV2Res.value;
      const nextRaw = JSON.stringify(stateSchema.runtimeToV2(state));
      let wroteV2 = false;
      try {
        localStorage.setItem(STORAGE_V2_KEY, nextRaw);
        wroteV2 = true;
        localStorage.setItem(LANG_KEY, currentLang);
        lastKnownV2Known = true;
        lastKnownV2Raw = nextRaw;
        storageOptIn = true;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
        updateStorageBanner('none');
      } catch {
        if (wroteV2) {
          try {
            if (prevStateRaw !== null) localStorage.setItem(STORAGE_V2_KEY, prevStateRaw);
            else localStorage.removeItem(STORAGE_V2_KEY);
          } catch { /* ignore */ }
        }
        storageOptIn = false;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        showToast(t('toastQuotaFail'));
      }
      return;
    }

    // 2-phase commit with exact per-key pre-write snapshot rollback (NEVER calls clearAllAppStorage()!)
    const prevLangRes = safeGetStorageItem(LANG_KEY);
    if (!prevLangRes.ok) {
      showToast(t('toastQuotaFail'));
      return;
    }
    const prevOptIn = liveOptRes.value;
    const prevGen = liveGenRes.value;
    const prevV2 = liveV2Res.value;
    const prevLang = prevLangRes.value;
    const nextGen = newGenToken();
    const nextRaw = JSON.stringify(stateSchema.runtimeToV2(state));
    let wroteGen = false;
    let wroteV2 = false;
    let wroteLang = false;
    let wroteOptIn = false;
    try {
      localStorage.setItem(OPTIN_GEN_KEY, nextGen);
      wroteGen = true;
      localStorage.setItem(STORAGE_V2_KEY, nextRaw);
      wroteV2 = true;
      localStorage.setItem(LANG_KEY, currentLang);
      wroteLang = true;
      localStorage.setItem(OPTIN_KEY, '1');
      wroteOptIn = true;
      lastKnownV2Known = true;
      lastKnownV2Raw = nextRaw;
      storageOptIn = true;
      optInGen = nextGen;
      knownOptInGenKnown = true;
      knownOptInGen = nextGen;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
      updateStorageBanner('none');
    } catch {
      const curGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (wroteGen && (!curGenRes.ok || curGenRes.value !== nextGen)) {
        // Sibling tab took over ownership mid-transaction; abort rollback immediately!
        handleCrossTabRevoke();
        return;
      }
      const restoreKey = (k, writtenVal, prevVal) => {
        const cur = safeGetStorageItem(k);
        if (!cur.ok || cur.value !== writtenVal) return false;
        try {
          if (prevVal !== null) localStorage.setItem(k, prevVal);
          else localStorage.removeItem(k);
          return true;
        } catch {
          return false;
        }
      };
      if (wroteOptIn) restoreKey(OPTIN_KEY, '1', prevOptIn);
      if (wroteLang) restoreKey(LANG_KEY, currentLang, prevLang);
      if (wroteV2) restoreKey(STORAGE_V2_KEY, nextRaw, prevV2);
      const genRestored = !wroteGen || restoreKey(OPTIN_GEN_KEY, nextGen, prevGen);
      storageOptIn = false;
      optInGen = genRestored ? null : nextGen;
      captureStorageBaseline();
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      showToast(t('toastQuotaFail'));
    }
  });

  el('clearSavedBtn')?.addEventListener('click', () => {
    const check = verifyClearOwnershipAndSnapshot();
    if (check.conflict) {
      handleCrossTabRevoke();
      return;
    }
    if (!check.ok) {
      showToast(t('toastClearFailed'));
      return;
    }
    const res = clearAllAppStorage();
    if (!res.ok) {
      pendingClear = true;
      clearedV2DuringPendingClear = res.clearedV2;
      showToast(t('toastClearFailed'));
      return;
    }
    const wasCorrupt = storageCorruptError;
    storageOptIn = false;
    optInGen = null;
    knownOptInGen = null;
    lastKnownV2Known = true;
    lastKnownV2Raw = null;
    pendingClear = false;
    clearedV2DuringPendingClear = false;
    storageCorruptError = false;
    corruptSeenGen = null;
    corruptSeenRaw = undefined;
    el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
    updateStorageBanner('none');
    if (wasCorrupt) render();
    showToast(t('toastSavedClear'));
  });

  el('recoverStorageBtn')?.addEventListener('click', () => {
    if (storageBannerMode === 'conflict') {
      updateStorageBanner('none');
      return;
    }
    // P0-01: Fail-closed when boot could not read V2 or OPTIN_GEN baseline
    if (!corruptSeenRawKnown || !knownOptInGenKnown) {
      showToast(t('toastClearFailed'));
      return;
    }
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
    if (!liveGenRes.ok || !liveV2Res.ok) {
      showToast(t('toastClearFailed'));
      return;
    }
    if (liveV2Res.value !== corruptSeenRaw) {
      storageCorruptError = false;
      corruptSeenGen = null;
      corruptSeenRawKnown = false;
      corruptSeenRaw = undefined;
      handleCrossTabRevoke();
      render();
      return;
    }
    const canDelete = !liveGenRes.value || (corruptSeenGen !== null && liveGenRes.value === corruptSeenGen);
    if (canDelete) {
      const res = clearAllAppStorage();
      if (!res.ok) {
        pendingClear = true;
        clearedV2DuringPendingClear = res.clearedV2;
        showToast(t('toastClearFailed'));
        return;
      }
    }
    storageCorruptError = false;
    corruptSeenGen = null;
    corruptSeenRawKnown = false;
    corruptSeenRaw = undefined;
    storageOptIn = false;
    optInGen = null;
    knownOptInGenKnown = true;
    knownOptInGen = null;
    lastKnownV2Known = true;
    lastKnownV2Raw = null;
    pendingClear = false;
    clearedV2DuringPendingClear = false;
    updateStorageBanner('none');
    render();
  });

  window.addEventListener('storage', e => {
    if (!e.key || e.key === OPTIN_KEY || e.key === OPTIN_GEN_KEY || e.key === STORAGE_V2_KEY) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
      if (storageOptIn) {
        const genMismatch = !liveOptRes.ok || !liveGenRes.ok || liveOptRes.value !== '1' || liveGenRes.value !== optInGen;
        const v2Mismatch = !liveV2Res.ok || (lastKnownV2Known && liveV2Res.value !== lastKnownV2Raw);
        if (genMismatch || v2Mismatch) {
          handleCrossTabRevoke();
        }
      } else {
        // Keep baseline synchronized or flag conflict when another tab writes while opted out
        if (liveOptRes.ok && liveGenRes.ok && liveOptRes.value === '1' && liveGenRes.value !== knownOptInGen) {
          handleCrossTabRevoke();
        }
      }
    }
  });

  window.addEventListener('beforeprint', () => {
    printDetailsState = [];
    for (const d of document.querySelectorAll('details.sub-section')) {
      printDetailsState.push([d, Boolean(d.open)]);
      d.open = true;
    }
    render();
  });
  window.addEventListener('afterprint', () => {
    if (Array.isArray(printDetailsState)) {
      for (const [d, wasOpen] of printDetailsState) d.open = wasOpen;
      printDetailsState = null;
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') render();
  });
  window.addEventListener('focus', () => render());

  // Live Europe/Zurich 60s date rollover watcher (pagehide / pageshow)
  function startDateRolloverWatcher() {
    clearInterval(midnightTimer);
    midnightTimer = setInterval(() => {
      const today = todayEvaluationDate();
      if (lastEvaluatedDate && today !== lastEvaluatedDate) {
        render();
      }
    }, 60000);
  }
  startDateRolloverWatcher();
  window.addEventListener('pagehide', () => {
    clearInterval(midnightTimer);
    midnightTimer = null;
  });
  window.addEventListener('pageshow', () => {
    startDateRolloverWatcher();
    const today = todayEvaluationDate();
    if (lastEvaluatedDate && today !== lastEvaluatedDate) {
      render();
    }
  });

  // Valid hashchange calls clearAllHistory(state); clearing invalid hash back to "" re-renders valid state
  window.addEventListener('hashchange', () => {
    const h = parseScenarioHashStatus(location.hash);
    if (h.status === 'invalid') {
      activeHashError = h.reason || 'invalid-hash';
      drafts = {};
      editingDomId = null;
      state = { ...DEFAULT_STATE };
      clearAllHistory(state);
    } else if (h.status === 'valid' && h.state) {
      activeHashError = null;
      drafts = {};
      editingDomId = null;
      state = { ...h.state };
      clearAllHistory(state);
    } else {
      activeHashError = null;
    }
    render();
  });

  if (el('version') && typeof RELEASE !== 'undefined') {
    el('version').textContent = RELEASE;
  }
  applyLocaleTexts();
  render();
}

if (isNodeCjs) {
  module.exports = calcMod;
}
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
