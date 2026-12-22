import { YearStrip } from "@/components/year-strip";
import Link from "next/link";
import {
  selectedYear, fullHistories, historyMetrics, numericCoverage,
  availableFinancialYears, municipalitiesByYear, financialByYear,
  getFinancialCoverageByProvince,
  getFinancialSummary,
  TARGET_MUNICIPALITIES,
  transparencyByYear,
} from "@/lib/lgpi-data";

export default async function CoveragePage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const query = await searchParams;
  const year = selectedYear(query.year);
  const summary = getFinancialSummary(year);
  const scores = transparencyByYear[year];
  const coverage = getFinancialCoverageByProvince(year);

  return (
    <main>
      <section className="page-hero">
        <div className="shell">
          <p className="eyebrow">2020–2024 · Canada</p>
          <h1>Coverage</h1>
          <p>
            {fullHistories.length} municipalities have all seven core figures across five years. Hamilton has four years of financial records, through 2023.
          </p>
        </div>
      </section>

      <YearStrip year={year} path="/coverage" />

      <section className="section">
        <div className="shell">
          <div className="stat-grid">
            <div className="stat">
              <strong>{TARGET_MUNICIPALITIES}</strong>
              <span>municipal profiles</span>
            </div>
            <div className="stat">
              <strong>{summary.municipalitiesWithObservations}</strong>
              <span>municipalities with {year} financial observations</span>
            </div>
            <div className="stat">
              <strong>{summary.observationCount.toLocaleString("en-CA")}</strong>
              <span>source-backed {year} financial observations</span>
            </div>
            <div className="stat">
              <strong>{scores.length}</strong>
              <span>published {year} transparency scores</span>
            </div>
          </div>

          <div className="section-heading" style={{marginTop: 38}}>
            <div>
              <p className="eyebrow">Five-year financial history</p>
              <h2>Coverage by year</h2>
            </div>
            <p>The seven measures cover revenue, spending, capital assets, long-term debt, financial assets, liabilities and net financial assets. Other fields vary by municipality.</p>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Year</th><th>All seven figures</th><th>All seven accepted</th><th>Figures under review</th><th>Transparency scores</th></tr>
              </thead>
              <tbody>
                {availableFinancialYears.map(y => {
                  const complete = municipalitiesByYear[y].filter(r => numericCoverage(r.slug, y) === historyMetrics.length);
                  const pending = financialByYear[y].filter(r => historyMetrics.includes(r.metric) && r.status === "pending_review");
                  const reviewing = new Set(pending.map(r => r.municipalitySlug));
                  return (
                    <tr key={y}>
                      <th scope="row"><Link href={"/coverage?year=" + y}>{y}</Link></th>
                      <td>{complete.length}</td>
                      <td>{complete.filter(r => !reviewing.has(r.slug)).length}</td>
                      <td>{pending.length}</td>
                      <td><Link href={"/transparency?year=" + y}>{transparencyByYear[y].length}</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p>Ontario long-term debt and Charlottetown’s 2023 and 2024 revenue are under review. These values appear in the totals for availability. We withhold changes that depend on them.</p>
          <a className="button ink" href="/financial-history.csv" download>Download financial data · CSV</a>
          <div className="coverage-band">
            <div>
              <span className="chip good">{year} · All measures</span>
              <h2>How many figures can you compare?</h2>
              <p>
                Annual changes require accepted figures in consecutive years. Records include source fields that were left blank.
                {summary.sourceUnavailableCount > 0 && " The Ontario return used here lacks Hamilton’s 2024 figures."}
              </p>
            </div>
            <div className="coverage-band-stats">
              <div><strong>{summary.reportedCount.toLocaleString("en-CA")}</strong><span>reported / accepted mappings</span></div>
              <div><strong>{summary.pendingReviewCount.toLocaleString("en-CA")}</strong><span>explicit pending-review mappings</span></div>
              <div><strong>{summary.notReportedCount.toLocaleString("en-CA")}</strong><span>explicit not-reported observations</span></div>
              <div><strong>{scores.filter(row => row.components).length}</strong><span>full {year} transparency component breakdowns</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section white">
        <div className="shell">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{year} province and territory coverage</p>
              <h2>National source coverage</h2>
            </div>
            <p>
              Financial figures come from provincial returns, municipal financial statements and archived LGPI tables.
            </p>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Jurisdiction</th>
                  <th>LGPI municipalities</th>
                  <th>With observations</th>
                  <th>Source unavailable</th>
                  <th>Observations</th>
                </tr>
              </thead>
              <tbody>
                {coverage.map((row) => (
                  <tr key={row.province}>
                    <td><strong>{row.name}</strong></td>
                    <td>{row.municipalities}</td>
                    <td>{row.withObservations}</td>
                    <td>{row.sourceUnavailable || "—"}</td>
                    <td>{row.observations.toLocaleString("en-CA")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Deliberate boundaries</p>
              <h2>How to read the figures</h2>
            </div>
          </div>
          <div className="card-grid">
            <article className="card">
              <span className="chip pending">Withheld</span>
              <h2 style={{ marginTop: 14 }}>Per-household values</h2>
              <p>
                The historic LGPI used a dwelling denominator. Those calculated views stay off until
                the exact Statistics Canada denominator convention is reproduced for each year.
              </p>
            </article>
            <article className="card">
              <span className="chip pending">Withheld</span>
              <h2 style={{ marginTop: 14 }}>Provincial-average percentages</h2>
              <p>
                Provincial-average comparisons remain disabled until the historic denominator and
                aggregation rules are confirmed end-to-end.
              </p>
            </article>
            <article className="card">
              <span className="chip good">Preserved</span>
              <h2 style={{ marginTop: 14 }}>Transparency year</h2>
              <p>
                Frontier excluded Quebec in 2023 and 2024 and Hamilton in 2024. The original 2023 table includes Hamilton with zero points.
              </p>
            </article>
          </div>

          <div className="hero-actions" style={{ marginTop: 28 }}>
            <Link className="button ink" href="/cities">Browse all {TARGET_MUNICIPALITIES} profiles</Link>
            <Link className="button ink" href="/methodology">Review methodology</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
