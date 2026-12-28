import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { mutantsOf, readJson, root } from './lib.mjs';

const own = process.argv[2] !== 'published';
const base = 'experiments/';
const coverage = own ? 'output/coverage-summary.json' : base + '1-unit-tests-coverage/rerun-2026-12-28/coverage-summary.json';
const mutation = own ? 'output/mutation' : base + '2-mutation-testing/rerun-2026-12-28';

// Identifies a mutant by position and change, ignoring line-ending differences.
const key = (m) =>
  [m.file, m.location.start.line, m.location.start.column, m.location.end.line, m.location.end.column,
    m.mutatorName, (m.replacement || '').replaceAll('\r\n', '\n')].join('|');
const index = (files) => new Map(mutantsOf(files).map((m) => [key(m), m.status]));
const exists = (p) => existsSync(path.join(root, p));
let ok = true;

if (exists(coverage)) {
  const [a, b] = [base + '1-unit-tests-coverage/original-2026-11-21/coverage-summary.json', coverage].map((f) => readJson(f).total);
  for (const k of ['lines', 'branches', 'functions']) {
    const same = a[k].covered === b[k].covered && a[k].total === b[k].total;
    ok &&= same;
    console.log(`${same ? 'SAME' : 'DIFF'}  ${k}: paper ${a[k].covered}/${a[k].total}, rerun ${b[k].covered}/${b[k].total}`);
  }
} else console.log('No coverage rerun found. Run: npm run coverage');

if (exists(mutation)) {
  const dir = base + '2-mutation-testing/original-2026-11-21/';
  const a = index([dir + 'stryker-pure-functions.json', dir + 'stryker-react-component.json']);
  const b = index(readdirSync(path.join(root, mutation)).filter((f) => f.endsWith('.json')).map((f) => `${mutation}/${f}`));
  const same = [...a].filter(([k, s]) => b.get(k) === s).length;
  ok &&= same === a.size && a.size === b.size;
  console.log(`${same === a.size && a.size === b.size ? 'SAME' : 'DIFF'}  mutants with the same status: ${same}/${a.size} (rerun has ${b.size})`);
} else console.log('No mutation rerun found. Run: npm run mutation');
process.exitCode = ok ? 0 : 1;
