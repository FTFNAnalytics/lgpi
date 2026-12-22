import { YearStrip } from "@/components/year-strip";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FinancialValue } from "@/components/financial-value";
import { FinancialChange } from "@/components/financial-change";
import { coreMetricKeys } from "@/lib/financial-comparison";
import {
  getScoreComparison,
  formatPoints,
  selectedYear, previousYear, availableFinancialYears, historyMetrics,
  formatThousands,
  getFinancialObservation,
  getComponentRows,
  getFinancialObservations,
  getFinancialSourceUnavailable,
  getMetricDefinition,
  getMunicipality,
  municipalities2023,
  sourceDiscrepancies,
} from "@/lib/lgpi-data";

export function generateStaticParams() {
  return municipalities2023.map((record) => ({ slug: record.slug }));
}

export default async function CityPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ year?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const year = selectedYear(query.year);
  const priorYear = previousYear(year);
  const record = getMunicipality(slug, year);
  const comparison = year >= 2023 ? getScoreComparison(slug) : null;
  if (!record) notFound();

  const components = getComponentRows(record);
  const financial = getFinancialObservations(slug, year);
  const financialSourceUnavailable = getFinancialSourceUnavailable(slug, year);
  const discrepancy = year === 2023 && sourceDiscrepancies.find((item) => item.municipality === record.name);
  const reportedCount = financial.filter((observation) => observation.status === "reported").length;
  const pendingCount = financial.filter((observation) => observation.status === "pending_review").length;
  const coreFinancial = coreMetricKeys
    .map((key) => financial.find((observation) => observation.metric === key))
    .filter((observation): observation is NonNullable<typeof observation> => Boolean(observation));
  const trendRows = coreMetricKeys.map((metric) => ({
    metric,
    definition: getMetricDefinition(metric),
    prior: priorYear ? getFinancialObservation(slug, priorYear, metric) : undefined,
    current: getFinancialObservation(slug, year, metric),
  }));

  return (
    <main>
      <section className="page-hero">
        <div className="shell city-head">
          <div>
            <p className="eyebrow">{record.provinceName} · financial year {year}</p>
            <h1 className="city-title">{record.name}</h1>
            <p>
              {comparison ? (
                <>The 2026 report shows {comparison.prior} points for 2023 and {getMunicipality(slug, 2024)?.score} for 2024
                  {" "}({formatPoints(comparison.change)} {Math.abs(comparison.change) === 1 ? "point" : "points"}).</>
              ) : financialSourceUnavailable ? "Financial figures are available for 2020 through 2023."
                : "Follow revenue, spending, assets and debt from 2020 through 2024."}
            </p>
          </div>
          <div className="big-score">
            {record.score === null ? "—" : record.score}
            <small>{record.score === null ? year + (record.sourceUrl ? " score withheld" : " transparency score not published") : year + " transparency score / 33"}</small>
          </div>
        </div>
      </section>

      <YearStrip path={"/cities/" + slug} year={year} />
      <section className="section tight">
        <div className="shell">
          <div className="section-heading compact-heading">
            <div>
              <p className="eyebrow">2020–2024 · Canadian dollars</p>
              <h2>Five-year financial history</h2>
            </div>
            <p>Select a year for details or an amount to open its source. An asterisk marks a figure under review. A dash means no value is available.</p>
          </div>
          <div className="table-wrap history-wrap" tabIndex={0} role="region" aria-label="Five-year financial history">
            <table className="history-table">
              <thead><tr><th scope="col">Measure</th>
                {availableFinancialYears.map(y => <th key={y} scope="col" className={y === year ? "selected" : ""}>
                  <Link href={"/cities/" + slug + "?year=" + y}>{y}</Link>
                </th>)}
              </tr></thead>
              <tbody>
                {historyMetrics.map((key, i) => (
                  <tr key={key}>
                    <th scope="row">{["Revenue", "Spending", "Capital assets", "Long-term debt", "Financial assets", "Liabilities", "Net financial assets"][i]}</th>
                    {availableFinancialYears.map(y => {
                      const item = getFinancialObservation(slug, y, key);
                      return <td key={y} data-year={y} className={y === year ? "selected" : ""}>
                        {item?.valueThousands == null ? "—" : (
                          <a href={item.sourceUrl} target="_blank" rel="noreferrer">
                            {formatThousands(item.valueThousands)}
                            {item.status === "pending_review" && <sup aria-label="under review">*</sup>}
                          </a>
                        )}
                      </td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {comparison?.differs && (
            <p className="notice">
              The original 2023 score was <strong>{comparison.original}/33</strong>. Frontier’s 2026 report uses
              {" "}<strong>{comparison.prior}/33</strong> as its 2023 baseline. The published change uses that later baseline.
              {" "}<Link href="/methodology">How comparisons work</Link>
            </p>
          )}
          {discrepancy && <div className="notice" style={{ marginBottom: 26 }}><strong>Source discrepancy under review:</strong> {discrepancy.issue}</div>}

          <div className="section-heading">
            <div>
              <p className="eyebrow">Published scoring evidence</p>
              <h2>{year} transparency components</h2>
            </div>
            <p>The ten criteria assess how clearly the municipality disclosed its finances.</p>
          </div>

          {!record.transparencyPublished ? (
            <div className="notice">
              {record.sourceUrl
                ? "The archived row has all zeroes or exceeds a scoring limit. Its score is withheld pending verification."
                : "No published score is available for this municipality in the selected year."}
            </div>
          ) : (
            <div className="component-grid">
              {components.map(row => (
                <div className="component" key={row.key}>
                  <span>{row.label}</span>
                  <strong>{row.value} / {row.max}</strong>
                </div>
              ))}
            </div>
          )}

          {record.sourceUrl && (
            <p style={{ marginTop: 16 }}>
              <a className="source-link" href={record.sourceUrl} target="_blank" rel="noreferrer">{record.sourceLabel} ↗</a>
            </p>
          )}
        </div>
      </section>

      {priorYear && <section className="section tight">
        <div className="shell">
          <div className="section-heading compact-heading">
            <div>
              <p className="eyebrow">Year over year</p>
              <h2>{priorYear} → {year} core financial change</h2>
            </div>
            <p>Amounts are in Canadian dollars, without inflation adjustment. Change uses accepted mappings from each year's source. Accounting policies may differ across years.</p>
          </div>
          <div className="yoy-grid">
            {trendRows.map((row) => {
              return (
                <article className="yoy-card" key={row.metric}>
                  <span className="eyebrow">{row.definition?.label ?? row.metric}</span>
                  <div className="yoy-values">
                    <div><small>{priorYear}</small><FinancialValue observation={row.prior} year={priorYear} sourceUnavailable={Boolean(getFinancialSourceUnavailable(slug, priorYear))} /></div>
                    <div><small>{year}</small><FinancialValue observation={row.current} year={year} sourceUnavailable={Boolean(financialSourceUnavailable)} /></div>
                  </div>
                  <FinancialChange prior={row.prior} current={row.current} />
                </article>
              );
            })}
          </div>
        </div>
      </section>}

      <section className="section white">
        <div className="shell">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Source details</p>
              <h2>{year} financial observations</h2>
            </div>
            <p>Figures are in Canadian dollars. Check the linked sources for definitions and any differences in reporting.</p>
          </div>
          <div className="stat-grid" style={{ marginBottom: 24 }}>
            <div className="stat">
              <strong>{financial.length || "—"}</strong>
              <span>source-mapped financial observations</span>
            </div>
            <div className="stat">
              <strong>{reportedCount || "—"}</strong>
              <span>reported / accepted mappings</span>
            </div>
            <div className="stat">
              <strong>{pendingCount || "0"}</strong>
              <span>explicit pending-review mappings</span>
            </div>
            <div className="stat">
              <strong>{financialSourceUnavailable ? "Unavailable" : financial.length ? "Resolved" : "Pending"}</strong>
              <span>{year} financial-source status</span>
            </div>
          </div>

          {financialSourceUnavailable && (
            <div className="notice" style={{ marginBottom: 20 }}>
              <strong>{year} financial source unavailable:</strong> {financialSourceUnavailable.reason}
              The earlier years remain available.
            </div>
          )}

          {coreFinancial.length > 0 && (
            <>
              <div className="section-heading compact-heading">
                <div>
                  <p className="eyebrow">Core financial snapshot</p>
                  <h2>At a glance</h2>
                </div>
                <p>Open the detailed observations below to check individual sources.</p>
              </div>
              <div className="metric-grid core-metric-grid">
                {coreFinancial.map((observation) => {
                  const metric = getMetricDefinition(observation.metric);
                  return (
                    <article className="metric-card core-metric-card" key={"core-" + observation.metric}>
                      <span className={"chip " + (observation.status === "reported" ? "good" : "pending")}>
                        {observation.status.replaceAll("_", " ")}
                      </span>
                      <h3>{metric?.label ?? observation.metric}</h3>
                      <span className="metric-value">{formatThousands(observation.valueThousands)}</span>
                      <p className="metric-meta">{observation.sourceReportedLabel ?? observation.sourceLocation}</p>
                    </article>
                  );
                })}
              </div>
            </>
          )}

          {financial.length ? (
            <>
              <div className="section-heading compact-heading detailed-heading">
                <div>
                  <p className="eyebrow">Field-level evidence</p>
                  <h2>Detailed observations</h2>
                </div>
                <p>Every displayed value retains its original source concept, mapping status and source link.</p>
              </div>
              <div className="metric-grid">
              {financial.map((observation) => {
                const metric = getMetricDefinition(observation.metric);
                return (
                  <article className="metric-card" key={observation.metric}>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <span className={"chip " + (observation.status === "reported" ? "good" : "pending")}>
                        {observation.status.replaceAll("_", " ")}
                      </span>
                      {observation.mappingMethod && (
                        <span className="chip pending">{observation.mappingMethod.replaceAll("_", " ")}</span>
                      )}
                    </div>
                    <h3>{metric?.label ?? observation.metric}</h3>
                    <span className="metric-value">{formatThousands(observation.valueThousands)}</span>
                    {observation.sourceReportedLabel && (
                      <p className="metric-meta"><strong>Source field:</strong> {observation.sourceReportedLabel}</p>
                    )}
                    <p className="metric-meta">{observation.sourceLocation}</p>
                    {observation.note && <p className="metric-meta">{observation.note}</p>}
                    <a className="source-link" href={observation.sourceUrl} target="_blank" rel="noreferrer">Open source ↗</a>
                  </article>
                );
              })}
              </div>
            </>
          ) : (
            <div className="empty-state">
              {financialSourceUnavailable
                ? `The official ${year} financial source is unavailable for this municipality. No zero values have been inferred.`
                : `Transparency evidence is loaded; ${year} financial field mapping is unavailable for this municipality. This is not a zero-value record.`}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
