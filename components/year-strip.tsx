import Link from "next/link";
import { availableFinancialYears, type FinancialYear } from "@/lib/lgpi-data";

export function YearStrip({ path, year }: { path: string; year: FinancialYear }) {
  return (
    <section className="year-nav-section">
      <div className="shell">
        <nav className="year-nav" aria-label="Financial year">
          <span className="year-nav-label">Financial year</span>
          {availableFinancialYears.map(item => (
            <Link key={item} href={path + "?year=" + item}
              className={"year-tab " + (year === item ? "active" : "")}
              aria-current={year === item ? "page" : undefined}>
              {item}
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
