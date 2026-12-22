import {
  availableFinancialYears, municipalitiesByYear, getFinancialObservations,
  getFinancialSourceUnavailable, historyMetrics,
} from "@/lib/lgpi-data";

export const dynamic = "force-static";

function quote(value: string | number | null | undefined) {
  return '"' + String(value ?? "").replaceAll('"', '""') + '"';
}

export function GET() {
  const rows = ["municipality,province,slug,year,metric,amount_cad,status,method,source_url,source_location,note"];
  for (const year of availableFinancialYears) {
    for (const { name, province, slug } of municipalitiesByYear[year]) {
      const id = [name, province, slug, year];
      const unavailable = getFinancialSourceUnavailable(slug, year);
      if (unavailable) {
        for (const key of historyMetrics) {
          rows.push([...id, key, null, "source_unavailable", "", "", "", unavailable.reason].map(quote).join(","));
        }
      }
      for (const item of getFinancialObservations(slug, year)) {
        const cad = item.valueThousands === null ? null : Math.round(item.valueThousands * 1000);
        rows.push([...id, item.metric, cad, item.status, item.mappingMethod, item.sourceUrl,
          item.sourceLocation, item.note].map(quote).join(","));
      }
    }
  }
  return new Response("\uFEFF" + rows.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="LGPI-2020-2024.csv"',
    },
  });
}
