import {
  fullHistories,
  REPORT_URL,
  REPORT_2024_URL,
  transparencyByYear,
  sourceDiscrepancies,
  transparencyCriteria,
  VERIFIED_COMPONENT_BREAKDOWNS,
  VERIFIED_TRANSPARENCY_TOTALS,
  TARGET_MUNICIPALITIES,
} from "@/lib/lgpi-data";

export default function MethodologyPage() {
  return (
    <main>
      <section className="page-hero">
        <div className="shell">
          <p className="eyebrow">Methods · provenance · QA</p>
          <h1>How to read the index</h1>
          <p>Frontier Centre publishes transparency scores. Provincial returns, archived LGPI tables and audited municipal statements supply the financial figures. The year selector refers to the financial statements in both cases.</p>
        </div>
      </section>
      <section className="section">
        <div className="shell prose">
          <h2>The 33-point transparency framework</h2>
          <p>Frontier assigns up to 33 points across ten criteria. A score describes how a municipality reports its finances. It does not measure fiscal health.</p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Criterion</th><th>Maximum</th></tr></thead>
              <tbody>
                {transparencyCriteria.map((criterion) => (
                  <tr key={criterion.key}><td>{criterion.label}</td><td><strong>{criterion.max}</strong></td></tr>
                ))}
                <tr><td><strong>Total</strong></td><td><strong>33</strong></td></tr>
              </tbody>
            </table>
          </div>

          <h2>2020–2024 financial coverage</h2>
          <p>
            Of {TARGET_MUNICIPALITIES} profiles, {fullHistories.length} have figures for all five years for revenue, spending, long-term debt, capital assets, financial assets, liabilities and net financial assets.
            Hamilton’s financial records run through 2023. The other 49 measures depend on what each source discloses.
          </p>
          <p>
            We added 102 municipalities with five years of provincial returns in Alberta, British Columbia, Ontario and Quebec. The selection reflects data availability and includes towns and districts.
            Ontario debt and Charlottetown’s 2023 and 2024 revenue are provisional because the source definitions need review.
          </p>
          <p>
            For 2020–2022 outside these four provinces, the original LGPI financial tables supply most figures.
            Where net financial assets were blank, we subtracted liabilities from financial assets.
            We used audited figures for Whitehorse and for Fredericton in 2020, where the archive showed zero expenses.
          </p>
          <h2>Which municipalities have scores?</h2>
          <p>
            For 2020–2022 we exclude all-zero archive rows of uncertain status. We also withhold Markham’s 2020 and Charlottetown’s 2022 scores because some components exceed their published limits.
            Each year’s average covers only that year’s scored municipalities. Changes in the sample can affect the average.
          </p>
          <p>
            The 2025 edition includes {VERIFIED_TRANSPARENCY_TOTALS} scores for 2023 and {VERIFIED_COMPONENT_BREAKDOWNS} complete breakdowns.
            The 2026 edition includes {transparencyByYear[2024].length} scores for 2024. Both editions exclude Quebec.
            Hamilton received zero points for 2023 and was excluded for 2024.
          </p>
          <h2>Which 2023 score is used?</h2>
          <p>Frontier’s 2026 tables give a different 2023 score for 20 municipalities. The 2024 index uses the comparison column printed in those tables to reproduce Frontier’s point changes. The 2023 view and side-by-side comparisons retain the original 2025 edition scores. For example, Regina originally received 25. The later table compares 30 with 30 and reports no change.</p>
          <p>The Ontario narrative describes a four-point drop for Niagara Falls. We follow the detailed table on page 11, which lists 28 and 26, a two-point drop.</p>

          <h2>Financial observations</h2>
          <p>
            The financial model mirrors the legacy LGPI categories, but the extraction layer keeps the original municipal source beside every normalized field. Where definitions may differ, the figures carry a review flag.
          </p>
          <p>
            The available states are <span className="codeish">reported</span>, <span className="codeish">pending_review</span>, <span className="codeish">not_reported</span>, <span className="codeish">not_applicable</span>, and <span className="codeish">source_unavailable</span>. A blank is never silently converted to zero.
          </p>

          <h2>Year-over-year change</h2>
          <p>
            City profiles compare the same metric in consecutive years using Canadian dollars, without inflation adjustment.
            Dollar change is the later value minus the earlier value. Percentage change divides that difference by a positive earlier value.
            A zero or negative baseline has no displayed percentage change. Missing values and mappings still under review have no calculated change.
          </p>
          <p>
            Each value retains its year, review state and source details. The figures come from the available statements for each year. Whitehorse’s 2021 figures come from its 2022 comparative column. Accounting changes and municipal service responsibilities
            should be considered before interpreting a change as improved or worsened performance.
          </p>

          <h2>Household normalization</h2>
          <p>
            Legacy LGPI pages display totals, dollars per household, and percentage of provincial average. This reconstruction deliberately withholds the latter two until the exact year-specific dwelling denominators and aggregation rules are source-verified. Historical comparability takes priority over substituting a convenient population denominator.
          </p>

          <h2>Known source conflicts</h2>
          <p>Where two Frontier publications disagree, the detailed report table is used provisionally and the conflict remains visible for editorial review.</p>
          <ul>
            {sourceDiscrepancies.map((item) => <li key={item.municipality}><strong>{item.municipality}:</strong> {item.issue}</li>)}
          </ul>

          <h2>Primary sources</h2>
          <p><a href={REPORT_2024_URL} target="_blank" rel="noreferrer">Frontier Centre — Local Government Performance Index 2026 report ↗</a></p>
          <p><a href={REPORT_URL} target="_blank" rel="noreferrer">Frontier Centre — Local Government Performance Index 2025 report ↗</a></p>
        </div>
      </section>
    </main>
  );
}
