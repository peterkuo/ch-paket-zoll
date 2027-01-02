'use strict';

// Bilingual Switzerland (de / de-CH + en) locale dictionary for ch-paket-zoll (2026).
const messages = {
  de: {
    appTitle: 'Schweiz Paket-Zoll & Einfuhrsteuer',
    regionBadge: 'CH · 2026 BAZG',
    langToggleLabel: 'EN',
    ariaLangToggle: 'Switch language to English',
    ariaUndo: 'Rückgängig',
    ariaRedo: 'Wiederholen',
    ariaShare: 'App-Link teilen',
    ariaHelp: 'Hilfe und Einstellungen',
    ariaMobileTabs: 'Rechner-Bereiche',
    ariaPresets: 'Szenario-Vorlagen',
    tabResult: 'Ergebnis',
    tabInput: 'Eingaben',
    tabDetail: 'Details',
    heroLabel: 'Bei Zustellung fällig (Importkosten 2026)',
    barOrderLabel: 'Ware + Versand',
    barVatBaseLabel: 'MWST-Basis',
    barDueLabel: 'Importkosten',
    barLandedLabel: 'Gesamtkosten',
    kpiImportVatLabel: 'Einfuhrsteuer (MWST)',
    kpiClearanceLabel: 'Verzollungskosten',
    kpiCheckoutVatLabel: 'Checkout-MWST (DDP)',
    kpiLandedLabel: 'Gesamtkosten total',
    copySummary: 'Zusammenfassung kopieren',
    exportCsv: 'CSV exportieren',
    printBtn: 'A4 drucken',
    shareBtn: 'Teilen',
    shareIncludeLabel: 'Szenario anhängen',
    compareTitle: 'BAZG 2026 Bemessungsgrundlage & Verfahren',
    traceLabel: 'Aktive Regel',
    rowOrderSubtotalLabel: 'Warenwert + Versand/Verpackung + Versicherung',
    rowDutyLabel: 'Zollabgaben Empfänger (Industriezölle 0 %)',
    rowClearanceLabel: 'Verzollungskosten (exkl. MWST, in MWST-Basis)',
    rowVatBaseLabel: 'MWST-Bemessungsgrundlage (Art. 54 MWSTG)',
    rowTaxModeLabel: 'Abgaben- & Verfahrensstatus',
    inputsTitle: 'Sendung, Händler-Status & Verzollung',
    reset: 'Zurücksetzen',
    presetEuPost: 'EU-Shop CHF 92',
    presetBooks: 'Bücher 2,6 % frei',
    presetDdp: 'DDP-Plattform',
    presetOrdinary: 'Ordentl. Kurier',
    goodsValueLabel: 'Warenwert netto (CHF, ohne ausl./CH-MWST)',
    goodsValueHint: 'Netto-Kaufpreis (oder Marktwert bei Geschenken). Bei Geschenken gilt CHF 100 nur für den reinen Warenwert.',
    shippingLabel: 'Versand, Verpackung & Nebenkosten (CHF)',
    insuranceLabel: 'Transportversicherung (CHF)',
    vatRateLabel: 'MWST-Steuersatz (Einfuhr / Inland 2026)',
    vat81Opt: '8,1 % — Normalsatz (Elektronik, Kleidung, Kosmetik)',
    vat26Opt: '2,6 % — Reduziert (Bücher, Lebensmittel, Medikamente, Monatshygiene)',
    shipmentTypeLabel: 'Sendungsart',
    typeCommercialOpt: 'Online-Einkauf / Warensendung (Post & Kurier)',
    typeGiftOpt: 'Privatgeschenk von Privat an Privat (≤ CHF 100 Warenwert frei)',
    sellerRegimeLabel: 'Händler- / Plattform-Status (vom Nutzer bestätigt)',
    regimeDapOpt: 'Unregistriert / DAP (Empfänger zahlt Importkosten bei Zustellung)',
    regimeDdpOpt: 'MWST-registriert / Full DDP (CH-MWST ab CHF 0.01 im Checkout)',
    carrierSectionTitle: 'Transporteur, Verzollungsverfahren & Agrarzoll',
    carrierLabel: 'Transporteur / Verzollungstarif',
    carrierPostEuOpt: 'Die Post — EU & Überseegebiete (CHF 13 + 3 %, max. CHF 70)',
    carrierPostRowOpt: 'Die Post — Übrige Länder / Welt (CHF 16 + 3 %, max. CHF 70)',
    carrierCustomOpt: 'Kurier / Eigene Gebühr (DHL, UPS, FedEx, DPD)',
    clearanceModeLabel: 'Verzollungsverfahren (BAZG R-69-02 § 2.4)',
    modeSimplifiedOpt: 'Vereinfacht — Gebühr entfällt bei abgabenfreier Sendung (Post)',
    modeOrdinaryOpt: 'Ordentlich (e-dec) — Gebühr zählt vor 5-CHF-Prüfung zur MWST-Basis',
    onlineDiscountLabel: 'Post-App Onlinezahlung («Importkosten online bezahlen»)',
    onlineNoOpt: 'Standard (kein Online-Rabatt)',
    onlineYesOpt: 'Ja — CHF 1.50 Rabatt auf Post-Grundpreis',
    customFeeLabel: 'Kurier-Verzollungsgebühr exkl. MWST (CHF)',
    dutyLabel: 'Agrar-Zollabgabe laut Tares (CHF, Industrie = 0.00)',
    dutyHint: 'Industriezölle seit 01.01.2024 = 0 %. Zollbeträge ≤ CHF 5.00 werden nicht erhoben.',
    statusExemptDeMinimis: 'Abgabenfrei · 5-CHF-Grenze',
    statusGiftExempt: 'Abgabenfrei · Geschenk ≤ CHF 100',
    statusDdp: 'DDP · CH-MWST im Checkout bezahlt',
    statusTaxable: 'Abgabenpflichtig bei Zustellung',
    statusOrdinaryFeeOnly: 'MWST ≤ CHF 5 frei · Kuriergebühr fällig',
    statusInvalid: 'Eingabe prüfen',
    policyNoticeDeMinimis: 'Post-Richtwert: Abgabenfrei bis CHF 62 (8,1 %) bzw. CHF 193 (2,6 %); Post-FAQ ab CHF 63 / CHF 194 steuerpflichtig (mathem. Grenze CHF 61.72 / CHF 192.30). Keine Reise-Freigrenze (CHF 150)!',
    policyNoticeDeMinimisCourier: 'Kurier (vereinfacht): Einfuhrsteuer bis gerundet CHF 5.00 bleibt abgabenfrei (≤ CHF 61.79 bei 8,1 % bzw. ≤ CHF 192.49 bei 2,6 %; gerundet auf 1 Rappen). Keine Reise-Freigrenze (CHF 150)!',
    policyNoticeGift: 'Privatgeschenke (Privat an Privat, aussen als «Geschenk» markiert, ohne Alkohol/Tabak) sind bis CHF 100 reinem Warenwert ohne Versandkosten abgabenfrei.',
    policyNoticeDdp: 'Full DDP (Art. 7 Abs. 3 Bst. b / Art. 20a MWSTG): CH-MWST wird ab CHF 0.01 im Checkout auf den Nettobetrag erhoben. Für Empfänger fallen bei Zustellung CHF 0.00 an.',
    policyNoticeOrdinary: 'BAZG R-69-02 § 2.4: Im ordentlichen Verfahren zählt die erhobene Verzollungsgebühr bereits vor der 5-CHF-Prüfung zur MWST-Bemessungsgrundlage und bleibt auch bei steuerfreier MWST geschuldet.',
    policyNoticeTaxable: 'Art. 54 MWSTG & Post CH AG: Verzollungskosten (exkl. MWST) sind Bestandteil der Einfuhrsteuer-Bemessungsgrundlage. Industriezölle = 0 %; nicht für Reiseverkehr (CHF 150).',
    lawReviewText: 'Hinweis: Das Prüffenster für 2026 ist erreicht. Bitte aktuelle BAZG-, ESTV- und Post-Tarife prüfen.',
    storageRecoveryMsg: 'Gespeicherte Daten konnten nicht gelesen werden oder sind inkompatibel. Standardwerte sind aktiv.',
    storageRecoverBtn: 'Speicher zurücksetzen',
    storageConflictMsg: 'Gespeicherte Daten wurden in einem anderen Tab geändert. Automatisches Speichern wurde pausiert.',
    storageDismissBtn: 'Schliessen',
    errorRecovery: 'Unerwarteter Fehler. Bitte Eingaben zurücksetzen oder Seite neu laden.',
    errInvalidInput: 'Bitte gültige CHF-Beträge (ohne Vorzeichen/Trennzeichen, max. 2 Dezimalstellen) eingeben.',
    errGiftDdp: 'Privatgeschenk und MWST-registrierter DDP-Händler schliessen sich aus.',
    errOnlineDiscountCustom: 'Der CHF-1.50-Online-Rabatt gilt nur für Die Post (EU / Welt), nicht für eigene Kuriergebühren.',
    errOrdinaryDdp: 'Das ordentliche Empfänger-Verzollungsverfahren gilt nicht im Full-DDP-Modus.',
    errOutOfWindow: 'Ausserhalb des aktiven Gesetzesfensters 2026 (01.01.2026–31.12.2026).',
    errInvalidHash: 'Der geteilte Szenario-Link ist ungültig. Standardwerte geladen (gespeicherte Daten blieben unberührt).',
    errCorruptStorage: 'Lokaler Speicher ist beschädigt. Bitte «Speicher zurücksetzen» wählen.',
    helpTitle: 'Hilfe, Offizielle Quellen & Lokaler Speicher',
    closeBtn: 'Schliessen',
    saveLocalLabel: 'Eingaben in diesem Browser speichern',
    clearSavedBtn: 'Gespeicherte Daten löschen',
    sourcesTitle: 'Offizielle Schweizer Primärquellen (2026)',
    sourcesBody: 'BAZG (bazg.admin.ch: Empfangen von Briefen und Paketen, Bemessungsgrundlagen Art. 54 MWSTG, R-69-02 § 2.4, Geschenksendungen & R-18-03, Aufhebung Industriezölle per 01.01.2024) · Fedlex (MWSTG SR 641.20 Art. 7(3)(b), 20a, 25, 53–55; EFD-Verordnung SR 641.204 Art. 1(a)&(d)) · ESTV (MWST-Steuersätze 8,1%/2,6%, Versandhandel & Plattformbesteuerung) · Die Post (post.ch: Preise Importverzollung 2026 CHF 13/16 + 3 %, max. CHF 70, −CHF 1.50 online; FAQ CHF 63/194). Rundung je Position auf 1 Rappen (kaufmännisch); Post-Rechnungen können auf 5 Rappen runden. Ohne Alkohol-, Tabak- und Reiseverkehr-Freigrenze (CHF 150).',
    updates: 'Updates & Offline-Kopie',
    updateBtn: 'Nach Update suchen',
    browserUpdates: 'Diese Web-App speichert Updates automatisch für die Offline-Nutzung.',
    checking: 'Suche nach Updates…',
    latest: 'Bereits auf dem neuesten Stand.',
    updated: 'Update bereit — wird beim nächsten Start aktiv.',
    updateFailed: 'Update-Prüfung fehlgeschlagen.',
    offlineLink: 'Offline-HTML herunterladen',
    downloadHelp: 'Eigenständige Offline-Datei mit SHA-256 CSP (ohne Internet nutzbar).',
    pastVersionsSummary: 'Frühere Versionen',
    copied: 'Zusammenfassung kopiert.',
    csvDownloaded: 'CSV heruntergeladen.',
    shareCopied: 'Link in die Zwischenablage kopiert.',
    shareFailed: 'Kopieren nicht möglich.',
    toastReset: 'Auf Standardwerte zurückgesetzt.',
    undoBtn: 'Rückgängig',
    toastSavedClear: 'Gespeicherte Daten gelöscht.',
    toastSaveFailed: 'Speichern im Browser fehlgeschlagen.',
    toastQuotaFail: 'Browser-Speicher voll oder blockiert.',
    toastClearFailed: 'Speicher konnte nicht vollständig gelöscht werden.',
    author: "TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.",
    shareApp: "Diese App teilen"
  },
  en: {
    appTitle: 'Switzerland Parcel Import VAT & Customs',
    regionBadge: 'CH · 2026 FOCBS',
    langToggleLabel: 'DE',
    ariaLangToggle: 'Sprache auf Deutsch wechseln',
    ariaUndo: 'Undo',
    ariaRedo: 'Redo',
    ariaShare: 'Share app link',
    ariaHelp: 'Help and settings',
    ariaMobileTabs: 'Calculator sections',
    ariaPresets: 'Scenario presets',
    tabResult: 'Result',
    tabInput: 'Inputs',
    tabDetail: 'Details',
    heroLabel: 'Due at Delivery (2026 Import Costs)',
    barOrderLabel: 'Goods + Ship',
    barVatBaseLabel: 'VAT Base',
    barDueLabel: 'Import Due',
    barLandedLabel: 'Landed Cost',
    kpiImportVatLabel: 'Import VAT (MWST)',
    kpiClearanceLabel: 'Clearance Fee',
    kpiCheckoutVatLabel: 'Checkout VAT (DDP)',
    kpiLandedLabel: 'Total Landed Cost',
    copySummary: 'Copy summary',
    exportCsv: 'Export CSV',
    printBtn: 'Print A4',
    shareBtn: 'Share',
    shareIncludeLabel: 'Include scenario',
    compareTitle: 'FOCBS 2026 Tax Base & Clearance Procedure',
    traceLabel: 'Active rule',
    rowOrderSubtotalLabel: 'Goods + Shipping/Packaging + Insurance',
    rowDutyLabel: 'Recipient Customs Duty (Industrial = 0%)',
    rowClearanceLabel: 'Clearance Fee (excl. VAT, inside VAT base)',
    rowVatBaseLabel: 'Import VAT Base (MWSTG Art. 54)',
    rowTaxModeLabel: 'Tax & Procedure Status',
    inputsTitle: 'Shipment, Seller Regime & Clearance',
    reset: 'Reset',
    presetEuPost: 'EU Shop CHF 92',
    presetBooks: 'Books 2.6% Free',
    presetDdp: 'DDP Platform',
    presetOrdinary: 'Ordinary Courier',
    goodsValueLabel: 'Net Goods Value (CHF, excl. foreign/CH VAT)',
    goodsValueHint: 'Net purchase price (or market value for gifts). Private CHF 100 gift exemption checks pure goods value only.',
    shippingLabel: 'Shipping, Packaging & Ancillary Costs (CHF)',
    insuranceLabel: 'Transport Insurance (CHF)',
    vatRateLabel: 'Swiss VAT Rate (Import / Domestic 2026)',
    vat81Opt: '8.1% — Standard Rate (Electronics, Apparel, Cosmetics)',
    vat26Opt: '2.6% — Reduced Rate (Books, Food, Medicines, Menstrual Hygiene)',
    shipmentTypeLabel: 'Shipment Type',
    typeCommercialOpt: 'Online Shopping / Commercial Parcel (Post & Courier)',
    typeGiftOpt: 'Private-to-Private Gift (≤ CHF 100 goods value exempt)',
    sellerRegimeLabel: 'Seller / Platform Tax Regime (User-Confirmed)',
    regimeDapOpt: 'Unregistered / DAP (Recipient pays border import costs)',
    regimeDdpOpt: 'Swiss-VAT Registered / Full DDP (CH VAT from CHF 0.01 at checkout)',
    carrierSectionTitle: 'Carrier, Clearance Mode & Agricultural Duty',
    carrierLabel: 'Carrier / Clearance Tariff',
    carrierPostEuOpt: 'Swiss Post — EU & Overseas Terr. (CHF 13 + 3%, max CHF 70)',
    carrierPostRowOpt: 'Swiss Post — Rest of World (CHF 16 + 3%, max CHF 70)',
    carrierCustomOpt: 'Custom Courier Fee (DHL, UPS, FedEx, DPD)',
    clearanceModeLabel: 'Clearance Procedure (FOCBS R-69-02 § 2.4)',
    modeSimplifiedOpt: 'Simplified — Fee waived when parcel is tax-exempt (Swiss Post)',
    modeOrdinaryOpt: 'Ordinary (e-dec) — Fee enters VAT base before CHF 5 check',
    onlineDiscountLabel: 'Swiss Post Online Payment ("Pay import costs online")',
    onlineNoOpt: 'Standard (no online discount)',
    onlineYesOpt: 'Yes — CHF 1.50 discount on Swiss Post base fee',
    customFeeLabel: 'Custom Courier Clearance Fee excl. VAT (CHF)',
    dutyLabel: 'Tares Agricultural Duty (CHF, Industrial = 0.00)',
    dutyHint: 'Industrial tariffs abolished eff. 2024-01-01 (0%). Duties ≤ CHF 5.00 are waived.',
    statusExemptDeMinimis: 'Tax-Free · CHF 5 De Minimis',
    statusGiftExempt: 'Tax-Free · Private Gift ≤ CHF 100',
    statusDdp: 'DDP · Swiss VAT Paid at Checkout',
    statusTaxable: 'Taxable at Delivery',
    statusOrdinaryFeeOnly: 'VAT ≤ CHF 5 Waived · Courier Fee Due',
    statusInvalid: 'Check inputs',
    policyNoticeDeMinimis: 'Swiss Post practical cutoff: exempt up to CHF 62 (8.1%) / CHF 193 (2.6%); taxable from CHF 63 / CHF 194 (math cutoff CHF 61.72 / CHF 192.30). Not for traveler allowance (CHF 150)!',
    policyNoticeDeMinimisCourier: 'Custom courier (simplified): Import VAT up to rounded CHF 5.00 is waived (≤ CHF 61.79 at 8.1% / ≤ CHF 192.49 at 2.6%; nearest-1-Rappen rounding). Not for traveler allowance (CHF 150)!',
    policyNoticeGift: 'Private-to-private gifts (marked "Gift" outside, excl. alcohol/tobacco) are tax-free up to CHF 100 pure goods value excluding shipping & packaging.',
    policyNoticeDdp: 'Full DDP (MWSTG Art. 7(3)(b) / Art. 20a): Swiss VAT is charged from CHF 0.01 on net checkout price. Recipient pays CHF 0.00 at delivery.',
    policyNoticeOrdinary: 'FOCBS R-69-02 § 2.4: Under ordinary clearance, the charged clearance fee enters the VAT base before testing the CHF 5 exemption and stays due even if VAT is waived.',
    policyNoticeTaxable: 'MWSTG Art. 54 & Swiss Post: Clearance fees (excl. VAT) are part of the import VAT base. Industrial duty = 0%; excludes traveler allowance (CHF 150).',
    lawReviewText: 'Note: The 2026 Swiss parcel import law window is due for review. Verify current FOCBS, FTA, and Swiss Post tariffs.',
    storageRecoveryMsg: 'Saved data could not be read or came from an incompatible version. Default values are active.',
    storageRecoverBtn: 'Reset storage',
    storageConflictMsg: 'Saved data changed in another tab. Auto-saving has been paused.',
    storageDismissBtn: 'Dismiss',
    errorRecovery: 'Unexpected error. Reset inputs or reload the page.',
    errInvalidInput: 'Enter valid CHF amounts (unsigned, ungrouped, max 2 decimals).',
    errGiftDdp: 'Private-to-private gifts cannot be combined with a registered DDP seller.',
    errOnlineDiscountCustom: 'The CHF 1.50 online payment discount applies strictly to Swiss Post (EU / World).',
    errOrdinaryDdp: 'Ordinary recipient clearance mode does not apply under Full DDP.',
    errOutOfWindow: 'Outside the active 2026 law window (2026-01-01 to 2026-12-31).',
    errInvalidHash: 'The shared scenario link is invalid. Default values loaded (saved data was preserved).',
    errCorruptStorage: 'Saved browser storage is corrupted. Click "Reset storage" to recover.',
    helpTitle: 'Help, Official Sources & Local Storage',
    closeBtn: 'Close',
    saveLocalLabel: 'Save inputs in this browser',
    clearSavedBtn: 'Clear saved data',
    sourcesTitle: 'Official 2026 Switzerland Primary Sources',
    sourcesBody: 'FOCBS / BAZG (bazg.admin.ch: Receiving letters & parcels, Tax base MWSTG Art. 54, R-69-02 § 2.4, Gifts & R-18-03, Abolition of industrial tariffs eff. 2024-01-01) · Fedlex (MWSTG SR 641.20 Art. 7(3)(b), 20a, 25, 53–55; EFD Ordinance SR 641.204 Art. 1(a)&(d)) · FTA / ESTV (8.1%/2.6% VAT rates, Mail-order & platform taxation) · Swiss Post (post.ch: 2026 Import clearance CHF 13/16 + 3%, max CHF 70, −CHF 1.50 online; FAQ CHF 63/194). Rounded per line to 1 Rappen (estimator convention; carrier invoices may round to 5 Rappen). Excludes alcohol/tobacco excise & traveler allowance (CHF 150).',
    updates: 'Updates & Offline Copy',
    updateBtn: 'Check for update',
    browserUpdates: 'This web app caches updates automatically for offline use.',
    checking: 'Checking for updates…',
    latest: 'Already up to date.',
    updated: 'Update ready — applies on next launch.',
    updateFailed: 'Update check failed.',
    offlineLink: 'Download offline HTML',
    downloadHelp: 'Single-file offline copy with SHA-256 CSP (no internet needed).',
    pastVersionsSummary: 'Past versions',
    copied: 'Summary copied.',
    csvDownloaded: 'CSV downloaded.',
    shareCopied: 'Link copied to clipboard.',
    shareFailed: 'Could not copy.',
    toastReset: 'Reset to default values.',
    undoBtn: 'Undo',
    toastSavedClear: 'Saved data cleared.',
    toastSaveFailed: 'Could not save to browser storage.',
    toastQuotaFail: 'Browser storage is full or blocked.',
    toastClearFailed: 'Could not clear all saved data.',
    author: "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    shareApp: "Share this app"
  }
};

function matchLanguage(tag) {
  if (typeof tag !== 'string') return null;
  const low = tag.trim().toLowerCase();
  if (low === 'de' || low.startsWith('de-')) return 'de';
  if (low === 'en' || low.startsWith('en-')) return 'en';
  return null;
}

function detectLanguage(list) {
  if (Array.isArray(list)) {
    for (const item of list) {
      const m = matchLanguage(item);
      if (m) return m;
    }
  } else if (typeof list === 'string') {
    const m = matchLanguage(list);
    if (m) return m;
  }
  return 'de';
}


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { messages, matchLanguage, detectLanguage };
}
