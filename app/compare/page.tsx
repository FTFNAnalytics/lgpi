import { CompareTool } from "@/components/compare-tool";

export default function ComparePage() {
  return (
    <main>
      <section className="page-hero">
        <div className="shell">
          <p className="eyebrow">Side-by-side · 2020–2024</p>
          <h1>Compare municipalities</h1>
          <p>Choose a municipality and year for each column. Select the same city twice to compare its disclosure scores and financial statements over time.</p>
        </div>
      </section>
      <section className="section">
        <div className="shell">
          <CompareTool />
        </div>
      </section>
    </main>
  );
}
