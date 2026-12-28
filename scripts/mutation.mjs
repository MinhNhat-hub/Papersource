import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { output, readJson, saveWithoutLocalPath, subject } from './lib.mjs';

// The mutated regions match the two config files; they are split only to run in parallel.
const parts = {
  'validation-1': ['stryker.config.mjs', 'src/utils/validation.ts:50-53,src/utils/validation.ts:70-110'],
  'validation-2': ['stryker.config.mjs', 'src/utils/validation.ts:112-141,src/utils/validation.ts:143-169,src/utils/validation.ts:171-183'],
  'order-date': ['stryker.config.mjs', 'src/utils/order.ts:63-76,src/utils/date.ts:7-34,src/utils/date.ts:36-50'],
  'react-page': ['stryker-react.config.mjs', 'src/features/returns/ReturnRequestPage.tsx'],
};
const stryker = path.join(subject, 'node_modules/@stryker-mutator/core/bin/stryker.js');

// Runs one part and stores its report and log in the output folder.
function runPart([name, [base, mutate]]) {
  const config = `.stryker-tmp-${name}.config.mjs`;
  const report = path.join(output, 'mutation', `${name}.json`);
  mkdirSync(path.dirname(report), { recursive: true });
  writeFileSync(
    path.join(subject, config),
    `import base from './${base}';\nexport default { ...base, mutate: ${JSON.stringify(mutate.split(','))}, ` +
      `reporters: ['clear-text', 'json'], jsonReporter: { fileName: ${JSON.stringify(report)} }, tempDirName: '.stryker-tmp-${name}' };\n`
  );
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [stryker, 'run', config], { cwd: subject, env: { ...process.env, NO_COLOR: '1' } });
    let log = '';
    child.stdout.on('data', (d) => (log += d));
    child.stderr.on('data', (d) => (log += d));
    child.on('close', (code) => {
      const file = report.replace(/json$/, 'log');
      writeFileSync(file, log.replace(/\x1b\[[0-9;]*m/g, ''));
      saveWithoutLocalPath(file, file);
      if (code === 0) saveWithoutLocalPath(report, report);
      console.log(`${name}: ${code === 0 ? 'done' : 'failed, see ' + file}`);
      resolve(code);
    });
  });
}

const codes = await Promise.all(Object.entries(parts).map(runPart));
if (codes.every((c) => c === 0)) {
  const count = {};
  for (const name of Object.keys(parts))
    for (const v of Object.values(readJson(`output/mutation/${name}.json`).files))
      for (const m of v.mutants) count[m.status] = (count[m.status] || 0) + 1;
  console.log(count);
} else process.exitCode = 1;
