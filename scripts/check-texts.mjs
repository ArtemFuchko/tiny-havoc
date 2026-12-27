// Every language has every text, with the same places for values and one part for every plural form the language knows. Part of `npm run typecheck`.
import { readFileSync, readdirSync } from 'node:fs';

const folder = new URL('../src/i18n/', import.meta.url);
const books = readdirSync(folder).filter((name) => name.endsWith('.json')).map((name) => [name.slice(0, -5), JSON.parse(readFileSync(new URL(name, folder), 'utf8'))]);
const keys = Object.keys(books.find(([lang]) => lang === 'uk')[1]);
const places = (text) => [...new Set(text.match(/\{\w+\}|<\/?\w+>/g))].sort().join();
const wrong = [];
for (const [lang, book] of books) {
  const rules = new Intl.PluralRules(lang);
  const forms = new Set(Array.from({ length: 200 }, (_, n) => rules.select(n))).size;
  for (const key of keys) {
    const parts = String(book[key] ?? '').split('|');
    if (!parts.every((part) => part.trim())) wrong.push(`${lang}: no text for "${key}"`);
    else if (parts.some((part) => places(part) !== places(key.split('|')[0]))) wrong.push(`${lang}: other places for values in "${key}"`);
    else if (key.includes('|') && parts.length !== forms) wrong.push(`${lang}: ${parts.length} forms instead of ${forms} for "${key}"`);
  }
  for (const key of Object.keys(book)) if (!keys.includes(key)) wrong.push(`${lang}: "${key}" is not in uk.json`);
}
if (wrong.length) {
  console.error(`Translations broken (src/i18n):\n- ${wrong.join('\n- ')}`);
  process.exit(1);
}
