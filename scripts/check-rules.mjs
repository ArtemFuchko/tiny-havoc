// Enforces the "Hard rules" from AGENTS.md. Runs as part of `npm run typecheck`.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const MAX_LINES = 250;
const problems = [];
for (const entry of readdirSync('src', { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const file = join(entry.parentPath, entry.name);
  if (/\.[cm]?jsx?$/.test(file)) problems.push(`${file}: plain JavaScript is not allowed in src/, use TypeScript`);
  if (!/\.tsx?$/.test(file)) continue;
  const text = readFileSync(file, 'utf8');
  if (/@ts-(nocheck|ignore)/.test(text)) problems.push(`${file}: remove @ts-nocheck / @ts-ignore and fix the types`);
  if (/(:|\bas|<)\s*any\b/.test(text)) problems.push(`${file}: replace "any" with a real type`);
  if (/(from|import)\s*\(?\s*['"]https?:/.test(text)) problems.push(`${file}: import libraries from npm, not from a URL`);
  const lines = text.split('\n').length;
  if (lines > MAX_LINES) problems.push(`${file}: ${lines} lines, split it (max ${MAX_LINES})`);
}
if (problems.length) {
  console.error(`Project rules broken (see AGENTS.md):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
