"use client";

import { useState } from "react";
import Link from "next/link";
import {
  type FinancialYear, provinceNames, transparencyByYear, getScoreComparison, formatPoints,
} from "@/lib/lgpi-data";

export function TransparencyTable({ year }: { year: FinancialYear }) {
  const [query, setQuery] = useState("");
  const [province, setProvince] = useState("ALL");
  const [order, setOrder] = useState("score");
  const scores = transparencyByYear[year];
  const provinceOptions = [...new Set(scores.map(record => record.province))].sort();
  const rows = scores
    .filter(row => province === "ALL" || row.province === province)
    .filter(row => row.name.toLowerCase().includes(query.trim().toLowerCase()))
    .map(row => ({ ...row, comparison: year === 2024 ? getScoreComparison(row.slug) : null }))
    .sort((a, b) => {
      const byName = a.name.localeCompare(b.name);
      if (order === "name") return byName;
      if (order === "change" && a.comparison && b.comparison) {
        return b.comparison.change - a.comparison.change || byName;
      }
      return b.score - a.score || byName;
    });

  return (
    <>
      <div className="filters index-filters">
        <input aria-label="Filter municipalities" value={query}
          onChange={event => setQuery(event.target.value)} placeholder="Find a municipality" />
        <select aria-label="Filter by province" value={province} onChange={event => setProvince(event.target.value)}>
          <option value="ALL">All provinces and territories</option>
          {provinceOptions.map(code => <option value={code} key={code}>{provinceNames[code]}</option>)}
        </select>
        <select aria-label="Sort municipalities" value={year !== 2024 && order === "change" ? "score" : order}
          onChange={event => setOrder(event.target.value)}>
          <option value="score">Highest score</option>
          {year === 2024 && <option value="change">Largest gain</option>}
          <option value="name">Municipality A–Z</option>
        </select>
      </div>
      <p className="metric-meta" role="status">{rows.length} of {scores.length} municipalities shown</p>
      <div className="table-wrap">
        <table className="index-table">
          <thead><tr>
            <th>Municipality</th>
            <th>{year} score</th>
            {year === 2024 && <><th>2023 baseline</th><th>Change</th></>}
          </tr></thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.slug}>
                <td>
                  <Link href={"/cities/" + row.slug + "?year=" + year}><strong>{row.name}</strong></Link>
                  <small>{row.provinceName}</small>
                </td>
                <td>
                  <span className="score">{row.score}</span> / 33
                  <div className="score-track" aria-hidden="true"><div style={{ width: (100 * row.score / 33) + "%" }} /></div>
                </td>
                {row.comparison && <>
                  <td>{row.comparison.prior}
                    {row.comparison.differs && <small><Link href={"/cities/" + row.slug + "?year=2023"}>Original score {row.comparison.original}</Link></small>}
                  </td>
                  <td><span className={"chip " + (row.comparison.change > 0 ? "good" : row.comparison.change < 0 ? "zero" : "")}>
                    {formatPoints(row.comparison.change)} {Math.abs(row.comparison.change) === 1 ? "pt" : "pts"}
                  </span></td>
                </>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
