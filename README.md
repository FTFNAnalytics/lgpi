# Local Government Performance Index · 2020–2024

This Next.js reconstruction covers 201 Canadian municipalities. Of these, 200 have seven core financial figures for each of five years. Hamilton has four years through 2023. The site contains 30,669 numeric financial observations across the 56-field catalogue.

Start with [five-year coverage, data sources and reproduction](docs/FIVE_YEAR_COVERAGE.md) and the [presentation walkthrough](docs/PRESENTATION_RUN_OF_SHOW.md).

## Current coverage

- 102 additional municipalities across Alberta, British Columbia, Ontario and Quebec.
- Annual changes for consecutive years, a five-year financial table, independent years in Compare and source links on individual figures.
- 124 municipalities with accepted mappings for all seven measures across five years. Ontario long-term liabilities and Charlottetown’s 2023–2024 revenue remain provisional.
- Archived transparency components for 2020–2022 with invalid or ambiguous rows withheld. All 80 published 2023 scores and 79 published 2024 scores are preserved, including 20 differences between the original 2023 scores and later baselines.
- A CSV download with amounts in Canadian dollars, sources and review status.

## Product routes

- `/` — overview and municipality search
- `/transparency` — sortable annual rankings from 2020 through 2024
- `/cities` — municipality directory
- `/cities/[slug]` — evidence-backed municipality profile
- `/coverage` — annual and regional source coverage
- `/financial-history.csv` — financial observations and review flags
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

## Earlier releases

See [data provenance](docs/DATA_PROVENANCE.md) for the original imports and [continuation notes](docs/CONTINUATION_HANDOFF.md) for historical checkpoints. Earlier pitch and status documents describe the smaller sample.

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
