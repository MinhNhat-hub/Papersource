// Usage: node scripts/verify.mjs [numbers]   Example: node scripts/verify.mjs 1 7
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { mutantsOf, percent, readJson, root } from './lib.mjs';

const coverageFile = 'experiments/1-unit-tests-coverage/original-2026-11-21/coverage-summary.json';
const rerunLog = 'experiments/1-unit-tests-coverage/rerun-2026-12-28/vitest.log';
const mutationDir = 'experiments/2-mutation-testing/original-2026-11-21/';
const workbook = 'reference-cases/unit-test-cases.xlsx';
let problems = 0;

// Compares a value found in the source with the value printed in the paper.
function check(label, actual, expected) {
  const ok = String(actual) === String(expected);
  if (!ok) problems++;
  console.log(`  ${ok ? 'MATCH' : 'DIFF '}  ${label}: source ${actual} | paper ${expected}`);
}

const mutants = () => mutantsOf(['stryker-pure-functions.json', 'stryker-react-component.json'].map((f) => mutationDir + f));

// Reads the entries of a zip file, which is the container of an xlsx workbook.
function readZip(file) {
  const b = readFileSync(file);
  const out = {};
  let end = b.length - 22;
  while (b.readUInt32LE(end) !== 0x06054b50) end--;
  let p = b.readUInt32LE(end + 16);
  for (let i = b.readUInt16LE(end + 10); i > 0; i--) {
    const [method, size, n, x, c, at] = [
      b.readUInt16LE(p + 10), b.readUInt32LE(p + 20), b.readUInt16LE(p + 28),
      b.readUInt16LE(p + 30), b.readUInt16LE(p + 32), b.readUInt32LE(p + 42),
    ];
    const start = at + 30 + b.readUInt16LE(at + 26) + b.readUInt16LE(at + 28);
    const data = b.subarray(start, start + size);
    out[b.toString('utf8', p + 46, p + 46 + n)] = () => (method ? zlib.inflateRawSync(data) : data).toString('utf8');
    p += 46 + n + x + c;
  }
  return out;
}

// Checks that a web page contains the given phrases.
async function pageHas(url, phrases) {
  console.log('  ' + url);
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const text = (await res.text())
      .replace(/<annotation[\s\S]*?<\/annotation>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase();
    for (const s of phrases) {
      const ok = text.includes(s.toLowerCase());
      if (!ok) problems++;
      console.log(`  ${ok ? 'MATCH' : 'NOT FOUND'}  "${s}"`);
    }
  } catch (e) {
    problems++;
    console.log(`  NOT CHECKED (${e.message}). Open the link in a browser.`);
  }
}

const sources = [
  ['Mutation results (Table VIII)', mutationDir, () => {
    const all = mutants();
    const n = (status, file = '') => all.filter((m) => m.status === status && m.file.includes(file)).length;
    check('Mutants', all.length, 350);
    check('Killed', n('Killed'), 251);
    check('Survived', n('Survived'), 57);
    check('Not covered', n('NoCoverage'), 42);
    check('Mutation score', percent(n('Killed'), all.length), '71.71%');
    check('Score over executed mutants', percent(n('Killed'), n('Killed') + n('Survived')), '81.49%');
    for (const [f, e] of [['validation.ts', '84.87%'], ['date.ts', '80.85%'], ['order.ts', '56.25%'], ['ReturnRequestPage.tsx', '55.56%']])
      check(f, percent(n('Killed', f), all.filter((m) => m.file.includes(f)).length), e);
  }],
  ['Coverage (Table VIII)', coverageFile, () => {
    const t = readJson(coverageFile).total;
    check('Lines', `${t.lines.covered}/${t.lines.total} = ${t.lines.pct}%`, '440/489 = 89.97%');
    check('Branches', `${t.branches.covered}/${t.branches.total} = ${t.branches.pct}%`, '107/133 = 80.45%');
    check('Functions', `${t.functions.covered}/${t.functions.total}`, '24/28');
  }],
  ['42 baseline tests in 8 files', 'subject/tests/unit', () => {
    const dir = path.join(root, 'subject/tests/unit');
    const files = readdirSync(dir).filter((f) => f.includes('.test.'));
    const count = files.map((f) => (readFileSync(path.join(dir, f), 'utf8').match(/^\s*(it|test)\(/gm) || []).length);
    check('Files', files.length, 8);
    check('Tests', count.reduce((a, b) => a + b, 0), 42);
  }],
  ['Surviving and uncovered mutants (Section V-B)', mutationDir, () => {
    const v = mutants().filter((m) => m.file.endsWith('validation.ts'));
    const found = (line, type, status) =>
      v.some((m) => m.location.start.line === line && m.mutatorName === type && m.status === status) ? status : 'missing';
    for (const l of [151, 163, 179]) check(`Line ${l}, > changed to >=`, found(l, 'EqualityOperator', 'Survived'), 'Survived');
    check('Line 74, trim() removed', found(74, 'MethodExpression', 'Survived'), 'Survived');
    check('Line 155', found(155, 'BlockStatement', 'NoCoverage'), 'NoCoverage');
    check('Line 156', found(156, 'StringLiteral', 'NoCoverage'), 'NoCoverage');
  }],
  ['42 of 42 tests passing', rerunLog, () => {
    const log = readFileSync(path.join(root, rerunLog), 'utf8').replace(/\x1b\[[0-9;]*m/g, '');
    check('Passed in the rerun', (log.match(/Tests\s+(\d+ passed \(\d+\))/) || [])[1], '42 passed (42)');
    console.log('  NOTE   The 16.05 s of 21 November is only recorded in experiments/baseline-mutation-report.md.');
  }],
  ['62 reference cases (Table IV)', workbook, () => {
    const zip = readZip(path.join(root, workbook));
    const shared = [...zip['xl/sharedStrings.xml']().matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => m[1].replace(/<[^>]+>/g, ''));
    const targets = Object.fromEntries([...zip['xl/_rels/workbook.xml.rels']().matchAll(/<Relationship [^>]*>/g)]
      .map(([r]) => [r.match(/ Id="([^"]+)"/)[1], r.match(/Target="([^"]+)"/)[1]]));
    const sheets = [...zip['xl/workbook.xml']().matchAll(/<sheet [^>]*>/g)]
      .map(([s]) => [s.match(/ name="([^"]+)"/)[1], targets[s.match(/r:id="([^"]+)"/)[1]]]);
    const units = { PhoneFormat: 7, Quantity: 8, RequiredText: 3, OrderLines: 4, MaxLength: 8, EmailFormat: 5, PasswordLength: 5, RequiredReason: 3, HistoryOrder: 2, DateTimeFormat: 3, ReturnReason: 7, ReturnEligibility: 7 };
    let total = 0;
    for (const [unit, expected] of Object.entries(units)) {
      const sheet = sheets.find(([name]) => name.includes(unit));
      const xml = sheet ? zip['xl/' + sheet[1].replace(/^\/?(xl\/)?/, '')]() : '';
      const cells = [...xml.matchAll(/<c [^>]*t="s"[^>]*><v>(\d+)<\/v>/g)].map((m) => shared[m[1]]);
      const n = new Set(cells.filter((c) => /^UTCID\d+$/.test(c))).size;
      total += n;
      check(unit, n, expected);
    }
    check('Total', total, 62);
  }],
  ['[1] 102 studies', 'arXiv', () => pageHas('https://arxiv.org/abs/2307.07221', ['102 relevant studies', 'test case preparation and program repair'])],
  ['[2] 73% of recommendations accepted', 'arXiv', () => pageHas('https://arxiv.org/abs/2402.09171', ['73% of its recommendations'])],
  ['[11] Mutants and real faults', 'author page', () => pageHas('https://homes.cs.washington.edu/~mernst/pubs/mutation-effectiveness-fse2014-abstract.html', ['statistically significant correlation', 'independently of code coverage'])],
  ['[13] Median and average mutation score', 'arXiv', () => pageHas('https://arxiv.org/html/2501.10200v1', ['EvoSuite achieves the best average score', 'was the best in terms of median score'])],
  ['[15] Scenarios helpful 95% of the time', 'arXiv', () => pageHas('https://arxiv.org/abs/2504.07244', ['helpful 95% of the time'])],
  ['[16] 73.8% of comments resolved', 'arXiv', () => pageHas('https://arxiv.org/abs/2412.18531', ['73.8% of automated comments were resolved', 'closure duration increased'])],
];

const picked = process.argv.slice(2).map(Number);
for (const [i, [title, from, run]] of sources.entries()) {
  if (picked.length && !picked.includes(i + 1)) continue;
  console.log(`\n${i + 1}. ${title}\n  Source: ${from}`);
  await run();
}
console.log(`\n${problems ? problems + ' item(s) differ or could not be checked.' : 'Every checked item matches the paper.'}`);
process.exitCode = problems ? 1 : 0;
