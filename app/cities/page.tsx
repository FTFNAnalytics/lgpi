import { selectedYear } from "@/lib/lgpi-data";
import { YearStrip } from "@/components/year-strip";
import Link from "next/link";
import {
  getFinancialSummary,
  municipalitiesByYear,
  provinceNames,
  TARGET_MUNICIPALITIES,
} from "@/lib/lgpi-data";

export default async function CitiesPage({ searchParams }: { searchParams: Promise<{ year?: string }> }) {
  const year = selectedYear((await searchParams).year);
  const municipalities = municipalitiesByYear[year];
  const summary = getFinancialSummary(year);
  const provinces = [...new Set(municipalities.map((record) => record.province))].sort();

  return (
    <main>
      <section className="page-hero">
        <div className="shell">
          <p className="eyebrow">2020–2024 municipal profiles</p>
          <h1>Explore cities</h1>
          <p>Browse financial statements and transparency scores by province or territory. Choose a year to open each profile in that year.</p>
        </div>
      </section>
      <YearStrip year={year} path="/cities" />
      <section className="section">
        <div className="shell">
          <div className="stat-grid" style={{ marginBottom: 42 }}>
            <div className="stat"><strong>{TARGET_MUNICIPALITIES}</strong><span>municipalities represented</span></div>
            <div className="stat"><strong>{summary.municipalitiesWithObservations}</strong><span>with {year} financial observations</span></div>
            <div className="stat"><strong>{summary.observationCount.toLocaleString("en-CA")}</strong><span>{year} financial records</span></div>
            <div className="stat"><strong>{municipalities.filter(row => row.transparencyPublished).length}</strong><span>{year} transparency scores</span></div>
          </div>
          {provinces.map((province) => {
            const rows = municipalities
              .filter((record) => record.province === province)
              .sort((a, b) => a.name.localeCompare(b.name));
            return (
              <section key={province} style={{ marginBottom: 42 }}>
                <div className="section-heading">
                  <h2>{provinceNames[province]}</h2>
                  <p>{rows.length} LGPI municipalities</p>
                </div>
                <div className="city-list">
                  {rows.map((record) => (
                    <Link className="city-link" href={"/cities/" + record.slug + "?year=" + year} key={record.slug}>
                      <strong>{record.name}</strong>
                      <span>{year === 2024 && record.slug === "hamilton" ? "2020–2023 only" : record.score === null ? "Financial data" : `${record.score}/33`}</span>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
          <div className="notice">
            Financial coverage extends beyond the published rankings. <Link href="/coverage">View coverage by year and region →</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
