const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  financialByYear, municipalities2023, metricCatalog, getFinancialSummary,
  getFinancialCoverageByProvince, getFinancialSourceUnavailable, getFinancialObservation,
  formatThousands,
} = require('../.test-build/lib/lgpi-data.js');
const { getFinancialChange } = require('../.test-build/lib/financial-comparison.js');

const fixture = (year, valueThousands, extra = {}) => ({
  municipalitySlug: 'example', metric: 'total_revenue', year, valueThousands,
  status: 'reported', sourceUrl: 'https://example.org/report', sourceLabel: 'Annual report',
  sourceLocation: 'Statement of operations', ...extra,
});

for (const [year, expected] of [[2020, 6630], [2021, 6670], [2022, 6670], [2023, 6289], [2024, 6265]]) {
  test(`${year}: complete recovered import, unique keys and usable provenance`, () => {
    const observations = financialByYear[year];
    const slugs = new Set(municipalities2023.map(row => row.slug));
    const metrics = new Set(metricCatalog.map(row => row.key));
    const keys = new Set();
    assert.equal(slugs.size, 201);
    assert.equal(metrics.size, 56);
    assert.equal(observations.length, expected);
    for (const row of observations) {
      const key = `${row.municipalitySlug}:${row.metric}`;
      assert.ok(!keys.has(key), `Duplicate ${year} ${key}`);
      keys.add(key);
      assert.ok(slugs.has(row.municipalitySlug), `Unknown municipality ${key}`);
      assert.ok(metrics.has(row.metric), `Unknown metric ${key}`);
      assert.equal(row.year, year);
      assert.ok(['reported', 'pending_review', 'not_reported', 'not_applicable', 'source_unavailable'].includes(row.status));
      assert.ok(/^https?:\/\//.test(row.sourceUrl), `Missing source ${key}`);
      assert.ok(row.sourceLabel && row.sourceLocation, `Missing provenance ${key}`);
      assert.ok(row.valueThousands === null || Number.isFinite(row.valueThousands), `Non-finite ${key}`);
      if (row.status === 'reported') assert.notEqual(row.valueThousands, null, `Reported null ${key}`);
      if (['not_reported', 'not_applicable', 'source_unavailable'].includes(row.status)) assert.equal(row.valueThousands, null, `Missing data converted to a value ${key}`);
    }
    const summary = getFinancialSummary(year);
    assert.equal(summary.municipalitiesWithObservations, year === 2024 ? 200 : 201);
    assert.equal(summary.sourceUnavailableCount, year === 2024 ? 1 : 0);
    assert.equal(summary.reportedCount + summary.pendingReviewCount + summary.notReportedCount, expected);
    assert.equal(Boolean(getFinancialSourceUnavailable('hamilton', year)), year === 2024);
    assert.equal(getFinancialCoverageByProvince(year).reduce((sum, row) => sum + row.observations, 0), expected);
    for (const city of municipalities2023) {
      const present = observations.some(row => row.municipalitySlug === city.slug);
      assert.notEqual(present, Boolean(getFinancialSourceUnavailable(city.slug, year)), `Unresolved/conflicting source status ${city.slug}`);
    }
  });
}

test('year-over-year math uses stored thousands consistently, with signed change', () => {
  assert.deepEqual(getFinancialChange(fixture(2023, 100), fixture(2024, 110)), {
    changeThousands: 10, percentChange: 10, explanation: null,
  });
  assert.equal(getFinancialChange(fixture(2023, 100), fixture(2024, 75)).percentChange, -25);
  assert.equal(getFinancialChange(fixture(2023, 100), fixture(2024, 100)).changeThousands, 0);
  assert.equal(formatThousands(10), '$10,000');
  assert.equal(formatThousands(null), '—');
  assert.equal(formatThousands(0), '$0');
});

test('zero and negative baselines preserve dollar change without misleading percentages', () => {
  for (const baseline of [0, -100]) {
    const result = getFinancialChange(fixture(2023, baseline), fixture(2024, 50));
    assert.equal(result.changeThousands, 50 - baseline);
    assert.equal(result.percentChange, null);
    assert.ok(result.explanation);
  }
});

test('unreviewed, missing and incompatible observations never produce a delta', () => {
  const accepted = fixture(2023, 100);
  for (const status of ['pending_review', 'not_reported', 'not_applicable', 'source_unavailable']) {
    assert.equal(getFinancialChange(accepted, fixture(2024, 110, { status })).changeThousands, null);
    assert.equal(getFinancialChange({ ...accepted, status }, fixture(2024, 110)).changeThousands, null);
  }
  for (const value of [null, NaN, Infinity]) {
    assert.equal(getFinancialChange(accepted, fixture(2024, value)).changeThousands, null);
  }
  assert.equal(getFinancialChange(undefined, fixture(2024, 110)).changeThousands, null);
  assert.equal(getFinancialChange(accepted, undefined).changeThousands, null);
  for (const extra of [{ municipalitySlug: 'different-city' }, { metric: 'capital_assets' }, { year: 2023 }]) {
    assert.equal(getFinancialChange(accepted, fixture(2024, 110, extra)).changeThousands, null);
  }
});

test('real imported review flags survive the 2024 integration', () => {
  for (const [slug, metric] of [['toronto', 'long_term_debt'], ['charlottetown', 'total_revenue']]) {
    const result = getFinancialChange(getFinancialObservation(slug, 2023, metric), getFinancialObservation(slug, 2024, metric));
    assert.equal(result.changeThousands, null);
    assert.match(result.explanation, /under review/);
  }
  for (const slug of ['calgary', 'edmonton', 'montreal']) {
    const prior = getFinancialObservation(slug, 2023, 'total_revenue');
    const current = getFinancialObservation(slug, 2024, 'total_revenue');
    assert.equal(getFinancialChange(prior, current).changeThousands, current.valueThousands - prior.valueThousands);
  }
});

test('2023 scores preserve the original reporting year and exclusions', () => {
  assert.ok(municipalities2023.every(row => row.year === 2023));
  const quebec = municipalities2023.filter(row => row.province === 'QC');
  assert.equal(quebec.length, 48);
  assert.ok(quebec.every(row => row.score === null && !row.transparencyPublished));
});

const {
  municipalitiesByYear, transparencyByYear, transparencyCriteria,
  getScoreComparison, getMunicipality, REPORT_2024_URL,
} = require('../.test-build/lib/lgpi-data.js');

test('all five years reconcile every displayed score to ten bounded components', () => {
  for (const year of [2020, 2021, 2022, 2023, 2024]) {
    const rows = municipalitiesByYear[year];
    assert.equal(new Set(rows.map(row => row.slug)).size, 201);
    assert.equal(transparencyByYear[year].length, [72, 55, 38, 80, 79][year - 2020]);
    for (const row of rows) {
      assert.equal(row.year, year);
      if (!row.transparencyPublished) {
        assert.equal(row.score, null);
        assert.equal(row.components, null);
        assert.equal(row.transparencyPublished, false);
        continue;
      }
      assert.equal(row.components.length, 10);
      row.components.forEach((n, i) => assert.ok(Number.isInteger(n) && n >= 0 && n <= transparencyCriteria[i].max));
      assert.equal(row.components.reduce((a, b) => a + b), row.score, row.slug);
      if (year === 2024) assert.ok(row.sourceUrl.startsWith(REPORT_2024_URL + '#page='));
    }
  }
  assert.equal(getMunicipality('hamilton', 2023).score, 0);
  assert.equal(getScoreComparison('hamilton'), null);
  assert.equal(getScoreComparison('montreal'), null);
});

test('2026 regional tables retain their own baselines, changes and national totals', () => {
  const rows = transparencyByYear[2024];
  const source = require('../data/2024/transparency.json');
  assert.equal(Object.keys(source).length, 79);
  const changes = rows.map(row => {
    const comparison = getScoreComparison(row.slug);
    assert.equal(row.score - comparison.prior, comparison.change, row.slug);
    return comparison;
  });
  assert.equal(rows.reduce((sum, row) => sum + row.score, 0), 2160);
  assert.deepEqual(rows.filter(r => r.score === 32).map(r => r.slug).sort(),
    ['burnaby', 'calgary', 'coquitlam', 'edmonton', 'markham', 'mississauga', 'vancouver']);
  assert.equal(changes.filter(c => c.differs).length, 20);
  assert.equal(changes.filter(c => c.change > 0).length, 20);
  assert.equal(changes.filter(c => c.change === 0).length, 48);
  assert.equal(changes.filter(c => c.change < 0).length, 11);
  assert.equal(changes.reduce((sum, c) => sum + c.change, 0), 20);
  assert.deepEqual(getScoreComparison('regina'), { original: 25, prior: 30, change: 0, differs: true });
  assert.equal(getScoreComparison('niagara-falls').change, -2);
});

test('200 municipalities have seven sourced amounts for each of five years', () => {
  const { fullHistories, availableFinancialYears, numericCoverage, historyMetrics, previousYear, selectedYear } = require('../.test-build/lib/lgpi-data.js');
  const { additions } = require('../.test-build/lib/history.js');
  assert.deepEqual(availableFinancialYears, [2020, 2021, 2022, 2023, 2024]);
  assert.equal(previousYear(2020), undefined);
  assert.equal(selectedYear('2021'), 2021);
  assert.equal(selectedYear('2019'), 2024);
  assert.equal(fullHistories.length, 200);
  assert.equal(historyMetrics.length, 7);
  assert.equal(new Set(additions.map(a => a[0])).size, 102);
  for (const [slug] of additions) assert.ok(fullHistories.some(r => r.slug === slug));
  for (const year of availableFinancialYears) {
    for (const { slug } of municipalitiesByYear[year]) {
      const missing = year === 2024 && slug === 'hamilton';
      assert.equal(numericCoverage(slug, year), missing ? 0 : 7, slug + year);
      if (missing) continue;
      const get = key => getFinancialObservation(slug, year, key).valueThousands;
      const gap = get('financial_assets_total') - get('financial_liabilities_total') - get('net_financial_assets');
      assert.ok(Math.abs(gap) <= 1.001, slug + year + ' balance discrepancy ' + gap);
      for (const metric of ['total_revenue', 'total_expenditure', 'capital_assets']) {
        assert.ok(get(metric) > 0, slug + year + metric);
      }
    }
  }
});

test('archive anomalies, published zeros and corrected municipal figures stay distinct', () => {
  const { archiveScores } = require('../.test-build/lib/history.js');
  for (const [year, rows] of Object.entries(archiveScores)) {
    assert.equal(Object.keys(rows).length, 96);
    for (const [slug, values] of Object.entries(rows)) {
      const total = values.reduce((sum, v) => sum + v, 0);
      const invalid = (slug === 'markham' && year === '2020') || (slug === 'charlottetown' && year === '2022');
      assert.equal(getMunicipality(slug, Number(year)).score, !total || invalid ? null : total);
    }
  }
  assert.equal(getMunicipality('hamilton', 2023).score, 0);
  assert.equal(getFinancialObservation('fredericton', 2020, 'total_expenditure').valueThousands, 138267.038);
  assert.equal(getFinancialObservation('whitehorse', 2021, 'total_revenue').valueThousands, 105779.646);
  assert.equal(getFinancialObservation('regina', 2023, 'capital_assets').valueThousands, 2710194);
  for (const year of [2020, 2021, 2022, 2023, 2024]) {
    assert.equal(getFinancialObservation('toronto', year, 'long_term_debt').status, 'pending_review');
  }
});
