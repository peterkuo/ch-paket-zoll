# LAW-SPEC — `ch-paket-zoll` (`Switzerland` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。產品研發及法規驗收前須從共用庫以 `check-law-spec.mjs` 的 `--require-r0-verified` 模式檢查本案。舊案補證的一般格式檢查只供唯讀對帳。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `ch-paket-zoll`
- **Primary Model / Region**: `M10` (L2) · `CH` (`timeZone`: `Europe/Zurich`, `currency`: `CHF`, bilingual `de` (`de-CH`) + `en`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2026-12-31`)
  - *Applicable Tax Year (`2026`)*: Evaluates Swiss **postal and courier parcel imports (`Post- und Kuriersendungen` / online shopping)** into Switzerland under Federal Office for Customs and Border Security (**BAZG / FOCBS**) and Federal Tax Administration (**ESTV / FTA**) rules in force for calendar year `2026`: import VAT (`Einfuhrsteuer` at **8.1%** standard rate or **2.6%** reduced rate under `MWSTG Art. 25, Art. 55`, eff. `2024-01-01`), the **CHF 5.00** tax-amount de minimis (`Steuerbetrag CHF 5`, `SR 641.204 Art. 1 Bst. d`, `BAZG R-69-02 § 2.4`), inclusion of ancillary & customs clearance fees in the import VAT base (`Bemessungsgrundlage`, `MWSTG Art. 54`), **0%** customs duty on industrial goods (`Aufhebung der Industriezölle`, eff. `2024-01-01`), **CHF 100.00** private-to-private gift exemption (`Geschenksendungen`, `SR 641.204 Art. 1 Bst. a`, `BAZG R-18-03 § 1.1 / 1.3`), **mail-order taxation** (`Versandhandelsregelung`, `MWSTG Art. 7 Abs. 3 Bst. b`, eff. `2019-01-01`) vs **electronic platform taxation** (`Plattformbesteuerung`, `MWSTG Art. 20a`, eff. `2025-01-01`), and **2026 Swiss Post (`Post CH AG`)** import clearance tariffs (`CHF 13.00` EU / `CHF 16.00` Rest of World + `3%` value surcharge, capped at `CHF 70.00`, `-CHF 1.50` online-payment discount).
  - **Critical Scope Distinction (NOT Traveler Allowance)**: This calculator covers **postal & courier shipments (`Post- und Kuriersendungen`)** ONLY. It does **NOT** apply to personal cross-border traveler shopping (`Reisefreigrenze CHF 150` eff. `2025-01-01`, handled separately by `ch-einkaufszoll`).
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `ch-parcel-import-vat-2026` (`v2026.01.01`, applicable `2026-01-01`–`2026-12-31`, `MWSTG SR 641.20 Art. 7 Abs. 3 Bst. b, Art. 20a, Art. 25, Art. 53, Art. 54, Art. 55`, `EFD-Verordnung SR 641.204 Art. 1 Bst. a & d`, `BAZG R-69-02 § 2.4`, `BAZG R-18-03 § 1.1 / 1.3`, `BAZG Aufhebung der Industriezölle`, `ESTV MWST-Steuersätze`, `ESTV Versandhandel und Plattformbesteuerung`, `Post CH AG Preise Importverzollung`):
    - **Import VAT Rates (`MWSTG Art. 25, Art. 55`, eff. `2024-01-01`, applicable `2026`)**:
      - **Standard rate (`Normalsatz`)**: **`8.1%`** (`810n` bps) — electronics, apparel, footwear, cosmetics, toys, household goods, watches, sports equipment, general consumer goods.
      - **Reduced rate (`Reduzierter Satz`)**: **`2.6%`** (`260n` bps) — foodstuffs (`Lebensmittel`, excl. alcohol), non-alcoholic beverages, medicines (`Medikamente`), books, newspapers & magazines without advertising character (`Bücher, Zeitungen, Zeitschriften`), seeds/plants/cut flowers, and menstrual hygiene products (`Produkte für die Monatshygiene`, added eff. `2025-01-01`).
    - **CHF 5.00 Import VAT & Customs Duty De Minimis (`SR 641.204 Art. 1 Bst. d`, `MWSTG Art. 53 Abs. 1 Bst. a`, `BAZG R-69-02 § 2.4`)**:
      - Statutory rule: Import VAT (`Einfuhrsteuer`) is **not levied (`CHF 0.00`)** if the calculated tax amount per assessment notice (`Veranlagungsverfügung`) **does not exceed CHF 5.00** (`<= CHF 5.00`, i.e., `base × rate <= 5.00 CHF`).
      - Unrounded mathematical derivations of `5.00 / rate` are `CHF 61.72` (`61.72 × 8.1% = 4.99932 <= 5.00`; `61.73 × 8.1% = 5.00013 > 5.00`) at `8.1%` and `CHF 192.30` (`192.30 × 2.6% = 4.99980 <= 5.00`; `192.31 × 2.6% = 5.00006 > 5.00`) at `2.6%`. BAZG summarizes whole-franc thresholds as `CHF 62` (`8.1%`) / `CHF 193` (`2.6%`), while Swiss Post's published FAQ cites **`CHF 63`** (`8.1%`) / **`CHF 194`** (`2.6%`) as its practical taxable cutoff.
      - **Product Estimator Rule for Swiss Post Simplified Clearance (`clearanceMode = 'simplified_fee_waived'`, `carrier` in `{'post_eu', 'post_row'}`)**: Adopts Swiss Post's published practical taxable cutoff **`preClearanceBaseRappen >= 6300n` (`CHF 63.00`)** at `8.1%` and **`>= 19400n` (`CHF 194.00`)** at `2.6%` (explicitly disclosed as a Swiss Post FAQ practical rule, not a universal customs rounding law). For `custom_courier` under `simplified_fee_waived`, evaluates the `≤ CHF 5.00` exemption against the **nearest-1-Rappen half-up rounded VAT amount** (`roundHalfUp(preClearanceBaseRappen * vatRateBps, 10000n) > 500n`, so a displayed `CHF 5.00` VAT is never charged: exempt up to `CHF 61.79` at `8.1%` / `CHF 192.49` at `2.6%`, taxable from `CHF 61.80` / `CHF 192.50`; unrounded mathematical derivations remain `CHF 61.72` / `CHF 192.30`).
      - **Ordinary Clearance Procedure (`clearanceMode = 'ordinary_fee_charged'`, `BAZG R-69-02 § 2.4`)**: Under ordinary e-dec Standard clearance or a courier charging a fixed clearance fee regardless of tax-exempt status, the clearance fee **MUST be included in `vatBase` BEFORE testing the `CHF 5.00` VAT exemption** (`roundHalfUp((preClearanceBaseRappen + clearanceFeeRappen) * vatRateBps, 10000n) > 500n`), and the charged clearance fee remains payable by the recipient even if the resulting rounded import VAT is `≤ CHF 5.00` (`CHF 0.00`).
      - Customs duties (`Zollabgaben`) are likewise not levied if the calculated duty amount is **`≤ CHF 5.00`** (`effectiveCustomsDutyRappen = rawDutyRappen > 500n ? rawDutyRappen : 0n`).
    - **Abolition of Industrial Tariffs (`Aufhebung der Industriezölle`, eff. `2024-01-01`, applicable `2026`)**:
      - **`0%` customs duty (`CHF 0.00`)** on all industrial goods (HS Chapters `25–97`, excl. a small number of agricultural products in Chapters `35` & `38`).
      - Agricultural products (HS Chapters `1–24`) remain subject to weight-based customs duty per Tares (`www.tares.ch`). Users may enter an optional known `estimatedCustomsDutyChf` (`0.00` default for industrial goods). Under `recipient_dap`, if `> CHF 5.00`, it is levied and enters both the Swiss Post `3%` surcharge base and the import VAT `Bemessungsgrundlage`.
    - **Import VAT Base (`Bemessungsgrundlage`, `MWSTG Art. 54`)**:
      - Includes net goods price (excl. foreign VAT if deducted/shown on invoice, or market value for non-commercial shipments) **+ international shipping, packaging & ancillary transport costs (`shippingChf`) + transport insurance (`insuranceChf`) + levied customs duty (`> CHF 5.00`) + customs clearance / carrier handling fees (`Verzollungskosten`, excl. VAT)** up to the Swiss destination.
      - Per `Post CH AG` (`post.ch/de/empfangen/importverzollung`): *"Alle Preise in CHF exkl. MWST. Die Leistungen sind Bestandteil der Bemessungsgrundlage der Einfuhrsteuer (MWST)."* Thus the carrier clearance fee enters the `Einfuhrsteuer` base and is taxed at the shipment's import VAT rate (`8.1%` or `2.6%`).
    - **2026 Swiss Post (`Post CH AG`) Clearance Fee Tariff (`post.ch`, carrier tariff, non-statutory)**:
      - **Base fee (`Grundpreis Verzollung`, excl. VAT)**:
        - **EU & EU overseas territories (`post_eu`)**: **`CHF 13.00`** (`CHF 11.50` with `-CHF 1.50` online payment discount via *"Importkosten online bezahlen"* / *"Meine Sendungen"*).
        - **Rest of World (`post_row`)**: **`CHF 16.00`** (`CHF 14.50` with `-CHF 1.50` online payment discount).
      - **Value surcharge (`Warenwertzuschlag`)**: **`3%`** of `preClearanceBase` (`goods + shipping/packaging + insurance + effectiveCustomsDuty`).
      - **Cap (`Maximaler Verzollungspreis`)**: **`CHF 70.00`** maximum total for `baseFee + valueSurcharge` (excl. VAT).
      - **Custom Courier (`custom_courier`, e.g., DHL / UPS / FedEx / DPD)**: User-supplied clearance fee excl. VAT (`0.00`–`500.00` CHF; default placeholder `CHF 20.00`, clearly labeled as carrier-dependent estimate, not statutory).
    - **Transaction & Import-Payer Mode (`sellerRegime`, user-confirmed — NEVER auto-inferred from platform name)**:
      - Two distinct Swiss VAT regimes apply to foreign sellers/platforms:
        1. **Mail-Order Regulation (`Versandhandelsregelung`, `MWSTG Art. 7 Abs. 3 Bst. b`, eff. `2019-01-01`)**: Foreign mail-order sellers with `≥ CHF 100,000`/yr turnover from small consignments (`≤ CHF 5` import VAT) must register in Switzerland and charge Swiss domestic VAT on all Swiss deliveries.
        2. **Electronic Platform Taxation (`Plattformbesteuerung`, `MWSTG Art. 20a`, eff. `2025-01-01`)**: Electronic platforms facilitating goods deliveries (`≥ CHF 100,000`/yr turnover, subject to statutory exceptions in `Art. 20a Abs. 2`) are deemed suppliers and charge Swiss domestic VAT at checkout.
      - **`recipient_dap`** (Unregistered seller / DAP / DDU — recipient acts as importer of record): Border import VAT, customs duty (`> CHF 5.00`), and carrier clearance fees are assessed to the recipient.
      - **`registered_ddp`** (Full DDP — Swiss-VAT-registered seller or platform acts as importer of record and charges Swiss VAT at checkout on the net-of-Swiss-VAT checkout price):
        - Swiss domestic VAT (`8.1%` or `2.6%`) is charged **at checkout from CHF 0.01** (NO CHF 5 de minimis).
        - Statutory import VAT and any customs duty may still be assessed to the seller/platform as importer of record (with import VAT deductible as input tax by the registered importer), so amounts **payable by the recipient at delivery** are **`recipientImportVatRappen = 0n`**, **`recipientClearanceFeeRappen = 0n`**, **`recipientCustomsDutyRappen = 0n`**, **`dueAtDeliveryRappen = 0n`**!
        - `goodsValueChf` and `shippingChf` represent **net prices excluding Swiss VAT** when computing checkout Swiss VAT.
    - **Private-to-Private Gift Exemption (`Geschenksendungen`, `SR 641.204 Art. 1 Bst. a`, `BAZG R-18-03 § 1.1 / 1.3`)**:
      - Genuine occasional gifts from a private individual abroad to a private individual in Switzerland (visibly declared as `"Geschenk"` / `"Gift"` on the exterior; excluding tobacco & alcohol) are **fully exempt (`CHF 0.00` VAT, duty, and simplified clearance fee)** if the **pure goods market value EXCLUDING shipping, packaging, and insurance** is **`≤ CHF 100.00`** (`goodsValueRappen <= 10000n`).
      - **All-or-nothing cliff (`Freigrenze`)**: If `goodsValueRappen > 10000n`, the gift exemption is forfeited completely and the parcel is assessed under normal border import rules (including shipping/packaging/insurance in the VAT base). Under `ordinary_fee_charged`, a carrier's fixed clearance fee may still be billed by contract even on a gift-exempt parcel; under `simplified_fee_waived`, Swiss Post charges `CHF 0.00`.
  - **Scope Exclusions**: Alcohol excise/monopoly taxes (`Biersteuer`, `Spirituosensteuer`, wine tariffs), tobacco tax (`Tabaksteuer`), luxury/automobile tax (`Automobilsteuer`), VOC/CO2 incentive levies (`Lenkungsabgaben`), Tares HS weight-based agricultural duty lookup (user may enter known CHF duty directly), BAZG daily FX conversion (`Devisenkurse Verkauf` — users enter net CHF values excl. foreign/Swiss VAT), Swiss Post supplementary fees (e.g., `CHF 20.00` value clarification / `CHF 13.00` non-customs regulation / `> 5` tariff lines), multi-rate mixed-VAT parcels (`8.1%` + `2.6%` in one box), and personal traveler allowances (`Reisefreigrenze CHF 150`).
  - **Input Validation**: Reject negative/non-numeric monetary inputs (`goodsValueChf`, `shippingChf`, `insuranceChf`, `estimatedCustomsDutyChf`, `customClearanceFeeChf`), `vatRate` outside `{8.1%, 2.6%}`, `shipmentType = 'private_gift'` combined with `sellerRegime = 'registered_ddp'` (cross-field contradiction), `onlinePayDiscount = '1'` combined with `carrier = 'custom_courier'` (Swiss Post online discount applies strictly to Swiss Post), and `clearanceMode = 'ordinary_fee_charged'` combined with `sellerRegime = 'registered_ddp'` (recipient clearance procedure does not apply under full DDP).
- **Review**: Independently audited by Codex Phase R0 (`session 01a2c80f-7cdb-79a1-bccf-4d1d26df051d`); all 2 P0, 3 P1, and 3 P2 findings resolved on `2026-12-30`.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Source Effective Date | Applicable Window | Status | Official URL |
|---|---|---|---|---|---|
| S1 | **BAZG / FOCBS** (`bazg.admin.ch`) — *Empfangen von Briefen und Paketen* (8.1% / 2.6% import VAT, CHF 5 tax de minimis ≈ CHF 62 / CHF 193, Bemessungsgrundlage incl. shipping & Verzollungskosten, CHF 5 customs duty de minimis, CHF 100 private gift exemption) | `2024-01-01` | `2026-01-01` – `2026-12-31` | `in-force` | https://www.bazg.admin.ch/de/empfangen-von-briefen-und-paketen |
| S2 | **BAZG / FOCBS** (`bazg.admin.ch`) — *Bemessungsgrundlagen (Einfuhrsteuer / MWSTG Art. 54)* & **R-69-02 § 2.4** (*Steuerbefreiungen*, `steuerbefreiungen-de.pdf`: ordinary clearance fee enters VAT base before CHF 5 exemption check) | `2024-01-01` | `2026-01-01` – `2026-12-31` | `in-force` | https://www.bazg.admin.ch/de/bemessungsgrundlagen-einfuhrsteuer-mwst-mehrwertsteuergesetz |
| S3 | **BAZG / FOCBS** (`bazg.admin.ch`) — *Geschenksendungen in die Schweiz* & **R-18-03 § 1.1 / 1.3** (*Weitere Zollbefreiungen*, PDF: CHF 100 private-to-private gift exemption excluding freight/packaging/insurance; excludes alcohol & tobacco) | `2014-07-01` | `2026-01-01` – `2026-12-31` | `in-force` | https://www.bazg.admin.ch/de/geschenksendungen-in-die-schweiz |
| S4 | **BAZG / FOCBS** (`bazg.admin.ch`) — **R-18-03** (*Weitere Zollbefreiungen* PDF, § 1.1 / 1.3 private gift exemption rules) | `2014-07-01` | `2026-01-01` – `2026-12-31` | `in-force` | https://www.bazg.admin.ch/dam/de/sd-web/3BBJu0RTsIST/R-18-03_Weitere_Zollbefreiungen.pdf |
| S5 | **BAZG / FOCBS** (`bazg.admin.ch`) — *Aufhebung der Industriezölle per 1. Januar 2024* (0% customs duty on HS Chapters 25–97 industrial goods; agricultural Ch. 1–24 remain dutiable) | `2024-01-01` | `2026-01-01` – `2026-12-31` | `in-force` | https://www.bazg.admin.ch/de/aufhebung-industriezolle-januar-2024 |
| S6 | **BAZG / FOCBS** (`bazg.admin.ch`) — *Interneteinkauf: Berechnungsbeispiel – Steuerbarer Warenwert* (net goods price excl. foreign VAT + shipping/packaging; carrier clearance fees) | `2024-01-01` | `2026-01-01` – `2026-12-31` | `in-force` | https://www.bazg.admin.ch/de/interneteinkauf-steuerbarer-warenwert-beispiel |
| S7 | **Swiss Federal Law / Fedlex** (`fedlex.admin.ch`) — **Bundesgesetz über die Mehrwertsteuer (MWSTG, SR 641.20)**: **Art. 7 Abs. 3 Bst. b** (mail-order eff. `2019-01-01`), **Art. 20a** (platform taxation eff. `2025-01-01`), **Art. 25 & 55** (8.1% / 2.6% rates eff. `2024-01-01`), **Art. 53** (import exemptions), **Art. 54** (import VAT base) | `2025-01-01` | `2026-01-01` – `2026-12-31` | `in-force` | https://www.fedlex.admin.ch/eli/cc/2009/615/de |
| S8 | **Swiss Federal Law / Fedlex** (`fedlex.admin.ch`) — **Verordnung des EFD über die steuerbefreite Einfuhr von Gegenständen in kleinen Mengen, von unbedeutendem Wert oder mit geringfügigem Steuerbetrag (SR 641.204)**: **Art. 1 Bst. a** (CHF 100 private gifts) & **Art. 1 Bst. d** (tax amount `≤ CHF 5.00` per assessment) | `2014-07-01` | `2026-01-01` – `2026-12-31` | `in-force` | https://www.fedlex.admin.ch/eli/cc/2014/221/de |
| S9 | **ESTV / FTA** (`estv.admin.ch`) — *Schweizer Mehrwertsteuersätze* (8.1% standard rate, 2.6% reduced rate incl. menstrual hygiene products eff. `2025-01-01`) | `2025-01-01` | `2026-01-01` – `2026-12-31` | `in-force` | https://www.estv.admin.ch/de/mwst-steuersaetze-schweiz |
| S10 | **ESTV / FTA** (`estv.admin.ch`) — *Versandhandel und Plattformbesteuerung* (2019 mail-order regulation vs 2025 platform taxation under `MWSTG Art. 20a`; CHF 100,000 turnover threshold; domestic VAT from CHF 0.01) | `2025-01-01` | `2026-01-01` – `2026-12-31` | `in-force` | https://www.estv.admin.ch/de/mwst-versandhandel-und-plattformbesteuerung |
| S11 | **Swiss Post / Post CH AG** (`post.ch`) — *Importverzollung — Preise für Briefe und Pakete* (`CHF 13.00` EU / `CHF 16.00` Rest of World, `-CHF 1.50` online payment discount, `+3%` value surcharge incl. shipping/services/duty, max `CHF 70.00`, excl. VAT & included in import VAT base) | `2026-01-01` | `2026-01-01` – `2026-12-31` | `in-force` | https://www.post.ch/de/empfangen/importverzollung |
| S12 | **Swiss Post / Post CH AG** (`post.ch`) — *FAQ Import: Zoll und MWST* (published practical taxable thresholds `CHF 63` at 8.1% / `CHF 194` at 2.6%, gift rules, supplementary clarification fees) | `2026-01-01` | `2026-01-01` – `2026-12-31` | `in-force` | https://www.post.ch/de/geschaeftsloesungen/export-import-und-verzollung/import/faq-import-zoll-und-mwst |

- Additional verified official reference URLs:
  - BAZG Parcel & Courier Hub: `https://www.bazg.admin.ch/de/interneteinkauf-post-und-kuriersendungen`
  - BAZG Clearance Costs & Tracking: `https://www.bazg.admin.ch/de/verzollungskosten-und-paketverfolgung`
  - Swiss Post Import Customs Clearance (EN): `https://www.post.ch/en/receiving-mail/import-customs-clearance`

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds (`2026`)

| Parameter | `2026` Value | Exact `BigInt` Constant (multiply before divide) | Basis & Nature |
|---|---|---|---|
| **Applicable Calendar Year** | `2026-01-01` to `2026-12-31` | — | S1–S12 |
| **Standard Import VAT Rate (`Normalsatz`)** | **`8.1%`** (`810` bps) | `810n` (divisor `10000n`) | Statutory (S7 `MWSTG Art. 25, 55`, S9) |
| **Reduced Import VAT Rate (`Reduzierter Satz`)** | **`2.6%`** (`260` bps) | `260n` (divisor `10000n`) | Statutory (S7 `MWSTG Art. 25, 55`, S9) |
| **Statutory Import VAT De Minimis (`Steuerbetrag`)** | **`≤ CHF 5.00`** (`500` Rappen) | `roundHalfUp(baseRappen * vatBps, 10000n) <= 500n` | Statutory (S8 `SR 641.204 Art. 1 Bst. d`, S2 `R-69-02 § 2.4`; 1-Rappen estimator alignment) |
| **Swiss Post Practical Taxable Threshold (8.1% / 2.6%)** | **`≥ CHF 63.00`** / **`≥ CHF 194.00`** | `6300n` / `19400n` Rappen | Carrier practical rule (S12 `post.ch` FAQ, non-statutory) |
| **Customs Duty De Minimis (`Zollabgaben`)** | **`≤ CHF 5.00`** (`500` Rappen) | `dutyRappen > 500n` | Statutory (S1 `BAZG`) |
| **Industrial Goods Customs Duty** | **`0%` (`CHF 0.00`)** (HS Ch. `25–97`) | `0n` (default) | Statutory (S5, eff. `2024-01-01`) |
| **Private-to-Private Gift Exemption** | **`≤ CHF 100.00`** pure goods value **excl. shipping/packaging** | `goodsRappen <= 10000n` | Statutory (S3, S4 `R-18-03`, S8 `SR 641.204 Art. 1 Bst. a`) |
| **Mail-Order / Platform Registration Threshold** | **`CHF 100,000` / yr** (context rule) | — | Statutory (S7 `MWSTG Art. 7(3)(b)` 2019 / `Art. 20a` 2025, S10) |
| **Swiss Post EU Base Fee (`post_eu`)** | **`CHF 13.00`** (`CHF 11.50` online) | `1300n` / `1150n` Rappen | Carrier tariff excl. VAT (S11 `post.ch`, non-statutory) |
| **Swiss Post Rest-of-World Base Fee (`post_row`)** | **`CHF 16.00`** (`CHF 14.50` online) | `1600n` / `1450n` Rappen | Carrier tariff excl. VAT (S11 `post.ch`, non-statutory) |
| **Swiss Post Online-Payment Discount** | **`-CHF 1.50`** on base fee | `150n` Rappen | Carrier tariff (S11 `post.ch`, non-statutory) |
| **Swiss Post Value Surcharge** | **`3%`** of `preClearanceBase` | `3n` (divisor `100n`) | Carrier tariff excl. VAT (S11 `post.ch`, non-statutory) |
| **Swiss Post Maximum Clearance Fee Cap** | **`CHF 70.00`** (excl. VAT) | `7000n` Rappen | Carrier tariff (S11 `post.ch`, non-statutory) |

### 3.2 Formula, Calculation Order & Estimator Rounding

All monetary inputs (`goodsValueChf`, `shippingChf` [incl. packaging & ancillary transport costs], `insuranceChf`, `estimatedCustomsDutyChf`, `customClearanceFeeChf`) are parsed into exact integer **Rappen (`1 CHF = 100n` Rappen)** using `BigInt` (zero IEEE-754 floats). Helper: `roundHalfUp(num, den) = (num * 2n + den) / (den * 2n)` (explicit estimator convention: nearest `1 Rappen = CHF 0.01`, half-up; multiply before divide).

1. **Cross-Field Contradiction Guards**:
   - Reject if `shipmentType === 'private_gift'` AND `sellerRegime === 'registered_ddp'`.
   - Reject if `onlinePayDiscount === '1'` AND `carrier === 'custom_courier'`.
   - Reject if `clearanceMode === 'ordinary_fee_charged'` AND `sellerRegime === 'registered_ddp'`.
   - Reject negative or non-numeric monetary values, or `vatRatePct` not in `{'8.1', '2.6'}`.
2. **Step 1 — Order Subtotal & Raw Statutory Duty**:
   - `orderSubtotalRappen = goodsValueRappen + shippingRappen + insuranceRappen` *(net prices excl. foreign/Swiss VAT; `shippingRappen` includes packaging & ancillary transport costs not in goods price)*.
   - `statutoryCustomsDutyRappen = estimatedCustomsDutyRappen > 500n ? estimatedCustomsDutyRappen : 0n` *(statutory `≤ CHF 5.00` duty de minimis)*.
3. **Step 2 — Registered Full DDP Regime (`sellerRegime === 'registered_ddp'`)**:
   - Seller/platform acts as importer of record and charges Swiss domestic VAT (`8.1%` or `2.6%`) **at checkout from CHF 0.01** (no CHF 5 de minimis):
     - `checkoutVatRappen = roundHalfUp(orderSubtotalRappen * vatRateBps, 10000n)`
     - `recipientCustomsDutyRappen = 0n`, `recipientClearanceFeeRappen = 0n`, `recipientImportVatRappen = 0n` *(any statutory import VAT/duty is assessed to the seller as importer of record, NOT to the recipient)*
     - `vatBaseRappen = orderSubtotalRappen`
     - `dueAtDeliveryRappen = 0n`
     - `totalLandedCostRappen = orderSubtotalRappen + checkoutVatRappen`
     - `status = 'REGISTERED_DDP'`
4. **Step 3 — Private-to-Private Gift Exemption (`shipmentType === 'private_gift'`, `sellerRegime === 'recipient_dap'`)**:
   - Check pure goods market value **excluding** shipping, packaging & insurance (`SR 641.204 Art. 1 Bst. a`, `R-18-03`):
   - If `goodsValueRappen <= 10000n`:
     - `recipientCustomsDutyRappen = 0n`, `recipientImportVatRappen = 0n`, `checkoutVatRappen = 0n`, `vatBaseRappen = 0n`.
     - If `clearanceMode === 'ordinary_fee_charged'`: `recipientClearanceFeeRappen = carrierFixedFeeRappen` (ordinary fee charged regardless of exemption), `dueAtDeliveryRappen = recipientClearanceFeeRappen`.
     - Else (`simplified_fee_waived`): `recipientClearanceFeeRappen = 0n`, `dueAtDeliveryRappen = 0n`.
     - `totalLandedCostRappen = orderSubtotalRappen + dueAtDeliveryRappen`, `status = 'GIFT_EXEMPT'`.
   - Else (`goodsValueRappen > 10000n`): gift exemption is **forfeited completely**; proceed to Step 4.
5. **Step 4 — Border Clearance Fee Helper (`computeCarrierFee`)**:
   - `preClearanceBaseRappen = orderSubtotalRappen + statutoryCustomsDutyRappen`.
   - If `carrier === 'post_eu'` or `carrier === 'post_row'`:
     - `baseFeeRappen = (carrier === 'post_eu' ? 1300n : 1600n) - (onlinePayDiscount === '1' ? 150n : 0n)`
     - `surchargeRappen = roundHalfUp(preClearanceBaseRappen * 3n, 100n)`
     - `carrierFeeRappen = min(7000n, baseFeeRappen + surchargeRappen)` *(capped at `CHF 70.00`)*
   - If `carrier === 'custom_courier'`:
     - `carrierFeeRappen = customClearanceFeeRappen`.
6. **Step 5 — Clearance Procedure Branch (`simplified_fee_waived` vs `ordinary_fee_charged`)**:
   - **Branch A (`clearanceMode === 'simplified_fee_waived'`)**:
     - Test exemption **BEFORE** adding clearance fee:
       - If `carrier === 'post_eu'` or `carrier === 'post_row'`: `preVatTriggersTax = preClearanceBaseRappen >= (vatRateBps === 810n ? 6300n : 19400n)` *(Swiss Post FAQ practical threshold)*.
       - Else (`custom_courier`): `preVatTriggersTax = roundHalfUp(preClearanceBaseRappen * vatRateBps, 10000n) > 500n` *(nearest-1-Rappen rounded VAT `> CHF 5.00`, aligned with displayed Rappen so `CHF 5.00` is never charged)*.
     - If `statutoryCustomsDutyRappen === 0n && !preVatTriggersTax`:
       - `recipientCustomsDutyRappen = 0n`, `recipientClearanceFeeRappen = 0n`, `vatBaseRappen = preClearanceBaseRappen`, `recipientImportVatRappen = 0n`, `dueAtDeliveryRappen = 0n`, `totalLandedCostRappen = orderSubtotalRappen`, `status = 'DE_MINIMIS_EXEMPT'`.
     - Else (`BORDER_TAXABLE`):
       - `recipientCustomsDutyRappen = statutoryCustomsDutyRappen`
       - `recipientClearanceFeeRappen = carrierFeeRappen`
       - `vatBaseRappen = preClearanceBaseRappen + recipientClearanceFeeRappen`
       - `rawBorderVatRappen = roundHalfUp(vatBaseRappen * vatRateBps, 10000n)`
       - `recipientImportVatRappen = rawBorderVatRappen > 500n ? rawBorderVatRappen : 0n`
       - `dueAtDeliveryRappen = recipientCustomsDutyRappen + recipientClearanceFeeRappen + recipientImportVatRappen`
       - `totalLandedCostRappen = orderSubtotalRappen + dueAtDeliveryRappen`.
   - **Branch B (`clearanceMode === 'ordinary_fee_charged'`, `BAZG R-69-02 § 2.4`)**:
     - Clearance fee is charged unconditionally and **enters `vatBase` BEFORE testing the `CHF 5.00` VAT exemption**:
       - `recipientCustomsDutyRappen = statutoryCustomsDutyRappen`
       - `recipientClearanceFeeRappen = carrierFeeRappen`
       - `vatBaseRappen = preClearanceBaseRappen + recipientClearanceFeeRappen`
       - `rawBorderVatRappen = roundHalfUp(vatBaseRappen * vatRateBps, 10000n)`
       - `recipientImportVatRappen = rawBorderVatRappen > 500n ? rawBorderVatRappen : 0n`
       - `dueAtDeliveryRappen = recipientCustomsDutyRappen + recipientClearanceFeeRappen + recipientImportVatRappen`
       - `totalLandedCostRappen = orderSubtotalRappen + dueAtDeliveryRappen`
       - `status = (recipientCustomsDutyRappen === 0n && recipientImportVatRappen === 0n) ? 'ORDINARY_FEE_ONLY' : 'BORDER_TAXABLE'`.

- **Statutory Rules vs Carrier Tariffs / Estimator Conventions**:
  - **Hard Statutory Law**: 8.1% & 2.6% VAT rates, `≤ CHF 5.00` VAT & duty de minimis, inclusion of shipping/packaging/insurance/customs duty/clearance fee in `Bemessungsgrundlage` (`MWSTG Art. 54`, `R-69-02 § 2.4`), 0% industrial tariff, `≤ CHF 100.00` private gift exemption excl. shipping (`SR 641.204 Art. 1 Bst. a`, `R-18-03`), `MWSTG Art. 7(3)(b)` (2019 mail-order) and `Art. 20a` (2025 platform taxation).
  - **Carrier Tariffs & Estimator Conventions**: Swiss Post `CHF 13.00 / 16.00 + 3%` (max `CHF 70.00`, `-CHF 1.50` online discount) and its `CHF 63` / `CHF 194` practical taxable thresholds are Post CH AG's published commercial rules (not federal statutes). Custom courier fees vary by carrier contract. Nearest `1 Rappen (CHF 0.01)` half-up rounding per line item is an explicit estimator convention (actual carrier/cash billing may round totals to `5 Rappen`).

### 3.3 Eligibility, Exceptions & Exclusions

- **Gift Exemption Restrictions (`SR 641.204 Art. 1 Bst. a`, `R-18-03`)**: Strictly private individual abroad → private individual in Switzerland, visibly marked `"Geschenk"` / `"Gift"` outside. Self-ordered online purchases (even if intended as a gift or bought on private auction sites) do **NOT** qualify. Tobacco and alcohol are statutorily excluded.
- **Foreign / Swiss VAT on Invoice**: Enter **net CHF values** excluding foreign VAT (deducted/itemized on export invoice per S1/S6) and excluding Swiss VAT (for `registered_ddp` checkout calculation).
- **Out-of-Scope Exclusions**: Alcohol & tobacco excise/monopoly taxes, automobile/luxury taxes, VOC levies, Tares HS agricultural weight-duty lookup, Swiss Post supplementary fees (`CHF 20.00` value clarification, `> 5` tariff lines, CITES/health inspection), mixed-VAT-rate single parcels, and personal cross-border traveler allowances (`Reisefreigrenze CHF 150`).

---

## 4. Independent Ground-Truth Spot Checks（16 筆獨立推導測試算例）

> Independently derived test cases from Section 2–3 primary statutory text & 2026 Swiss Post published tariffs BEFORE coding:

1. **Case 1 (8.1% Swiss Post Practical Exempt Boundary `CHF 62.00`)**: `goods = 52.00`, `shipping = 10.00`, `insurance = 0.00`, `duty = 0.00`, `vatRate = 8.1%`, `commercial_order`, `recipient_dap`, `post_eu`, `simplified_fee_waived`, `onlinePayDiscount = 0` → `preClearanceBase = 62.00 (< 63.00)` → `status = DE_MINIMIS_EXEMPT`, `recipientClearanceFee = CHF 0.00`, `recipientImportVat = CHF 0.00`, **`dueAtDelivery = CHF 0.00`**, `totalLandedCost = CHF 62.00`.
2. **Case 2 (8.1% Swiss Post Practical Taxable Boundary `CHF 63.00`)**: `goods = 53.00`, `shipping = 10.00`, `insurance = 0.00`, `duty = 0.00`, `vatRate = 8.1%`, `commercial_order`, `recipient_dap`, `post_eu`, `simplified_fee_waived`, `onlinePayDiscount = 0` → `preClearanceBase = 63.00 (>= 63.00)` → `surcharge = round(63.00 × 3%) = 1.89`, `recipientClearanceFee = 13.00 + 1.89 = CHF 14.89`, `vatBase = 63.00 + 14.89 = CHF 77.89`, `recipientImportVat = round(77.89 × 8.1%) = CHF 6.31` → **`dueAtDelivery = CHF 21.20`**, `totalLandedCost = CHF 84.20`.
3. **Case 3 (2.6% Swiss Post Practical Exempt Boundary `CHF 193.00`)**: `goods = 181.00`, `shipping = 12.00`, `insurance = 0.00`, `duty = 0.00`, `vatRate = 2.6%`, `commercial_order`, `recipient_dap`, `post_eu`, `simplified_fee_waived`, `onlinePayDiscount = 0` → `preClearanceBase = 193.00 (< 194.00)` → `status = DE_MINIMIS_EXEMPT`, `recipientClearanceFee = CHF 0.00`, `recipientImportVat = CHF 0.00`, **`dueAtDelivery = CHF 0.00`**, `totalLandedCost = CHF 193.00`.
4. **Case 4 (2.6% Swiss Post Practical Taxable Boundary `CHF 194.00`)**: `goods = 182.00`, `shipping = 12.00`, `insurance = 0.00`, `duty = 0.00`, `vatRate = 2.6%`, `commercial_order`, `recipient_dap`, `post_eu`, `simplified_fee_waived`, `onlinePayDiscount = 0` → `preClearanceBase = 194.00 (>= 194.00)` → `surcharge = round(194.00 × 3%) = 5.82`, `recipientClearanceFee = 13.00 + 5.82 = CHF 18.82`, `vatBase = 194.00 + 18.82 = CHF 212.82`, `recipientImportVat = round(212.82 × 2.6%) = CHF 5.53` → **`dueAtDelivery = CHF 24.35`**, `totalLandedCost = CHF 218.35`.
5. **Case 5 (Swiss Post EU + Online Payment `-CHF 1.50` Discount)**: `goods = 70.00`, `shipping = 10.00`, `insurance = 0.00`, `duty = 0.00`, `vatRate = 8.1%`, `commercial_order`, `recipient_dap`, `post_eu`, `simplified_fee_waived`, `onlinePayDiscount = 1` → `preClearanceBase = 80.00`, `baseFee = 11.50`, `surcharge = 2.40`, `recipientClearanceFee = CHF 13.90`, `vatBase = CHF 93.90`, `recipientImportVat = round(93.90 × 8.1%) = CHF 7.61` → **`dueAtDelivery = CHF 21.51`**, `totalLandedCost = CHF 101.51`.
6. **Case 6 (Swiss Post Rest-of-World Non-EU + Transport Insurance)**: `goods = 200.00`, `shipping = 25.00`, `insurance = 5.00`, `duty = 0.00`, `vatRate = 8.1%`, `commercial_order`, `recipient_dap`, `post_row`, `simplified_fee_waived`, `onlinePayDiscount = 0` → `preClearanceBase = 230.00`, `baseFee = 16.00`, `surcharge = 6.90`, `recipientClearanceFee = CHF 22.90`, `vatBase = CHF 252.90`, `recipientImportVat = round(252.90 × 8.1%) = CHF 20.48` → **`dueAtDelivery = CHF 43.38`**, `totalLandedCost = CHF 273.38`.
7. **Case 7 (Swiss Post `CHF 70.00` Maximum Fee Cap — EU Parcel `CHF 2,000.00`)**: `goods = 1950.00`, `shipping = 50.00`, `insurance = 0.00`, `duty = 0.00`, `vatRate = 8.1%`, `commercial_order`, `recipient_dap`, `post_eu`, `simplified_fee_waived`, `onlinePayDiscount = 0` → `preClearanceBase = 2000.00`, `rawFee = 13.00 + 60.00 = 73.00` → capped at **`recipientClearanceFee = CHF 70.00`**, `vatBase = CHF 2070.00`, `recipientImportVat = round(2070.00 × 8.1%) = CHF 167.67` → **`dueAtDelivery = CHF 237.67`**, `totalLandedCost = CHF 2237.67`.
8. **Case 8 (Swiss Post `CHF 70.00` Cap with Online Discount — RoW `CHF 1,850.00`)**: `goods = 1800.00`, `shipping = 50.00`, `insurance = 0.00`, `duty = 0.00`, `vatRate = 8.1%`, `commercial_order`, `recipient_dap`, `post_row`, `simplified_fee_waived`, `onlinePayDiscount = 1` → `preClearanceBase = 1850.00`, `rawFee = 14.50 + 55.50 = 70.00` → **`recipientClearanceFee = CHF 70.00`**, `vatBase = CHF 1920.00`, `recipientImportVat = round(1920.00 × 8.1%) = CHF 155.52` → **`dueAtDelivery = CHF 225.52`**, `totalLandedCost = CHF 2075.52`.
9. **Case 9 (Registered Full DDP — Small Parcel `CHF 50.00`, Taxed from CHF 0.01)**: `goods = 40.00`, `shipping = 10.00`, `insurance = 0.00`, `duty = 0.00`, `vatRate = 8.1%`, `commercial_order`, `registered_ddp`, `post_eu`, `simplified_fee_waived`, `onlinePayDiscount = 0` → `status = REGISTERED_DDP`, `checkoutVat = round(50.00 × 8.1%) = CHF 4.05`, `recipientClearanceFee = CHF 0.00`, `recipientImportVat = CHF 0.00`, **`dueAtDelivery = CHF 0.00`**, `totalLandedCost = CHF 54.05`.
10. **Case 10 (Registered Full DDP with Non-Zero Agricultural Duty — Recipient Owes CHF 0 at Delivery)**: `goods = 120.00`, `shipping = 15.00`, `insurance = 0.00`, `duty = 12.00`, `vatRate = 2.6%`, `commercial_order`, `registered_ddp`, `post_eu`, `simplified_fee_waived`, `onlinePayDiscount = 0` → `status = REGISTERED_DDP`, `checkoutVat = round(135.00 × 2.6%) = CHF 3.51`, `recipientCustomsDuty = CHF 0.00`, `recipientClearanceFee = CHF 0.00`, `recipientImportVat = CHF 0.00`, **`dueAtDelivery = CHF 0.00`**, `totalLandedCost = CHF 138.51`.
11. **Case 11 (Private-to-Private Gift — Exempt at Exact `CHF 100.00` Goods Value Despite `CHF 25.00` Shipping)**: `goods = 100.00`, `shipping = 25.00`, `insurance = 0.00`, `duty = 0.00`, `vatRate = 8.1%`, `private_gift`, `recipient_dap`, `post_eu`, `simplified_fee_waived`, `onlinePayDiscount = 0` → `goods <= 100.00` → `status = GIFT_EXEMPT`, `recipientClearanceFee = CHF 0.00`, `recipientImportVat = CHF 0.00`, **`dueAtDelivery = CHF 0.00`**, `totalLandedCost = CHF 125.00`.
12. **Case 12 (Private-to-Private Gift — Cliff Exceeded at `CHF 100.05` Goods Value, Full Parcel Taxed)**: `goods = 100.05`, `shipping = 25.00`, `insurance = 0.00`, `duty = 0.00`, `vatRate = 8.1%`, `private_gift`, `recipient_dap`, `post_eu`, `simplified_fee_waived`, `onlinePayDiscount = 0` → `goods > 100.00` → `preClearanceBase = 125.05`, `surcharge = round(125.05 × 3%) = 3.75`, `recipientClearanceFee = 13.00 + 3.75 = CHF 16.75`, `vatBase = 125.05 + 16.75 = CHF 141.80`, `recipientImportVat = round(141.80 × 8.1%) = CHF 11.49` → **`dueAtDelivery = CHF 28.24`**, `totalLandedCost = CHF 153.29`.
13. **Case 13 (Agricultural Goods `CHF 12.00` Duty + Custom Courier `CHF 25.00`, 2.6% VAT Below CHF 5)**: `goods = 120.00`, `shipping = 15.00`, `insurance = 0.00`, `duty = 12.00`, `vatRate = 2.6%`, `commercial_order`, `recipient_dap`, `custom_courier`, `customClearanceFee = 25.00`, `simplified_fee_waived`, `onlinePayDiscount = 0` → `recipientCustomsDuty = CHF 12.00 (> 5.00)`, `preClearanceBase = 147.00`, `recipientClearanceFee = CHF 25.00`, `vatBase = 172.00`, `172.00 × 2.6% = 4.472 <= 5.00` → `recipientImportVat = CHF 0.00` → **`dueAtDelivery = CHF 37.00`**, `totalLandedCost = CHF 172.00`.
14. **Case 14 (Agricultural Goods `CHF 5.00` Duty — Both Duty & VAT Exempt under `≤ CHF 5.00`)**: `goods = 45.00`, `shipping = 10.00`, `insurance = 0.00`, `duty = 5.00`, `vatRate = 8.1%`, `commercial_order`, `recipient_dap`, `post_eu`, `simplified_fee_waived`, `onlinePayDiscount = 0` → `recipientCustomsDuty = CHF 0.00 (5.00 <= 5.00)`, `preClearanceBase = 55.00 (< 63.00)` → `status = DE_MINIMIS_EXEMPT`, **`dueAtDelivery = CHF 0.00`**, `totalLandedCost = CHF 55.00`.
15. **Case 15 (`BAZG R-69-02 § 2.4` Ordinary Clearance Counterexample — Fee Pushes VAT Over CHF 5)**: `goods = 50.00`, `shipping = 0.00`, `insurance = 0.00`, `duty = 0.00`, `vatRate = 8.1%`, `commercial_order`, `recipient_dap`, `custom_courier`, `customClearanceFee = 20.00`, `ordinary_fee_charged`, `onlinePayDiscount = 0` → `vatBase = 50.00 + 20.00 = CHF 70.00`, `70.00 × 8.1% = 5.67 > 5.00` → `status = BORDER_TAXABLE`, `recipientClearanceFee = CHF 20.00`, `recipientImportVat = CHF 5.67`, **`dueAtDelivery = CHF 25.67`**, `totalLandedCost = CHF 75.67`.
16. **Case 16 (`BAZG R-69-02 § 2.4` Ordinary Clearance — VAT Remains ≤ CHF 5, Fee Still Charged)**: `goods = 30.00`, `shipping = 0.00`, `insurance = 0.00`, `duty = 0.00`, `vatRate = 8.1%`, `commercial_order`, `recipient_dap`, `custom_courier`, `customClearanceFee = 20.00`, `ordinary_fee_charged`, `onlinePayDiscount = 0` → `vatBase = 30.00 + 20.00 = CHF 50.00`, `50.00 × 8.1% = 4.05 <= 5.00` → `status = ORDINARY_FEE_ONLY`, `recipientClearanceFee = CHF 20.00`, `recipientImportVat = CHF 0.00`, **`dueAtDelivery = CHF 20.00`**, `totalLandedCost = CHF 50.00`.

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 statutory research for 2026 Swiss postal & courier import VAT (8.1% / 2.6%), CHF 5 de minimis, industrial tariff abolition, CHF 100 private gift exemption, `MWSTG Art. 20a` platform taxation, and 2026 Swiss Post clearance tariffs | `verified-enacted-in-force` | S1–S12 | Drafted `docs/LAW-SPEC.md` (`R0 Status: DRAFT`) |
| `2026-12-30` | Codex R0 audit (`session 01a2c80f-7cdb-79a1-bccf-4d1d26df051d`): P0-01 Swiss Post practical `CHF 63` / `CHF 194` threshold vs mathematical `61.72` / `192.30`; P0-02 `BAZG R-69-02 § 2.4` `clearanceMode` (`simplified_fee_waived` vs `ordinary_fee_charged`) + Case 15–16; P1-01 separate 2019 mail-order vs 2025 platform taxation; P1-02 full DDP recipient `0` duty/VAT/fee + Case 10; P1-03 packaging in `shippingChf`; P2-01..P2-03 direct BAZG URLs, BigInt notation & effective-date separation | `verified-enacted-in-force` | S2 (`R-69-02 § 2.4`), S4 (`R-18-03`), S5, S7, S8, S10–S12 | Applied all 8 findings; upgraded `R0 Status` to `R0-VERIFIED`; cleared for `calculator-kit v1.1.0` build |
| `2026-12-30` | Codex R1 Jury (`P1-04`): Align non-Post `≤ CHF 5.00` exemption test with nearest-1-Rappen rounded VAT (`roundedVat > 500n`) so a displayed `CHF 5.00` VAT is never charged | `implementation-bug` | S8 (`SR 641.204 Art. 1 Bst. d`), S2 (`R-69-02 § 2.4`) | Updated Section 1 & 3.2, `descriptor.json`, `calc-descriptor.js`, and Oracles `ch-23..ch-26` |
