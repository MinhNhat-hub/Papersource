import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const subject = path.join(root, 'subject');
export const output = path.join(root, 'output');

// Reads a JSON file given its path relative to the repository root.
export const readJson = (file) => JSON.parse(readFileSync(path.join(root, file), 'utf8'));

// Lists every mutant of the given StrykerJS reports.
export function mutantsOf(files) {
  return files.flatMap((f) =>
    Object.entries(readJson(f).files).flatMap(([file, v]) => v.mutants.map((m) => ({ ...m, file })))
  );
}

// Copies a text report while replacing the local project path.
export function saveWithoutLocalPath(from, to) {
  const forms = (dir) => [dir, dir.replaceAll('\\', '/'), dir.replaceAll('\\', '\\\\')];
  let text = readFileSync(from, 'utf8');
  for (const v of forms(subject)) text = text.replaceAll(v, '.');
  for (const v of forms(root)) text = text.replaceAll(v, '..');
  mkdirSync(path.dirname(to), { recursive: true });
  writeFileSync(to, text);
}

// Formats a ratio as a percentage with two decimals.
export const percent = (part, total) => ((100 * part) / total).toFixed(2) + '%';
