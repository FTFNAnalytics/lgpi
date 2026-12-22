import { TransparencyTable } from "@/components/transparency-table";
import { archiveUrl } from "@/lib/history";
import { selectedYear } from "@/lib/lgpi-data";
import { YearStrip } from "@/components/year-strip";
import { REPORT_URL, REPORT_2024_URL, transparencyByYear, getScoreComparison } from "@/lib/lgpi-data";

export default async function TransparencyPage({ searchParams }: { searchParams: Promise<{ year?: string }> }) {
  const year = selectedYear((await searchParams).year);
  const scores = transparencyByYear[year];
  const changes = scores.map(row => getScoreComparison(row.slug)?.change);
  const average = scores.reduce((sum, row) => sum + row.score, 0) / scores.length;
  return (
    <main>
      <section className="page-hero">
        <div className="shell">
          <p className="eyebrow">Frontier Centre · {year < 2023 ? "LGPI archive" : (year + 2) + " edition"}</p>
          <h1>Transparency Index</h1>
          <p>How clearly did municipalities report their {year} finances? Ten criteria measure the quality and accessibility of financial reporting on a 33-point scale.</p>
        </div>
      </section>
      <YearStrip year={year} path="/transparency" />
      <section className="section tight">
        <div className="shell">
          <div className="stat-grid">
            <div className="stat"><strong>{scores.length}</strong><span>municipalities scored in {year}</span></div>
            <div className="stat"><strong>{average.toFixed(2)}</strong><span>average score out of 33</span></div>
            <div className="stat"><strong>{Math.max(...scores.map(row => row.score))}</strong><span>highest score out of 33</span></div>
            <div className="stat"><strong>{Math.min(...scores.map(row => row.score))}</strong><span>lowest score out of 33</span></div>
          </div>
          {year === 2024 && (
            <div className="index-note">
              <h2>{changes.filter(n => n && n > 0).length} improved, {changes.filter(n => n === 0).length} held steady, {changes.filter(n => n && n < 0).length} declined</h2>
              <p>Point changes use the 2023 column in Frontier’s 2026 report. Where that column differs from the original 2023 score, both figures appear below.</p>
            </div>
          )}
          <p>
            {year < 2023
              ? "The archive includes all-zero rows of uncertain status. Rankings omit those rows and any scores above the criterion limits."
              : "Only municipalities scored in the published report appear here. Financial profiles cover a wider group."}{" "}
            <a className="source-link" href={year < 2023 ? archiveUrl(year) : year === 2024 ? REPORT_2024_URL : REPORT_URL} target="_blank" rel="noreferrer">
              Open the {year < 2023 ? year + " archive" : (year + 2) + " report"} ↗
            </a>
          </p>
          <TransparencyTable year={year} />
        </div>
      </section>
    </main>
  );
}
