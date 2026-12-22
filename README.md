# LGPI 2023–2024 Reconstruction

A pitch-ready, source-cited reconstruction of Canada's Local Government Performance Index (LGPI), with published 2023 and 2024 transparency scores and official financial-source coverage for 2023 and 2024.

This project starts by faithfully reproducing the published LGPI transparency methodology and legacy financial field structure, then improves the product layer with modern navigation, explicit provenance, coverage reporting, QA states, and a maintainable ingestion model.

## What works now

- Modern Next.js frontend.
- 2023 and 2024 Transparency Index explorer.
- All 80 transparency scores published for non-Quebec municipalities in the 2023 edition are loaded.
- All 79 transparency scores for 2024. Both editions have all ten components for every scored municipality.
- Municipality profile pages for the full 99-city LGPI universe, including Quebec as explicitly transparency-unscored.
- Side-by-side comparison.
- Reconstructed legacy financial metric catalogue.
- Reproducible/source-cited financial coverage for 2023 and 2024 across the full 99-municipality universe: 98 municipalities with observations in each year and Hamilton explicitly source-unavailable in Ontario.
- Source links and review states on financial observations.
- Explicit missing-data semantics: pending is never treated as zero.
- Known publication discrepancies documented rather than hidden.
- CI data/comparison regression tests, typecheck, production build and content-aware route checks.

## Current coverage

| Layer | Status |
| --- | ---: |
| Published municipality universe | 99 |
| Published 2023 transparency scores loaded | 80 / 80 non-Quebec scores |
| Published 2024 transparency scores | 79 |
| Full component breakdowns | 80 in 2023 and 79 in 2024 |
| Quebec municipalities unscored in the published report | 19 |
| Legacy financial fields reconstructed | 56 |
| Official 2023 financial observations | 2,981 |
| Official 2024 financial observations | 2,987 |

The [2025 report](https://frontiercentre.org/wp-content/uploads/PR148_LGPI2025_JN0525_F1.pdf) covers 2023 statements and the [2026 report](https://frontiercentre.org/wp-content/uploads/LGPI2026_NV2426_F1.pdf) covers 2024. Both omit Quebec. Hamilton received zero points in 2023 and was excluded for 2024. The 2024 view retains the later report’s comparison column and flags 20 differences from the original 2023 edition. See [data provenance](docs/DATA_PROVENANCE.md).

 The financial layers for 2023 and 2024 are rebuilt independently from official municipal and provincial sources. Alberta is generated from the province's standardized FIR/SIR workbook, British Columbia from standardized provincial financial schedules, Ontario from FIR by-schedule archives, and Quebec from MAMH's 2023 audited-report open-data workbook. Regina, Saskatoon, Winnipeg, Atlantic Canada and the territories are mapped from official audited municipal statements. Hamilton is retained as source-unavailable because its 2023 FIR is not available in Ontario's provincial system.

## Product routes

- `/` — overview and municipality search
- `/transparency` — sortable, filterable 2023 and 2024 index
- `/cities` — municipality directory
- `/cities/[slug]` — evidence-backed municipality profile
- `/coverage` — national reconstruction status and source coverage
- `/compare` — two-municipality comparison
- `/metrics` — legacy LGPI financial metric explorer
- `/methodology` — reconstruction methodology and QA rules

## Data philosophy

The reconstruction uses five explicit financial observation states:

- `reported`
- `pending_review`
- `not_reported`
- `not_applicable`
- `source_unavailable`

No blank field is silently converted to zero.

Legacy LGPI per-household and provincial-average calculations are intentionally withheld until the exact year-specific dwelling denominators and aggregation rules are verified.

## Research notes

See:

- [Reconstruction status](docs/RECONSTRUCTION_STATUS.md)
- [Data provenance and QA contract](docs/DATA_PROVENANCE.md)
- [Next data tranche](docs/NEXT_DATA_TRANCHE.md)
- [Recovered checkpoint and continuation](docs/CONTINUATION_HANDOFF.md)
- [Presentation run-of-show](docs/PRESENTATION_RUN_OF_SHOW.md)
- [2024 pitch status](docs/PITCH_STATUS_2024.md)

## Run locally

```bash
npm ci
npm run dev
```

For validation:

```bash
npm run typecheck
npm test
npm run build
```

With the production server running (`npm start`), run `npm run test:smoke` to verify the selected-year content and missing/review states. Set `LGPI_TEST_URL` when using a port other than 3000.

## Status

This is an independent reconstruction/prototype, not an official Frontier Centre production release. The objective is to demonstrate that the existing LGPI can be reproduced, brought current, and turned into a transparent, maintainable municipal-data product without inventing missing observations.
