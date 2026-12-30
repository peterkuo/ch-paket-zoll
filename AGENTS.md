# `ch-paket-zoll` — Workspace Instructions

- **App Slug**: `ch-paket-zoll` (Switzerland 2026 Parcel Import VAT & Customs Clearance Fee Calculator, `M10`, `Europe/Zurich`, bilingual `de` (`de-CH`) + `en`).
- **Truth-First Constitution**: Never modify statutory parameters, formulas, or Oracles without updating [docs/LAW-SPEC.md](docs/LAW-SPEC.md) first and passing `check-law-spec.mjs ch-paket-zoll --require-r0-verified`.
- **Single Source of Truth**: All calculations run in exact `BigInt` Swiss Rappen (`CHF 1.00 = 100n`) via `tools/calculator-kit/descriptor.json` == `calc-descriptor.js` + `calc-kit.js` + `calc.js`.
- **Verification**: Run `node --test tools/verify.mjs` and `verify-calc-app.mjs ch-paket-zoll --smoke --require-law-spec`.
