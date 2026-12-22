import Link from "next/link";
import { MunicipalitySearch } from "@/components/municipality-search";
import {
  financialSummary2024,
  TARGET_MUNICIPALITIES,
  transparencyByYear,
} from "@/lib/lgpi-data";

export default function Home() {
  const scores = transparencyByYear[2024];
  const top = Math.max(...scores.map(city => city.score));
  const leaders = scores.filter(city => city.score === top);

  return (
    <main>
      <section className="hero">
        <div className="shell">
          <p className="eyebrow">Local Government Performance Index · 2023–2024</p>
          <h1>How does your city report its finances?</h1>
          <p className="hero-deck">
            Explore 99 Canadian municipalities. Compare revenue, spending and debt across two years, and see how clearly each city reports its results.
          </p>
          <div style={{ marginTop: 30 }}>
            <MunicipalitySearch />
          </div>
          <div className="hero-actions">
            <Link className="button primary" href="/cities">Explore all 99 municipalities</Link>
            <Link className="button secondary" href="/transparency">View transparency scores</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="stat-grid">
            <div className="stat"><strong>{TARGET_MUNICIPALITIES}/99</strong><span>municipalities represented</span></div>
            <div className="stat"><strong>{financialSummary2024.municipalitiesWithObservations}</strong><span>with 2024 financial observations</span></div>
            <div className="stat"><strong>{scores.length}</strong><span>published 2024 transparency scores</span></div>
            <div className="stat"><strong>{financialSummary2024.observationCount.toLocaleString("en-CA")}</strong><span>2024 financial records</span></div>
          </div>
        </div>
      </section>

      <section className="section white">
        <div className="shell">
          <div className="section-heading">
            <div>
              <p className="eyebrow">2024 transparency leaders</p>
              <h2>{leaders.length} municipalities tied at {top} out of 33</h2>
            </div>
            <p>Frontier evaluates how clearly cities disclose their finances. A high score describes reporting quality alone.</p>
          </div>
          <div className="city-list">
            {leaders.map(record => (
              <Link className="city-link" key={record.slug} href={"/cities/" + record.slug + "?year=2024"}>
                <strong>{record.name}</strong><span>{record.province} →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="shell">
          <div className="card-grid">
            <article className="card">
              <p className="eyebrow">01</p>
              <h2>Transparency Index</h2>
              <p>Follow changes in disclosure scores and inspect the ten criteria behind each total.</p>
              <Link className="card-link" href="/transparency">Open index →</Link>
            </article>
            <article className="card">
              <p className="eyebrow">02</p>
              <h2>Compare municipalities</h2>
              <p>Compare two cities side by side or follow one city from 2023 to 2024.</p>
              <Link className="card-link" href="/compare">Compare →</Link>
            </article>
            <article className="card">
              <p className="eyebrow">03</p>
              <h2>Financial explorer</h2>
              <p>Choose a region, year and measure to compare figures from official financial statements.</p>
              <Link className="card-link" href="/metrics">Explore metrics →</Link>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
