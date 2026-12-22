# Data provenance and QA contract

For current coverage and adjustments to earlier releases, see [the five-year source notes](FIVE_YEAR_COVERAGE.md).

LGPI is being rebuilt as a source-backed data product. Every observation should be traceable through this chain:

```
municipality
  -> fiscal year
  -> source document
  -> original reported concept
  -> normalized LGPI metric
  -> value
  -> QA status
  -> publication
```

## Required provenance fields

Financial observations store:

- municipality slug
- fiscal year
- normalized metric key
- value in reported LGPI units
- observation status
- source URL
- source label
- source location/page/table
- mapping or review note when needed

## Observation states

`reported`
: Source and mapping are verified strongly enough to publish.

`pending_review`
: A source value exists, but aggregation or semantic mapping needs human confirmation.

`not_reported`
: The applicable source does not report the field.

`not_applicable`
: The field does not apply to that municipal structure.

`source_unavailable`
: The expected source cannot currently be retrieved.

No state is automatically converted to numeric zero.

## Transparency sources

The 2023 transparency index is reconstructed from the detailed regional tables in Frontier Centre's 2025 LGPI publication. When a detailed table and a summary/media release conflict, the detailed table is used provisionally and the conflict is registered in `docs/RECONSTRUCTION_STATUS.md`.

## Legacy metric compatibility

The public LGPI financial pages expose a stable four-section field structure:

1. Financial position
2. Revenue
3. Expenditure
4. Expenditures by object

The app preserves those field identities in `metricCatalog`. Source terms are not automatically collapsed into legacy fields when definitions may differ. For example, a city's "sales of goods and services" line is not silently renamed "user charges" without confirming the legacy LGPI mapping rule.

## Household normalization

Historic LGPI pages provide total values, dollars per household, and percentage of provincial average. This reconstruction does not calculate the latter two until the exact dwelling denominator and provincial aggregation logic are verified for each financial year.

That preserves comparability and prevents a convenient but methodologically different population denominator from replacing the published household convention.

## Year-over-year publication rules

- Only two `reported`, finite observations for the same municipality and metric in consecutive years produce a change.
- Pending-review values remain visible with their labels and evidence, but never produce a calculated delta.
- Dollar change is current minus prior; percentage change is that difference divided by a strictly positive prior value.
- A zero or negative baseline retains its dollar change with an explanation for the absent percentage.
- Figures are nominal CAD, not inflation adjusted. The original annual observations remain intact; no restatement reconciliation is implied.
- City comparison cards and tables retain each value's year, review status, source concept, mapping note and source link.

## Transparency by statement year

The [2025 LGPI report](https://frontiercentre.org/wp-content/uploads/PR148_LGPI2025_JN0525_F1.pdf#page=12) gives the original 2023 scores on pages 12–18. Page 17 supplies the seven Atlantic component breakdowns that were previously missing. All 80 rows in the application now have ten component values. Clarington and Hamilton have explicit published zeros.

The [2026 LGPI report](https://frontiercentre.org/wp-content/uploads/LGPI2026_NV2426_F1.pdf#page=8) covers 2024 statements. Its regional tables occupy pages 8–12. The 79 entries in `data/2024/transparency.json` use the directory slug, PDF page, ten components in `transparencyCriteria` order, total score, the source's 2023 column (`prior`) and signed point movement (`change`). Hamilton and the 19 Quebec profiles have no 2024 score. These exclusions do not affect municipal financial records.

The 2026 tables and original 2023 scores differ for 20 cities. For example, the original Clarington row was zero, while the later comparison shows 24 in both years. We do not assume why the figures changed. The index reports the published movement, shows the original score alongside each differing baseline and links to the earlier profile. Compare always uses the original score for each selected year. The Niagara Falls narrative on page 10 describes a four-point decline. The page 11 table gives 28, 26 and −2, so we use that internally consistent row.

To verify a refresh, match each table to its slug and page, check the ten criteria against their maxima, sum each row and subtract the printed baseline. The 2024 rows sum to 2,160 points with a net increase of 20. The independent national checks are 20 increases, 48 unchanged, 11 decreases and seven leaders at 32. Run `npm test` and `npm run test:smoke` against the production build.
