// The game as a Telegram Mini App. Telegram listens to simple messages, so its script is not needed.
// Protocol: https://docs.telegram-mini-apps.com/platform/methods
import { touchMode } from '../core/input';

interface Ear { receiveEvent(name: string, data: unknown): void }
interface TelegramWindow extends Window {
  TelegramWebviewProxy?: { postEvent(name: string, data: string): void };
  Telegram?: { WebView: Ear }; // Android and desktop talk to this one
  TelegramGameProxy?: Ear; // and iPhones to this one
}
const host = window as TelegramWindow;
export const inTelegram = host.TelegramWebviewProxy !== undefined || location.hash.includes('tgWebApp');

export function tellTelegram(name: string, data: Record<string, unknown> = {}): void {
  if (host.TelegramWebviewProxy) host.TelegramWebviewProxy.postEvent(name, JSON.stringify(data));
  else window.parent.postMessage(JSON.stringify({ eventType: name, eventData: data }), 'https://web.telegram.org');
}

/** On the whole screen Telegram keeps its own buttons in the upper corners, the page moves out of their way. On phones they are always there. */
const leaveCorners = (yes: boolean): boolean => document.body.classList.toggle('host-buttons', yes || touchMode);

function receiveEvent(name: string, data: unknown): void {
  if (name === 'content_safe_area_changed') leaveCorners(Number((data as { top?: unknown } | null)?.top) > 0);
}

/** The language the player reads Telegram in; it comes with the address. Nothing else is read there. */
export function telegramLanguage(): string {
  try {
    const data = new URLSearchParams(new URLSearchParams(location.hash.slice(1)).get('tgWebAppData') ?? '');
    return String((JSON.parse(data.get('user') ?? '{}') as { language_code?: unknown }).language_code ?? '');
  } catch {
    return '';
  }
}

/** Opens on the whole screen, and a swipe down steers instead of closing the game. */
export function joinTelegram(): void {
  if (!inTelegram) return;
  leaveCorners(false);
  host.Telegram = { WebView: { receiveEvent } };
  host.TelegramGameProxy = { receiveEvent };
  addEventListener('message', ({ source, data }) => {
    if (source !== window.parent || typeof data !== 'string') return;
    try {
      const { eventType, eventData } = JSON.parse(data) as { eventType: string; eventData: unknown };
      receiveEvent(eventType, eventData);
    } catch {
      // some other message, not for the game
    }
  });
  tellTelegram('web_app_ready');
  tellTelegram('web_app_expand');
  tellTelegram('web_app_setup_swipe_behavior', { allow_vertical_swipe: false });
  tellTelegram('web_app_set_header_color', { color: '#1d1c26' });
  tellTelegram('web_app_request_fullscreen');
  tellTelegram('web_app_request_content_safe_area');
}
