// The game as a Telegram Mini App. Telegram listens to simple messages, so its script is not needed.
// Protocol: https://docs.telegram-mini-apps.com/platform/methods
interface TelegramWindow extends Window {
  TelegramWebviewProxy?: { postEvent(name: string, data: string): void };
  Telegram?: { WebView: { receiveEvent(name: string, data: unknown): void } };
}
const host = window as TelegramWindow;
const inTelegram = host.TelegramWebviewProxy !== undefined || location.hash.includes('tgWebApp');

function tell(name: string, data: Record<string, unknown> = {}): void {
  if (host.TelegramWebviewProxy) host.TelegramWebviewProxy.postEvent(name, JSON.stringify(data));
  else window.parent.postMessage(JSON.stringify({ eventType: name, eventData: data }), 'https://web.telegram.org');
}

/** On the whole screen Telegram keeps its own buttons in the upper corners, the page moves out of their way. */
function hear(name: string, data: unknown): void {
  if (name !== 'content_safe_area_changed') return;
  const top = Number((data as { top?: unknown } | null)?.top) || 0;
  document.body.classList.toggle('host-buttons', top > 0);
}

/** Opens on the whole screen, and a swipe down steers instead of closing the game. */
export function joinTelegram(): void {
  if (!inTelegram) return;
  host.Telegram = { WebView: { receiveEvent: hear } };
  addEventListener('message', ({ source, data }) => {
    if (source !== window.parent || typeof data !== 'string') return;
    try {
      const { eventType, eventData } = JSON.parse(data) as { eventType: string; eventData: unknown };
      hear(eventType, eventData);
    } catch {
      // some other message, not for the game
    }
  });
  tell('web_app_ready');
  tell('web_app_expand');
  tell('web_app_setup_swipe_behavior', { allow_vertical_swipe: false });
  tell('web_app_set_header_color', { color: '#1d1c26' });
  tell('web_app_request_fullscreen');
  tell('web_app_request_content_safe_area');
}
