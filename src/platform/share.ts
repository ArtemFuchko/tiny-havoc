import { crazy } from './crazy';
import { inTelegram, tellTelegram } from './telegram';

// Sending something to a friend: with the window of the phone, through Telegram, or into the clipboard. And what a friend has sent.
export type Sent = 'sent' | 'copied' | 'no' | 'failed'; // no: the player has changed his mind

/** A word that came with the link that has opened the game. It is taken out of the address, so a fresh page begins as usual. */
export function invitedWith(word: string): string | null {
  if (crazy) return crazy.game.inviteParams?.[word] ?? null;
  const found = new RegExp(`^#${word}=(.+)$`).exec(location.hash)?.[1] ?? null;
  if (found) history.replaceState(null, '', location.pathname + location.search);
  return found;
}
/** Opens another link of the kind while the game is open already. */
export const watchInvites = (word: string): void => addEventListener('hashchange', () => location.hash.startsWith(`#${word}=`) && location.reload());

export const inviteLink = (word: string, what: string): string => (crazy ? crazy.game.inviteLink({ [word]: what }) : `${location.origin}${location.pathname}#${word}=${what}`);

/** What a friend reads as the name of the player; only CrazyGames knows one. */
export async function accountName(): Promise<string> {
  try {
    return (await crazy?.user.getUser())?.username ?? '';
  } catch {
    return '';
  }
}
export const hasAccounts = crazy !== null;

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = Object.assign(document.createElement('textarea'), { value: text }); // the old way, for frames without a permission
    document.body.append(field);
    field.select();
    const done = document.execCommand('copy');
    field.remove();
    return done;
  }
}
const byFinger = matchMedia('(pointer: coarse)').matches;

/** Can a picture go straight to a friend? Otherwise it is saved. */
export const sharesFiles = byFinger && !!navigator.canShare?.({ files: [new File([], 'a.jpg', { type: 'image/jpeg' })] });
/** The window of the phone, or nothing when there is none. */
async function withWindow(what: ShareData): Promise<Sent | null> {
  if (!byFinger || !navigator.canShare?.(what)) return null;
  try {
    await navigator.share(what);
    return 'sent';
  } catch (reason) {
    return reason instanceof DOMException && reason.name === 'AbortError' ? 'no' : null;
  }
}

export async function sendLink(text: string, link: string): Promise<Sent> {
  if (inTelegram) {
    tellTelegram('web_app_open_tg_link', { path_full: `/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}` });
    return 'sent';
  }
  return (await withWindow({ text, url: link })) ?? ((await copy(`${text} ${link}`)) ? 'copied' : 'failed');
}

/** Through the window of the phone, otherwise as a file. */
export async function sendPicture(picture: Blob, name: string): Promise<Sent> {
  const shared = await withWindow({ files: [new File([picture], name, { type: picture.type })] });
  if (shared) return shared;
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(picture), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  return 'copied';
}
