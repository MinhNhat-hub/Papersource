import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { output, saveWithoutLocalPath, subject } from './lib.mjs';

const measured = [
  'src/utils/validation.ts',
  'src/utils/order.ts',
  'src/utils/date.ts',
  'src/features/returns/ReturnRequestPage.tsx',
];
const dir = path.join(output, 'coverage');
const args = [
  'node_modules/vitest/vitest.mjs', 'run', '--coverage', '--coverage.provider=v8',
  ...measured.map((f) => `--coverage.include=${f}`),
  '--coverage.reporter=text', '--coverage.reporter=json-summary', `--coverage.reportsDirectory=${dir}`,
];
const run = spawnSync(process.execPath, args, {
  cwd: subject, encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' }, maxBuffer: 1e8,
});
mkdirSync(output, { recursive: true });
const log = path.join(output, 'vitest.log');
writeFileSync(log, run.stdout + run.stderr);
saveWithoutLocalPath(log, log);
console.log(run.stdout);
if (run.status === 0) saveWithoutLocalPath(path.join(dir, 'coverage-summary.json'), path.join(output, 'coverage-summary.json'));
process.exitCode = run.status ?? 1;
