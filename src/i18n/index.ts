import { telegramLanguage } from '../platform/telegram';
import type uk from './uk.json';

// The languages of the game. The English text itself is the key, so the code can be read; every other language is a file with a translation for each of them.
export type Text = keyof typeof uk;
type Book = Record<Text, string>;
const FILES = {
  uk: () => import('./uk.json'), es: () => import('./es.json'), pt: () => import('./pt.json'), fr: () => import('./fr.json'), de: () => import('./de.json'), it: () => import('./it.json'),
  pl: () => import('./pl.json'), tr: () => import('./tr.json'), nl: () => import('./nl.json'), id: () => import('./id.json'), ro: () => import('./ro.json'), cs: () => import('./cs.json'),
  hu: () => import('./hu.json'), sv: () => import('./sv.json'), vi: () => import('./vi.json'), ja: () => import('./ja.json'), ko: () => import('./ko.json'),
} satisfies Record<string, () => Promise<{ default: Book }>>; // a text without a translation does not compile
export type Lang = 'en' | keyof typeof FILES;
/** Every language in its own words. */
export const LANGS: Readonly<Record<Lang, string>> = {
  en: 'English', uk: 'Українська', es: 'Español', pt: 'Português', fr: 'Français', de: 'Deutsch', it: 'Italiano', pl: 'Polski', tr: 'Türkçe', nl: 'Nederlands', id: 'Indonesia', ro: 'Română', cs: 'Čeština', hu: 'Magyar', sv: 'Svenska', vi: 'Tiếng Việt', ja: '日本語', ko: '한국어',
};
const KEY = 'tiny-havoc-language';
const isLang = (code: string): code is Lang => code in LANGS;

let lang: Lang = 'en';
let book: Book | null = null;
export const language = (): Lang => lang;

/** The language the player has chosen, then the one of the place around the game, then those of the device. */
function wanted(): Lang {
  const query = new URLSearchParams(location.search).get('lang') ?? '';
  const saved = ((): string => {
    try {
      return localStorage.getItem(KEY) ?? '';
    } catch {
      return '';
    }
  })();
  return [query, saved, telegramLanguage(), ...navigator.languages].map((code) => code.toLowerCase().split(/[-_]/)[0] ?? '').find(isLang) ?? 'en';
}

let forms: string[] = [];
let rules = new Intl.PluralRules('en');
function countIn(code: Lang): void {
  rules = new Intl.PluralRules(code);
  const used = new Set(Array.from({ length: 200 }, (_, n) => rules.select(n)));
  forms = ['zero', 'one', 'two', 'few', 'many', 'other'].filter((form) => used.has(form as Intl.LDMLPluralRule));
}

/**
 * The text in the language of the player. `{name}` is filled in from `values`. A text about a number has one part for every form its language knows, with a stroke between them,
 * for example one, few and many in Ukrainian: `{n} ящик|{n} ящики|{n} ящиків`. The number is always `n`.
 */
export function t(text: Text, values: Readonly<Record<string, string | number>> = {}): string {
  const parts = (book?.[text] ?? text).split('|');
  const part = parts[Math.min(parts.length - 1, Math.max(0, forms.indexOf(rules.select(Number(values.n ?? 0)))))] as string;
  return part.replace(/\{(\w+)\}/g, (all, name: string) => String(values[name] ?? all));
}

/** Elements with `data-t` carry their English text in the page, it is exchanged in place; pictures and numbers beside it stay. */
export function translatePage(root: ParentNode = document): void {
  for (const element of root.querySelectorAll<HTMLElement>('[data-t]')) {
    const words = [...element.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
    if (words) words.textContent = (words.textContent ?? '').replace(/\S.*\S|\S/s, (text) => t(text as Text));
  }
}

/** Has to be done before anything is drawn. Without its file the game speaks English. */
export async function learnLanguage(): Promise<void> {
  const code = wanted();
  try {
    if (code !== 'en') book = (await FILES[code]()).default;
    lang = code;
  } catch {
    lang = 'en';
  }
  countIn(lang);
  document.documentElement.lang = lang;
  translatePage();
}

/** Everything is drawn again in the new language, that is easiest with a fresh page. */
export function chooseLanguage(code: Lang): void {
  const address = new URL(location.href);
  address.searchParams.delete('lang');
  try {
    localStorage.setItem(KEY, code);
  } catch {
    address.searchParams.set('lang', code); // nothing can be saved here, the address remembers it
  }
  if (address.href === location.href) location.reload();
  else location.replace(address);
}
countIn('en');
