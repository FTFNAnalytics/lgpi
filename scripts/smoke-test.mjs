import assert from 'node:assert/strict';

const base = process.env.LGPI_TEST_URL ?? 'http://127.0.0.1:3000';
const checks = [
  ['/', ['7 municipalities tied at 32 out of 33']],
  ['/transparency', ['79 municipalities scored in 2024', '20 improved, 48 held steady, 11 declined', 'Original score 25']],
  ['/transparency?year=2023', ['80 municipalities scored in 2023', 'Hamilton']],
  ['/cities?year=2023', ['?year=2023', '80']],
  ['/cities/regina?year=2024', ['original 2023 score was 25/33', '30/33']],
  ['/cities/hamilton?year=2023', ['2023 transparency score / 33']],
  ['/cities/halifax?year=2023', ['2023 transparency components', 'Timeliness of audit opinion']],
  ['/cities/airdrie?year=2020', ['Five-year financial history', '2020 financial observations']],
  ['/cities/surrey?year=2021', ['2020 → 2021 core financial change', '2021 source details']],
  ['/cities/mirabel?year=2022', ['2021 → 2022 core financial change', '2022 source details']],
  ['/cities/belleville?year=2024', ['Five-year financial history', '2024 source details']],
  ['/cities/fredericton?year=2020', ['$138,267,038']],
  ['/cities/hamilton?year=2023', ['2023 source details']],
  ['/transparency?year=2020', ['72 municipalities scored in 2020']],
  ['/transparency?year=2021', ['55 municipalities scored in 2021']],
  ['/transparency?year=2022', ['38 municipalities scored in 2022']],
  ['/coverage?year=2020', ['6,630', 'Coverage by year']],
  ['/coverage?year=2023', ['6,289', '2023 financial observations']],
  ['/coverage?year=2024', ['6,265', '2024 financial observations']],
  ['/cities/calgary?year=2023', ['financial year 2023', '2023 transparency score / 33', '2023 source details']],
  ['/cities/calgary?year=2024', ['financial year 2024', '2024 transparency score / 33', '2024 source details']],
  ['/cities/toronto?year=2024', ['Mapping under review', 'change withheld']],
  ['/cities/charlottetown?year=2024', ['Mapping under review', 'change withheld']],
  ['/cities/hamilton?year=2024', ['2024 transparency score not published', 'source unavailable', 'Both years need a reported value']],
  ['/cities/montreal?year=2024', ['2024 transparency score not published']],
  ['/compare', ['Financial year A', 'Financial year B', 'Transparency components', '2024 source details']],
  ['/metrics', ['?year=2024', '2023 source details', '2024 source details', 'Annual change', 'Region']],
  ['/methodology', ['2024']],
];
for (const [path, expected] of checks) {
  const response = await fetch(new URL(path, base));
  assert.equal(response.status, 200, path);
  // Ignore embedded hydration payloads so assertions cover visible server-rendered markup.
  const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const text = html.replace(/<!--.*?-->/g, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  for (const fragment of expected) assert.ok((fragment.startsWith('?') ? html : text).includes(fragment), `${path}: missing ${fragment}`);
  if (path.startsWith('/cities/calgary?') || path.startsWith('/coverage?') || path.startsWith('/transparency?')) {
    const year = new URL(path, base).searchParams.get('year');
    assert.match(html, new RegExp(`aria-current="page"[^>]*>${year}</a>`), `${path}: current year is not announced`);
  }
  console.log(`PASS ${path}`);
}

const download = await fetch(new URL('/financial-history.csv', base));
assert.equal(download.status, 200);
assert.match(download.headers.get('content-type'), /text\/csv/);
const csv = await download.text();
assert.ok(csv.includes('"fredericton","2020","total_expenditure","138267038","reported"'));
assert.ok(csv.includes('"hamilton","2024","total_revenue","","source_unavailable"'));
assert.ok(csv.includes('"toronto","2022","long_term_debt"'));
console.log('PASS financial history CSV');
