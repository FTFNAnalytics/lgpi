import { getFinancialChange } from "@/lib/financial-comparison";
import { type FinancialObservation, formatThousands } from "@/lib/lgpi-data";

export function FinancialChange({ prior, current }: {
  prior?: FinancialObservation;
  current?: FinancialObservation;
}) {
  const { changeThousands: change, percentChange: percent, explanation } = getFinancialChange(prior, current);
  return (
    <>
      <p className="yoy-change">
        {change === null
          ? explanation
          : `${change > 0 ? "+" : change < 0 ? "−" : ""}${formatThousands(Math.abs(change))}${percent === null ? "" : ` · ${percent > 0 ? "+" : ""}${percent.toFixed(1)}%`}`}
      </p>
      {change !== null && explanation && <p className="metric-meta">{explanation}</p>}
    </>
  );
}
