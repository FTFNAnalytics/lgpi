# LGPI coverage from 2020 through 2024

The directory has 201 municipal governments. Across all five years, 200 have seven financial amounts each. Hamilton adds four years through 2023. The Ontario files used for this release lack its 2024 figures.

## Scope

| Year | Municipalities with seven amounts | All seven accepted | Numeric fields across the catalogue | Ranked scores |
| --- | ---: | ---: | ---: | ---: |
| 2020 | 201 | 125 | 6,257 | 72 |
| 2021 | 201 | 125 | 6,322 | 55 |
| 2022 | 201 | 125 | 6,333 | 38 |
| 2023 | 201 | 124 | 5,891 | 80 |
| 2024 | 200 | 124 | 5,866 | 79 |

The seven measures are revenue, expenditure, capital assets, long-term debt, financial assets, liabilities and net financial assets. The full catalogue contains 56 measures. Other fields depend on the source and year. All amounts are nominal Canadian dollars. The internal model stores thousands of dollars. The CSV and profiles display whole dollars.

The five-year panel contains 7,000 core amounts. Of the 200 municipalities, 124 have accepted mappings for every core amount. For 75 Ontario municipalities, FIR Schedule 74 line 9910 measures net long-term liabilities. Its relationship to LGPI debt requires review. Charlottetown's 2023 and 2024 revenue totals also need review of the aggregation basis. We show these amounts with flags and suppress changes that depend on them. Hamilton's earlier debt carries the Ontario flag too.

## Selection and comparability

The original 99 profiles remain. We added 14 Alberta, 24 British Columbia, 35 Ontario and 29 Quebec municipalities with consistent identifiers, positive operating totals and balanced statements in every year. The sample includes towns, townships and districts. It is a coverage sample, not a population ranking. Alberta follows the explicit city and town list in the importer. Elsewhere the selection uses the 2024 provincial population field within the eligible group and a stable identifier to break ties. Ontario uses lower and single tiers. North Vancouver and Langley identifiers preserve municipal type.

Only compare the same field in consecutive years when both mappings are accepted. Reported accounting policies, fiscal year ends and service responsibilities can change. Household denominators and provincial normalization remain unverified.

## Sources and exceptions

- [Provincial source manifest](../data/history/sources.json) lists the Alberta FIR workbooks, BC schedules, Ontario FIR archives and Quebec MAMH returns. The importer retains field codes and source locations. Alberta has earlier grant codes. Quebec changes from the older RF forms to CRIIX in 2023.
- Existing 2023 and 2024 data stay in place. The supplement adds Hamilton's 2023 FIR, fills missing balance-sheet fields for Brossard and Drummondville using Quebec S8, and adds Regina's [2023 capital assets](https://openregina.ca/dataset/5e011351-3612-4a51-919d-914dcef52ffb/resource/dae57e17-4742-42fb-a090-1dcc59260bdd/download/cor_2023_annual_report.pdf#page=78). Ontario's 2020 Schedule 70 reports negative other receivables for Bradford West Gwillimbury. We retain the resulting negative financial assets.
- For 2020–2022 the [LGPI archive and municipal supplements](../data/history/legacy.json) provide the other jurisdictions. Empty fields remain null. Where the archive omits net financial assets, subtract liabilities from financial assets and mark the calculation. Whitehorse uses its [2020](https://www.whitehorse.ca/wp-content/uploads/2022/04/2020AnnualReport.pdf#page=29) and [2022](https://www.whitehorse.ca/wp-content/uploads/2023/09/City-of-Whitehorse_2022-Annual-Report.pdf#page=23) statements including the 2021 comparative. [Fredericton's 2020 audit](https://www.fredericton.ca/sites/default/files/2023-05/2020_audited_financial_statements_cof_en.pdf#page=30) replaces a row with zero expenses.
- Original transparency tables for [2020](https://lgpi.ca/transparency/2020), [2021](https://lgpi.ca/transparency/2021) and [2022](https://lgpi.ca/transparency/2022) have 96 raw rows each. Retain all raw components. Omit all-zero rows of uncertain status and the above-limit components for Markham in 2020 and Charlottetown in 2022 from rankings. Preserve explicit 2023 published zeros. The [2023 and 2024 sources](DATA_PROVENANCE.md) explain differences between editions. No new scores are estimated.

## Reproduction

Run from the repository root. Use an empty cache for a fresh download or retain the cache for repeatable builds. Published files can change in place. The archived statement supplements in the script are transcriptions from the linked PDFs and need visual checks when refreshed.

```sh
python -m pip install python-calamine==0.11.0 beautifulsoup4==4.15.0 lxml==6.1.1
python scripts/expand_history.py /tmp/lgpi-history
npm ci
npm run typecheck
npm test
npm run build
```

Review the resulting data diff, especially identity changes, source labels and missing fields. Run the production server and use `npm run test:smoke` in a second terminal. Download `/financial-history.csv` from Coverage for a long-form extract with sources and review states. The file includes seven explicit unavailable rows for Hamilton in 2024. Blank amounts are missing. A numeric zero comes from the source or an explicit calculation.
