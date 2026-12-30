// Ukrainian names for the words the game sends. Unknown ones are shown as they are, so a new track needs nothing here.
const names = new Intl.DisplayNames(['uk'], { type: 'language' });
const WORDS: Record<string, string> = {
  race: 'Гонка', hunt: 'Полювання', ghost: 'Привид', knockout: 'Нокаут',
  phone: 'Телефон', tablet: 'Планшет', computer: 'Компʼютер', '?': 'Невідомо',
  crazygames: 'CrazyGames', github: 'Сайт (GitHub)', telegram: 'Telegram', local: 'Localhost (проби)',
  cars: 'Машинки', style: 'Стиль', town: 'Місто', home: 'Двір', hall: 'Зала', cup: 'Кубок',
  sticker: 'Наліпка', garage: 'Гараж і земля', thing: 'Річ на двір', roof: 'Зброя на дах', shop: 'Крамниця', brush: 'Пензель', coins: 'Зірки',
  winter: 'Зима', yard: 'Подвірʼя', jungle: 'Джунглі', gift: 'Подарунок', world: 'Світ',
  'duel sent': 'Кинули виклик другові', 'duel opened': 'Прийшли за посиланням', 'duel won': 'Побили друга', 'duel lost': 'Програли другові', 'photo taken': 'Сфотографували машинку', 'photo sent': 'Надіслали або зберегли фото',
};
export const say = (word: string): string => WORDS[word] ?? word;
export function sayLang(code: string): string {
  if (!/^[a-z]{2}$/.test(code)) return 'Невідомо';
  const name = names.of(code) ?? code;
  return name.charAt(0).toUpperCase() + name.slice(1);
}
/** 1 гра, 2 гри, 5 ігор */
export function many(n: number, one: string, few: string, lots: string): string {
  const [last, two] = [n % 10, n % 100];
  if (last === 1 && two !== 11) return one;
  return last >= 2 && last <= 4 && (two < 12 || two > 14) ? few : lots;
}
