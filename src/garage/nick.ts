import { language } from '../i18n';
import { signAs } from '../platform/stats';
import { hasAccounts } from '../platform/share';
import { madeName, nameNow, rememberName } from './profile';

// Everybody gets a funny name to begin with and may change it on the settings card. It stands in the link to a friend. No two words need to agree with each other, so it works in every language.
const LISTS = {
  uk: [
    ['Турбо', 'Мега', 'Супер', 'Кібер', 'Космо', 'Гіпер', 'Нітро', 'Мото', 'Рок', 'Лазер', 'Бум', 'Джет', 'Макс', 'Скай', 'Неон', 'Диско', 'Аеро', 'Фаєр', 'Айс', 'Грім'],
    ['Єнот', 'Кіт', 'Лис', 'Їжак', 'Тигр', 'Бобер', 'Краб', 'Кріль', 'Жук', 'Лев', 'Вовк', 'Слон', 'Дракон', 'Пінгвін', 'Борсук', 'Кролик', 'Жираф', 'Панда', 'Коала', 'Зубр', 'Тукан', 'Гепард', 'Равлик', 'Робот', 'Кенгуру', 'Мамонт', 'Бегемот', 'Лось', 'Лінивець', 'Динозавр'],
  ],
  en: [
    ['Turbo', 'Mega', 'Super', 'Cyber', 'Cosmo', 'Hyper', 'Nitro', 'Moto', 'Rock', 'Laser', 'Boom', 'Jet', 'Max', 'Sky', 'Neon', 'Disco', 'Aero', 'Fire', 'Ice', 'Storm'],
    ['Raccoon', 'Cat', 'Fox', 'Tiger', 'Beaver', 'Crab', 'Bunny', 'Bug', 'Lion', 'Wolf', 'Dragon', 'Penguin', 'Badger', 'Giraffe', 'Shark', 'Panda', 'Koala', 'Bison', 'Toucan', 'Cheetah', 'Snail', 'Robot', 'Mammoth', 'Hippo', 'Otter', 'Gecko', 'Sloth', 'Moose', 'Duck', 'Dino'],
  ],
} as const;
const LONGEST = 12; // as many letters as a player can type, see NAME in modes/duel

const oneOf = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)] as T;
/** With a number behind it, which nobody sees in the game: two players may get the same words. */
function invent(): string {
  const [firsts, seconds] = LISTS[language() === 'uk' ? 'uk' : 'en'];
  const first = oneOf<string>(firsts);
  return `${first}${oneOf(seconds.filter((second) => first.length + second.length <= LONGEST))} ${10 + Math.floor(Math.random() * 90)}`;
}

/** The name of the player: his own, or the one that the game has made. */
export const nickNow = (): string => nameNow() || (madeName(invent).split(' ')[0] ?? '');

/** The statistics tell players apart by the name that the game has made, and show the one that a player has chosen instead. Not on CrazyGames, there everybody has an account. */
export function signIn(): void {
  if (!hasAccounts) signAs(madeName(invent), nameNow());
}
/** A player has typed another name. Without one the made name comes back. */
export function rename(typed: string): void {
  if (typed === nickNow()) return;
  rememberName(typed);
  signIn();
}
