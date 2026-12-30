# Schweiz Paket-Zoll & Einfuhrsteuer Rechner (2026) / Switzerland Parcel Import VAT & Customs Calculator

100% offline, exact `BigInt` Swiss Rappen (`CHF 0.01`) calculator for **2026 Swiss postal and courier parcel imports (`Post- und Kuriersendungen` / online shopping)** — NOT cross-border personal traveler allowances (`Reisefreigrenze CHF 150`).

## Covered 2026 Rules
- **Import VAT (`Einfuhrsteuer`, `MWSTG Art. 25, 55`)**: `8.1%` standard rate / `2.6%` reduced rate (books, food, non-alcoholic beverages, medicines, newspapers, plants, menstrual hygiene products).
- **CHF 5.00 Tax De Minimis (`SR 641.204 Art. 1 Bst. d`, `BAZG R-69-02 § 2.4`)**: Waived when calculated VAT `≤ CHF 5.00`; Swiss Post simplified clearance uses Post CH AG's published practical taxable cutoffs (`CHF 63.00` at `8.1%`, `CHF 194.00` at `2.6%`).
- **Ordinary Clearance (`BAZG R-69-02 § 2.4`)**: Fixed courier clearance fee enters the import VAT base BEFORE testing the `CHF 5.00` VAT exemption and remains payable even if VAT stays `≤ CHF 5.00`.
- **2026 Swiss Post Tariffs (`post.ch`)**: `CHF 13.00` (EU & overseas territories) / `CHF 16.00` (Rest of World), `−CHF 1.50` online payment discount, `+3%` value surcharge, capped at `CHF 70.00` excl. VAT — included in the `MWSTG Art. 54` import VAT base.
- **Industrial Tariffs Abolished (eff. `2024-01-01`)**: `0%` customs duty on industrial goods (HS Ch. 25–97); optional Tares agricultural weight-based duty (`≤ CHF 5.00` waived).
- **Full DDP vs DAP (`MWSTG Art. 7(3)(b)` 2019 & `Art. 20a` 2025)**: Registered mail-order sellers & platforms charge Swiss VAT from `CHF 0.01` at checkout with `CHF 0.00` due from the recipient at delivery.
- **Private-to-Private Gifts (`SR 641.204 Art. 1 Bst. a`, `R-18-03`)**: Exempt up to `CHF 100.00` pure goods value excluding shipping/packaging/insurance (excl. alcohol & tobacco).

See [docs/LAW-SPEC.md](docs/LAW-SPEC.md) for all 15 verified primary official sources and 16 hand-calculated spot checks.
