"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  availableFinancialYears,
  FinancialYear,
  financialByYear,
  formatThousands,
  getMetricDefinition,
  metricCatalog,
  municipalities2023,
  provinceNames,
} from "@/lib/lgpi-data";

export function MetricExplorer() {
  const [year, setYear] = useState<FinancialYear>(2024);
  const [region, setRegion] = useState("ALL");
  const seededMetric = financialByYear[2024][0]?.metric ?? metricCatalog[0].key;
  const [metric, setMetric] = useState(seededMetric);

  const rows = useMemo(() => (
    financialByYear[year]
      .filter((observation) => observation.metric === metric)
      .map((observation) => ({
        observation,
        municipality: municipalities2023.find((record) => record.slug === observation.municipalitySlug),
      }))
      .filter(row => region === "ALL" || row.municipality?.province === region)
      .sort((a, b) => (b.observation.valueThousands ?? -Infinity) - (a.observation.valueThousands ?? -Infinity))
  ), [metric, year, region]);

  const definition = getMetricDefinition(metric);

  return (
    <>
      <div className="filters metric-filters">
        <label>
          <span className="eyebrow">Legacy LGPI metric</span>
          <select value={metric} onChange={(event) => setMetric(event.target.value)}>
            {metricCatalog.map((item) => (
              <option key={item.key} value={item.key}>{item.section} — {item.label}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="eyebrow">Region</span>
          <select value={region} onChange={event => setRegion(event.target.value)}>
            <option value="ALL">Canada</option>
            {Object.entries(provinceNames).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
          </select>
        </label>
        <label>
          <span className="eyebrow">Financial year</span>
          <select value={year} onChange={(event) => setYear(Number(event.target.value) as FinancialYear)}>
            {availableFinancialYears.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      </div>
      <div style={{ margin: "20px 0" }}>
        <h2 style={{ marginBottom: 4 }}>{definition?.label}</h2>
        <span className="chip good">{definition?.section}</span>
      </div>
      {rows.length ? (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Municipality</th><th>{year} reported value</th><th>Status</th><th>Source</th></tr></thead>
            <tbody>
              {rows.map(({ observation, municipality }) => (
                <tr key={observation.municipalitySlug}>
                  <td>
                    {municipality ? <Link href={"/cities/" + municipality.slug + "?year=" + year}><strong>{municipality.name}</strong></Link> : observation.municipalitySlug}
                  </td>
                  <td>{formatThousands(observation.valueThousands)}</td>
                  <td><span className={"chip " + (observation.status === "reported" ? "good" : "pending")}>{observation.status.replaceAll("_", " ")}</span></td>
                  <td><a className="source-link" href={observation.sourceUrl} target="_blank" rel="noreferrer">Official report ↗</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          No {year} records for this metric in the selected region.
        </div>
      )}
    </>
  );
}
