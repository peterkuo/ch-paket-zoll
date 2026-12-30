'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ch-paket-zoll",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D",
    "F"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "CH",
    "jurisdiction": "Switzerland",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2026-12-31",
    "authority": "Federal Office for Customs and Border Security (BAZG / FOCBS) & Federal Tax Administration (ESTV / FTA) — MWSTG SR 641.20 (Art. 7(3)(b), Art. 20a, Art. 25, Art. 53–55), EFD Ordinance SR 641.204 (Art. 1(a) & (d)), BAZG R-69-02 § 2.4 & R-18-03 § 1.1/1.3, Abolition of Industrial Tariffs (eff. 2024-01-01), and Post CH AG 2026 Import Clearance Tariffs",
    "officialUrl": "https://www.bazg.admin.ch/de/empfangen-von-briefen-und-paketen",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Zurich",
    "sources": [
      "BAZG bazg.admin.ch — Empfangen von Briefen und Paketen, Bemessungsgrundlagen (MWSTG Art. 54, R-69-02 § 2.4), Geschenksendungen & R-18-03 § 1.1/1.3, Aufhebung der Industriezölle per 1.1.2024.",
      "Fedlex fedlex.admin.ch — MWSTG SR 641.20 (Art. 7 Abs. 3 Bst. b eff. 2019-01-01, Art. 20a Plattformbesteuerung eff. 2025-01-01, Art. 25 & 55 8.1%/2.6%, Art. 53–54) & EFD-Verordnung SR 641.204 (Art. 1 Bst. a CHF 100 private gifts, Bst. d CHF 5 tax de minimis).",
      "ESTV estv.admin.ch & Post CH AG post.ch — MWST-Steuersätze (8.1% / 2.6% incl. menstrual hygiene eff. 2025-01-01), Versandhandel und Plattformbesteuerung, and 2026 Importverzollung tariffs (CHF 13 EU / CHF 16 RoW, -CHF 1.50 online, +3%, max CHF 70, excl. VAT, CHF 63 / CHF 194 practical FAQ thresholds)."
    ],
    "exclusions": [
      "Excludes personal cross-border traveler allowances (Reisefreigrenze CHF 150 eff. 2025-01-01 — postal & courier shipments only).",
      "Excludes alcohol & tobacco excise/monopoly taxes (Biersteuer, Spirituosensteuer, Tabaksteuer), automobile/luxury taxes, VOC levies, Tares HS agricultural weight-duty lookup, BAZG daily FX conversion, Swiss Post supplementary fees (CHF 20 value clarification, > 5 tariff lines, CITES), and mixed-VAT-rate single parcels."
    ],
    "assumptions": [
      "All monetary arithmetic uses exact BigInt Swiss Rappen (CHF 1.00 = 100n; zero IEEE-754 floats) with nearest 1 Rappen (CHF 0.01) half-up rounding per line item as an explicit estimator convention (actual carrier/cash billing may round totals to 5 Rappen).",
      "For Swiss Post simplified clearance (simplified_fee_waived), adopts Post CH AG's published practical taxable thresholds (CHF 63.00 at 8.1% / CHF 194.00 at 2.6%); under ordinary_fee_charged (BAZG R-69-02 § 2.4), clearance fee enters VAT base before testing statutory <= CHF 5.00 exemption."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "ch-parcel-import-vat-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ch2026"
    }
  ],
  "format": {
    "currency": "CHF",
    "moneyDigits": 2,
    "decimal": ".",
    "group": "'",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "goodsValueChf",
      "type": "money",
      "min": "1",
      "max": "500000000",
      "default": "80.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "shippingChf",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "12.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "insuranceChf",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "estimatedCustomsDutyChf",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "vatRatePct",
      "type": "enum",
      "options": [
        "8.1",
        "2.6"
      ],
      "default": "8.1",
      "privacy": "private",
      "required": true
    },
    {
      "id": "shipmentType",
      "type": "enum",
      "options": [
        "commercial_order",
        "private_gift"
      ],
      "default": "commercial_order",
      "privacy": "private",
      "required": true
    },
    {
      "id": "sellerRegime",
      "type": "enum",
      "options": [
        "recipient_dap",
        "registered_ddp"
      ],
      "default": "recipient_dap",
      "privacy": "private",
      "required": true
    },
    {
      "id": "carrier",
      "type": "enum",
      "options": [
        "post_eu",
        "post_row",
        "custom_courier"
      ],
      "default": "post_eu",
      "privacy": "private",
      "required": true
    },
    {
      "id": "clearanceMode",
      "type": "enum",
      "options": [
        "simplified_fee_waived",
        "ordinary_fee_charged"
      ],
      "default": "simplified_fee_waived",
      "privacy": "private",
      "required": true
    },
    {
      "id": "onlinePayDiscount",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "customClearanceFeeChf",
      "type": "money",
      "min": "0",
      "max": "50000",
      "default": "20.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "euPostOnlineShop",
      "kind": "official",
      "values": {
        "goodsValueChf": "80.00",
        "shippingChf": "12.00",
        "insuranceChf": "0.00",
        "estimatedCustomsDutyChf": "0.00",
        "vatRatePct": "8.1",
        "shipmentType": "commercial_order",
        "sellerRegime": "recipient_dap",
        "carrier": "post_eu",
        "clearanceMode": "simplified_fee_waived",
        "onlinePayDiscount": "0",
        "customClearanceFeeChf": "20.00"
      }
    },
    {
      "id": "belowCliffBooks",
      "kind": "official",
      "values": {
        "goodsValueChf": "150.00",
        "shippingChf": "12.00",
        "insuranceChf": "0.00",
        "estimatedCustomsDutyChf": "0.00",
        "vatRatePct": "2.6",
        "shipmentType": "commercial_order",
        "sellerRegime": "recipient_dap",
        "carrier": "post_eu",
        "clearanceMode": "simplified_fee_waived",
        "onlinePayDiscount": "0",
        "customClearanceFeeChf": "20.00"
      }
    },
    {
      "id": "registeredPlatformDdp",
      "kind": "official",
      "values": {
        "goodsValueChf": "80.00",
        "shippingChf": "12.00",
        "insuranceChf": "0.00",
        "estimatedCustomsDutyChf": "0.00",
        "vatRatePct": "8.1",
        "shipmentType": "commercial_order",
        "sellerRegime": "registered_ddp",
        "carrier": "post_eu",
        "clearanceMode": "simplified_fee_waived",
        "onlinePayDiscount": "0",
        "customClearanceFeeChf": "20.00"
      }
    },
    {
      "id": "ordinaryCourierTrap",
      "kind": "official",
      "values": {
        "goodsValueChf": "50.00",
        "shippingChf": "0.00",
        "insuranceChf": "0.00",
        "estimatedCustomsDutyChf": "0.00",
        "vatRatePct": "8.1",
        "shipmentType": "commercial_order",
        "sellerRegime": "recipient_dap",
        "carrier": "custom_courier",
        "clearanceMode": "ordinary_fee_charged",
        "onlinePayDiscount": "0",
        "customClearanceFeeChf": "20.00"
      }
    }
  ],
  "params": {
    "ch2026": {
      "vatStdBps": "810",
      "vatRedBps": "260",
      "taxDeMinimisRappen": "500",
      "taxDeMinimisProduct": "5000000",
      "postStdThresholdRappen": "6300",
      "postRedThresholdRappen": "19400",
      "giftCapRappen": "10000",
      "postEuBaseRappen": "1300",
      "postRowBaseRappen": "1600",
      "postOnlineDiscountRappen": "150",
      "postSurchargePct": "3",
      "postCapRappen": "7000"
    }
  },
  "nodes": [
    {
      "id": "zero",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "one",
      "op": "const",
      "value": {
        "int": "1"
      }
    },
    {
      "id": "hundred",
      "op": "const",
      "value": {
        "int": "100"
      }
    },
    {
      "id": "tenThousand",
      "op": "const",
      "value": {
        "int": "10000"
      }
    },
    {
      "id": "goodsPlusShip",
      "op": "math.add",
      "args": [
        "$in.goodsValueChf",
        "$in.shippingChf"
      ]
    },
    {
      "id": "orderSubtotalRappen",
      "op": "math.add",
      "args": [
        "$n.goodsPlusShip",
        "$in.insuranceChf"
      ]
    },
    {
      "id": "isStdVat",
      "op": "logic.eq",
      "args": [
        "$in.vatRatePct",
        "8.1"
      ]
    },
    {
      "id": "vatRateBps",
      "op": "logic.if",
      "args": [
        "$n.isStdVat",
        "$p.vatStdBps",
        "$p.vatRedBps"
      ]
    },
    {
      "id": "dutyExceeds5",
      "op": "logic.gt",
      "args": [
        "$in.estimatedCustomsDutyChf",
        "$p.taxDeMinimisRappen"
      ]
    },
    {
      "id": "statutoryCustomsDutyRappen",
      "op": "logic.if",
      "args": [
        "$n.dutyExceeds5",
        "$in.estimatedCustomsDutyChf",
        "$n.zero"
      ]
    },
    {
      "id": "preClearanceBaseRappen",
      "op": "math.add",
      "args": [
        "$n.orderSubtotalRappen",
        "$n.statutoryCustomsDutyRappen"
      ]
    },
    {
      "id": "isRegisteredDdp",
      "op": "logic.eq",
      "args": [
        "$in.sellerRegime",
        "registered_ddp"
      ]
    },
    {
      "id": "isPrivateGift",
      "op": "logic.eq",
      "args": [
        "$in.shipmentType",
        "private_gift"
      ]
    },
    {
      "id": "giftValueLte100",
      "op": "logic.lte",
      "args": [
        "$in.goodsValueChf",
        "$p.giftCapRappen"
      ]
    },
    {
      "id": "notDdp",
      "op": "logic.not",
      "args": [
        "$n.isRegisteredDdp"
      ]
    },
    {
      "id": "giftAndUnderCap",
      "op": "logic.and",
      "args": [
        "$n.isPrivateGift",
        "$n.giftValueLte100"
      ]
    },
    {
      "id": "isGiftExempt",
      "op": "logic.and",
      "args": [
        "$n.notDdp",
        "$n.giftAndUnderCap"
      ]
    },
    {
      "id": "isPostEu",
      "op": "logic.eq",
      "args": [
        "$in.carrier",
        "post_eu"
      ]
    },
    {
      "id": "isPostRow",
      "op": "logic.eq",
      "args": [
        "$in.carrier",
        "post_row"
      ]
    },
    {
      "id": "isSwissPost",
      "op": "logic.or",
      "args": [
        "$n.isPostEu",
        "$n.isPostRow"
      ]
    },
    {
      "id": "isOnlineDiscount",
      "op": "logic.eq",
      "args": [
        "$in.onlinePayDiscount",
        "1"
      ]
    },
    {
      "id": "isOrdinaryMode",
      "op": "logic.eq",
      "args": [
        "$in.clearanceMode",
        "ordinary_fee_charged"
      ]
    },
    {
      "id": "postBaseRaw",
      "op": "logic.if",
      "args": [
        "$n.isPostEu",
        "$p.postEuBaseRappen",
        "$p.postRowBaseRappen"
      ]
    },
    {
      "id": "postDiscountRappen",
      "op": "logic.if",
      "args": [
        "$n.isOnlineDiscount",
        "$p.postOnlineDiscountRappen",
        "$n.zero"
      ]
    },
    {
      "id": "postBaseNet",
      "op": "math.sub",
      "args": [
        "$n.postBaseRaw",
        "$n.postDiscountRappen"
      ]
    },
    {
      "id": "postSurchargeRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.preClearanceBaseRappen",
        "$p.postSurchargePct",
        "$n.hundred"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawPostFeeRappen",
      "op": "math.add",
      "args": [
        "$n.postBaseNet",
        "$n.postSurchargeRappen"
      ]
    },
    {
      "id": "cappedPostFeeRappen",
      "op": "math.min",
      "args": [
        "$n.rawPostFeeRappen",
        "$p.postCapRappen"
      ]
    },
    {
      "id": "carrierFeeRappen",
      "op": "logic.if",
      "args": [
        "$n.isSwissPost",
        "$n.cappedPostFeeRappen",
        "$in.customClearanceFeeChf"
      ]
    },
    {
      "id": "postPracticalThreshold",
      "op": "logic.if",
      "args": [
        "$n.isStdVat",
        "$p.postStdThresholdRappen",
        "$p.postRedThresholdRappen"
      ]
    },
    {
      "id": "postMeetsThreshold",
      "op": "logic.gte",
      "args": [
        "$n.preClearanceBaseRappen",
        "$n.postPracticalThreshold"
      ]
    },
    {
      "id": "preVatRoundedRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.preClearanceBaseRappen",
        "$n.vatRateBps",
        "$n.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "exactPreVatExceeds5",
      "op": "logic.gt",
      "args": [
        "$n.preVatRoundedRappen",
        "$p.taxDeMinimisRappen"
      ]
    },
    {
      "id": "simplifiedPreVatTriggers",
      "op": "logic.if",
      "args": [
        "$n.isSwissPost",
        "$n.postMeetsThreshold",
        "$n.exactPreVatExceeds5"
      ]
    },
    {
      "id": "hasStatutoryDuty",
      "op": "logic.gt",
      "args": [
        "$n.statutoryCustomsDutyRappen",
        "$n.zero"
      ]
    },
    {
      "id": "simplifiedTaxable",
      "op": "logic.or",
      "args": [
        "$n.hasStatutoryDuty",
        "$n.simplifiedPreVatTriggers"
      ]
    },
    {
      "id": "notOrdinaryMode",
      "op": "logic.not",
      "args": [
        "$n.isOrdinaryMode"
      ]
    },
    {
      "id": "notGiftExempt",
      "op": "logic.not",
      "args": [
        "$n.isGiftExempt"
      ]
    },
    {
      "id": "dapNonGift",
      "op": "logic.and",
      "args": [
        "$n.notDdp",
        "$n.notGiftExempt"
      ]
    },
    {
      "id": "notSimplifiedTaxable",
      "op": "logic.not",
      "args": [
        "$n.simplifiedTaxable"
      ]
    },
    {
      "id": "simplifiedNonGift",
      "op": "logic.and",
      "args": [
        "$n.dapNonGift",
        "$n.notOrdinaryMode"
      ]
    },
    {
      "id": "isDeMinimisExempt",
      "op": "logic.and",
      "args": [
        "$n.simplifiedNonGift",
        "$n.notSimplifiedTaxable"
      ]
    },
    {
      "id": "simplifiedClearanceActive",
      "op": "logic.and",
      "args": [
        "$n.simplifiedNonGift",
        "$n.simplifiedTaxable"
      ]
    },
    {
      "id": "ordinaryClearanceActive",
      "op": "logic.and",
      "args": [
        "$n.notDdp",
        "$n.isOrdinaryMode"
      ]
    },
    {
      "id": "isClearanceCharged",
      "op": "logic.or",
      "args": [
        "$n.simplifiedClearanceActive",
        "$n.ordinaryClearanceActive"
      ]
    },
    {
      "id": "recipientClearanceFeeRappen",
      "op": "logic.if",
      "args": [
        "$n.isClearanceCharged",
        "$n.carrierFeeRappen",
        "$n.zero"
      ]
    },
    {
      "id": "dapDutyActive",
      "op": "logic.and",
      "args": [
        "$n.dapNonGift",
        "$n.isClearanceCharged"
      ]
    },
    {
      "id": "recipientCustomsDutyRappen",
      "op": "logic.if",
      "args": [
        "$n.dapDutyActive",
        "$n.statutoryCustomsDutyRappen",
        "$n.zero"
      ]
    },
    {
      "id": "borderVatBaseCandidate",
      "op": "math.add",
      "args": [
        "$n.preClearanceBaseRappen",
        "$n.recipientClearanceFeeRappen"
      ]
    },
    {
      "id": "vatBaseNonDdp",
      "op": "logic.if",
      "args": [
        "$n.isGiftExempt",
        "$n.zero",
        "$n.borderVatBaseCandidate"
      ]
    },
    {
      "id": "vatBaseRappen",
      "op": "logic.if",
      "args": [
        "$n.isRegisteredDdp",
        "$n.orderSubtotalRappen",
        "$n.vatBaseNonDdp"
      ]
    },
    {
      "id": "rawBorderVatRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.borderVatBaseCandidate",
        "$n.vatRateBps",
        "$n.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "borderVatExceeds5",
      "op": "logic.gt",
      "args": [
        "$n.rawBorderVatRappen",
        "$p.taxDeMinimisRappen"
      ]
    },
    {
      "id": "dapVatActive",
      "op": "logic.and",
      "args": [
        "$n.dapDutyActive",
        "$n.borderVatExceeds5"
      ]
    },
    {
      "id": "recipientImportVatRappen",
      "op": "logic.if",
      "args": [
        "$n.dapVatActive",
        "$n.rawBorderVatRappen",
        "$n.zero"
      ]
    },
    {
      "id": "rawCheckoutVatRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.orderSubtotalRappen",
        "$n.vatRateBps",
        "$n.tenThousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "checkoutVatRappen",
      "op": "logic.if",
      "args": [
        "$n.isRegisteredDdp",
        "$n.rawCheckoutVatRappen",
        "$n.zero"
      ]
    },
    {
      "id": "dutyPlusFee",
      "op": "math.add",
      "args": [
        "$n.recipientCustomsDutyRappen",
        "$n.recipientClearanceFeeRappen"
      ]
    },
    {
      "id": "isCustomCourier",
      "op": "logic.eq",
      "args": [
        "$in.carrier",
        "custom_courier"
      ]
    },
    {
      "id": "errGiftDdp",
      "op": "logic.and",
      "args": [
        "$n.isPrivateGift",
        "$n.isRegisteredDdp"
      ]
    },
    {
      "id": "errOnlineCustom",
      "op": "logic.and",
      "args": [
        "$n.isOnlineDiscount",
        "$n.isCustomCourier"
      ]
    },
    {
      "id": "errOrdinaryDdp",
      "op": "logic.and",
      "args": [
        "$n.isOrdinaryMode",
        "$n.isRegisteredDdp"
      ]
    },
    {
      "id": "errCross12",
      "op": "logic.or",
      "args": [
        "$n.errGiftDdp",
        "$n.errOnlineCustom"
      ]
    },
    {
      "id": "anyCrossFieldError",
      "op": "logic.or",
      "args": [
        "$n.errCross12",
        "$n.errOrdinaryDdp"
      ]
    },
    {
      "id": "crossGuardDivisor",
      "op": "logic.if",
      "args": [
        "$n.anyCrossFieldError",
        "$n.zero",
        "$n.one"
      ]
    },
    {
      "id": "crossFieldGuard",
      "op": "math.divRound",
      "args": [
        "$n.zero",
        "$n.crossGuardDivisor"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "dueAtDeliveryRaw",
      "op": "math.add",
      "args": [
        "$n.dutyPlusFee",
        "$n.recipientImportVatRappen"
      ]
    },
    {
      "id": "dueAtDeliveryRappen",
      "op": "math.add",
      "args": [
        "$n.dueAtDeliveryRaw",
        "$n.crossFieldGuard"
      ]
    },
    {
      "id": "totalTaxAndFeesRappen",
      "op": "math.add",
      "args": [
        "$n.checkoutVatRappen",
        "$n.dueAtDeliveryRappen"
      ]
    },
    {
      "id": "totalLandedCostRappen",
      "op": "math.add",
      "args": [
        "$n.orderSubtotalRappen",
        "$n.totalTaxAndFeesRappen"
      ]
    },
    {
      "id": "effectiveOverheadBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalTaxAndFeesRappen",
        "$n.tenThousand",
        "$n.orderSubtotalRappen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "noImportVat",
      "op": "logic.eq",
      "args": [
        "$n.recipientImportVatRappen",
        "$n.zero"
      ]
    },
    {
      "id": "noRecipientDuty",
      "op": "logic.eq",
      "args": [
        "$n.recipientCustomsDutyRappen",
        "$n.zero"
      ]
    },
    {
      "id": "noBorderTaxes",
      "op": "logic.and",
      "args": [
        "$n.noImportVat",
        "$n.noRecipientDuty"
      ]
    },
    {
      "id": "ordinaryNonGift",
      "op": "logic.and",
      "args": [
        "$n.dapNonGift",
        "$n.isOrdinaryMode"
      ]
    },
    {
      "id": "isOrdinaryFeeOnly",
      "op": "logic.and",
      "args": [
        "$n.ordinaryNonGift",
        "$n.noBorderTaxes"
      ]
    },
    {
      "id": "postOverCap",
      "op": "logic.gt",
      "args": [
        "$n.rawPostFeeRappen",
        "$p.postCapRappen"
      ]
    },
    {
      "id": "postCharged",
      "op": "logic.and",
      "args": [
        "$n.isSwissPost",
        "$n.isClearanceCharged"
      ]
    },
    {
      "id": "swissPostCapApplied",
      "op": "logic.and",
      "args": [
        "$n.postCharged",
        "$n.postOverCap"
      ]
    }
  ],
  "outputs": [
    {
      "id": "orderSubtotalRappen",
      "ref": "$n.orderSubtotalRappen",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "preClearanceBaseRappen",
      "ref": "$n.preClearanceBaseRappen",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "isRegisteredDdp",
      "ref": "$n.isRegisteredDdp",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "isGiftExempt",
      "ref": "$n.isGiftExempt",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "isDeMinimisExempt",
      "ref": "$n.isDeMinimisExempt",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "isOrdinaryFeeOnly",
      "ref": "$n.isOrdinaryFeeOnly",
      "type": "boolean",
      "role": "secondary"
    },
    {
      "id": "checkoutVatRappen",
      "ref": "$n.checkoutVatRappen",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "recipientCustomsDutyRappen",
      "ref": "$n.recipientCustomsDutyRappen",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "recipientClearanceFeeRappen",
      "ref": "$n.recipientClearanceFeeRappen",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "vatBaseRappen",
      "ref": "$n.vatBaseRappen",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "recipientImportVatRappen",
      "ref": "$n.recipientImportVatRappen",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "dueAtDeliveryRappen",
      "ref": "$n.dueAtDeliveryRappen",
      "type": "money",
      "role": "primary"
    },
    {
      "id": "totalTaxAndFeesRappen",
      "ref": "$n.totalTaxAndFeesRappen",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "totalLandedCostRappen",
      "ref": "$n.totalLandedCostRappen",
      "type": "money",
      "role": "secondary"
    },
    {
      "id": "effectiveOverheadBps",
      "ref": "$n.effectiveOverheadBps",
      "type": "integer",
      "role": "secondary"
    },
    {
      "id": "swissPostCapApplied",
      "ref": "$n.swissPostCapApplied",
      "type": "boolean",
      "role": "secondary"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "dueAtDeliveryRappen",
          "recipientImportVatRappen",
          "recipientClearanceFeeRappen",
          "totalLandedCostRappen"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "ch-01-post-eu-81-exempt-62",
      "ch-02-post-eu-81-taxable-63",
      "ch-03-post-eu-26-exempt-193",
      "ch-04-post-eu-26-taxable-194",
      "ch-05-post-eu-online-discount",
      "ch-06-post-row-insurance",
      "ch-07-post-eu-cap-70",
      "ch-08-post-row-online-exact-70",
      "ch-09-ddp-small-parcel-50",
      "ch-10-ddp-nonzero-duty-recipient-zero",
      "ch-11-gift-exempt-100-plus-ship",
      "ch-12-gift-cliff-100-05-taxed",
      "ch-13-agri-duty-12-custom-courier-vat-exempt",
      "ch-14-agri-duty-5-both-exempt",
      "ch-15-r69-ordinary-fee-pushes-vat-over-5",
      "ch-16-r69-ordinary-fee-vat-stays-exempt",
      "ch-17-default-preset-eu-post-92",
      "ch-18-books-preset-exempt-162",
      "ch-19-ddp-preset-92-saves-fee",
      "ch-20-post-row-81-exempt-62-99",
      "ch-21-post-row-26-exempt-193-99",
      "ch-22-post-row-online-discount-200",
      "ch-23-custom-courier-simplified-rounded-61-79-exempt",
      "ch-24-custom-courier-simplified-rounded-61-80-taxable",
      "ch-25-custom-courier-simplified-rounded-192-49-exempt",
      "ch-26-custom-courier-simplified-rounded-192-50-taxable",
      "ch-27-ordinary-post-eu-low-value-50",
      "ch-28-ordinary-gift-exempt-keeps-fee",
      "ch-29-agri-duty-8-post-eu-vat-exempt",
      "ch-30-agri-duty-15-custom-courier-26-vat-charged",
      "ch-31-jan1-2026-window-start",
      "ch-32-dec31-2026-window-end"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
