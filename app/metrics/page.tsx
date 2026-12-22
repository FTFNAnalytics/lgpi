import { MetricExplorer } from "@/components/metric-explorer";
import { metricCatalog } from "@/lib/lgpi-data";

export default function MetricsPage() {
  return (
    <main>
      <section className="page-hero">
        <div className="shell">
          <p className="eyebrow">Financial data · 2023–2024</p>
          <h1>Metric Explorer</h1>
          <p>Explore {metricCatalog.length} financial measures by region and year. Select 2024 to see both years and the change in Canadian dollars and percent. Expand the source details for each figure.</p>
        </div>
      </section>
      <section className="section">
        <div className="shell">
          <div className="notice" style={{ marginBottom: 24 }}>
            <strong>Comparison caution:</strong> Canadian municipalities do not all deliver the same bundle of services. This matters especially in two-tier systems. Raw expenditure differences should not be read as direct efficiency rankings.
          </div>
          <MetricExplorer />
        </div>
      </section>
    </main>
  );
}
