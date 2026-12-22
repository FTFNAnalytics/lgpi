"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
type SearchRecord = { slug: string; name: string; province: string; provinceName: string; score: number | null };

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function MunicipalitySearch({ records }: { records: SearchRecord[] }) {
  const [query, setQuery] = useState("");
  const matches = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return records.slice(0, 8);
    return records
      .filter((record) =>
        [record.name, record.provinceName, record.province].some((value) =>
          normalize(value).includes(q),
        ),
      )
      .slice(0, 8);
  }, [records, query]);

  return (
    <div>
      <label htmlFor="city-search" className="eyebrow" style={{ color: "#ead9b6" }}>
        Find a municipality
      </label>
      <input
        id="city-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Try Calgary, Toronto, Burnaby…"
        style={{ maxWidth: 620, marginTop: 8 }}
      />
      {query && (
        <div className="card" style={{ maxWidth: 620, padding: 0, marginTop: 8 }}>
          {matches.length ? matches.map((record) => (
            <Link
              key={record.slug}
              href={"/cities/" + record.slug + "?year=2024"}
              className="city-link"
              style={{ border: 0, borderBottom: "1px solid #e7e2d8" }}
            >
              <strong>{record.name}</strong>
              <span>{record.province} · {record.score === null ? "Transparency unscored" : `${record.score}/33`}</span>
            </Link>
          )) : (
            <div className="empty-state">No LGPI municipality matches that search.</div>
          )}
        </div>
      )}
    </div>
  );
}
