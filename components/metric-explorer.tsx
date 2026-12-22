"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FinancialChange } from "@/components/financial-change";
import { FinancialValue } from "@/components/financial-value";
import {
  availableFinancialYears,
  FinancialYear,
  financialByYear,
  getFinancialObservation,
  getMetricDefinition,
  metricCatalog,
  municipalities2023,
  provinceNames,
  previousYear,
} from "@/lib/lgpi-data";

export function MetricExplorer() {
  const [year, setYear] = useState<FinancialYear>(2024);
  const [region, setRegion] = useState("ALL");
  const [metric, setMetric] = useState("total_revenue");

  const priorYear = previousYear(year);
  const rows = useMemo(() => (
    financialByYear[year]
      .filter((observation) => observation.metric === metric)
      .map((observation) => ({
        observation,
        prior: priorYear ? getFinancialObservation(observation.municipalitySlug, priorYear, metric) : undefined,
        municipality: municipalities2023.find((record) => record.slug === observation.municipalitySlug),
      }))
      .filter(row => region === "ALL" || row.municipality?.province === region)
      .sort((a, b) => (b.observation.valueThousands ?? -Infinity) - (a.observation.valueThousands ?? -Infinity))
  ), [metric, year, priorYear, region]);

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
          <table className="metric-table">
            <thead>
              <tr><th>Municipality</th><th>{year} value</th>
                {priorYear && <><th>{priorYear} value</th><th>Annual change</th></>}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ observation, prior, municipality }) => (
                <tr key={observation.municipalitySlug}>
                  <td>
                    {municipality ? <Link href={"/cities/" + municipality.slug + "?year=" + year}><strong>{municipality.name}, {municipality.province}</strong></Link> : observation.municipalitySlug}
                  </td>
                  <td data-label={year}><FinancialValue observation={observation} year={year} /></td>
                  {priorYear && <>
                    <td data-label={priorYear}><FinancialValue observation={prior} year={priorYear} /></td>
                    <td data-label="Annual change"><FinancialChange prior={prior} current={observation} /></td>
                  </>}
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
