import ab from "../data/history/AB.json";
import bc from "../data/history/BC.json";
import on from "../data/history/ON.json";
import qc from "../data/history/QC.json";
import sources from "../data/history/sources.json";
import legacy from "../data/history/legacy.json";
import type { FinancialObservation, FinancialYear, ProvinceCode } from "./lgpi-data";

type Field = [string, string[], FinancialObservation["mappingMethod"], string, string, boolean];
type Block = {
  added: [string, string, ProvinceCode, string][];
  years: Record<FinancialYear, {
    fields: Field[];
    rows: Record<string, [string, string, (number | null)[]]>;
  }>;
};

const blocks = [ab, bc, on, qc] as unknown as Block[];
const urls: Record<string, string> = sources;
export const additions = blocks.flatMap(block => block.added);
export const archiveScores: Record<number, Record<string, number[]>> = legacy.scores;
export const archiveUrl = (year: number) => "https://lgpi.ca/transparency/" + year;

type LegacyRow = [string, FinancialYear, string, string, Record<string, number | null>, string[]];

export function expandYear(year: FinancialYear, existing: FinancialObservation[] = []) {
  const byKey = new Map(existing.map(row => [row.municipalitySlug + ":" + row.metric, row]));
  for (const block of blocks) {
    const { fields, rows } = block.years[year];
    for (const [municipalitySlug, [id, name, amounts]] of Object.entries(rows)) {
      fields.forEach(([metric, codes, method, source, location, review], i) => {
        const key = municipalitySlug + ":" + metric;
        const prior = byKey.get(key);
        const valueThousands = amounts[i];
        // Original observations take precedence. Fill missing S15 cells from S8 only.
        if (prior && (prior.valueThousands !== null || valueThousands === null)) return;
        byKey.set(key, {
          municipalitySlug, year, metric, valueThousands,
          status: valueThousands === null ? "not_reported" : review ? "pending_review" : "reported",
          sourceUrl: urls[source], sourceLabel: source.slice(0, 2) + " municipal return · " + year,
          sourceLocation: [name + " (" + id + ")", location, ...codes].join(" · "),
          sourceFieldCodes: codes, mappingMethod: method,
          note: municipalitySlug === "bradford-west-gwillimbury" && year === 2020 && metric === "financial_assets_total"
            ? "Schedule 70 includes negative other receivables of $50,984,521 on line 0490. The published asset total retains its sign."
            : review ? "The source category may cover a different set of items than the LGPI measure." : undefined,
        });
      });
    }
  }
  for (const [municipalitySlug, y, sourceUrl, sourceLabel, values, derived] of legacy.financial as unknown as LegacyRow[]) {
    if (y !== year) continue;
    for (const [metric, valueThousands] of Object.entries(values)) {
      const net = derived.includes(metric);
      const key = municipalitySlug + ":" + metric;
      if (byKey.has(key)) throw new Error("Duplicate annual observation " + key);
      byKey.set(key, {
        municipalitySlug, year, metric, valueThousands, sourceUrl, sourceLabel,
        sourceLocation: sourceLabel + " · " + year + " · " + metric.replaceAll("_", " "),
        status: valueThousands === null ? "not_reported" : "reported",
        mappingMethod: net ? "derived_residual" : "direct",
        note: net ? "Calculated from published financial assets less liabilities." : undefined,
      });
    }
  }
  return [...byKey.values()];
}
