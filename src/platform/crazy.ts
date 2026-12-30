// The game on CrazyGames. Their script is the only code that comes from another address, and only when the game runs on their pages;
// `?useLocalSdk=true` on this computer tries it out with their test pictures. Whoever needs anything from here waits until it is ready.
// https://docs.crazygames.com/sdk/intro/
const SCRIPT = 'https://sdk.crazygames.com/crazygames-sdk-v3.js';
const PATIENCE = 8000; // milliseconds, then the game goes on without it

interface AdEars { adStarted(): void; adFinished(): void; adError(error: { code?: string }): void }
export interface CrazySdk {
  environment: 'uninitialized' | 'local' | 'crazygames' | 'disabled';
  init(): Promise<void>;
  ad: { requestAd(kind: 'midgame' | 'rewarded', ears: AdEars): void; hasAdblock(): Promise<boolean> };
  game: {
    gameplayStart(): void; gameplayStop(): void; loadingStart(): void; loadingStop(): void; happytime(): void;
    inviteLink(about: Record<string, string>): string; inviteParams: Record<string, string> | null;
    settings: { muteAudio: boolean }; addSettingsChangeListener(ear: (settings: { muteAudio: boolean }) => void): void;
  };
  user: { isUserAccountAvailable: boolean; systemInfo: { locale: string }; getUser(): Promise<{ username: string } | null>; addAuthListener(ear: (user: unknown) => void): void };
  data: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
}
type Page = Window & { CrazyGames?: { SDK: CrazySdk } };

const trying = new URLSearchParams(location.search).has('useLocalSdk');
const theirs = /(^|\.)crazygames\.com$/.test(location.hostname) || trying;

function fetchScript(): Promise<void> {
  return new Promise((done, failed) => {
    const script = document.createElement('script');
    Object.assign(script, { src: SCRIPT, onload: () => done(), onerror: failed });
    document.head.append(script);
  });
}

async function join(): Promise<CrazySdk | null> {
  if (!theirs) return null;
  const late = new Promise<never>((_, failed) => setTimeout(failed, PATIENCE));
  try {
    await Promise.race([fetchScript(), late]);
    const sdk = (window as Page).CrazyGames?.SDK;
    if (!sdk) return null;
    await Promise.race([sdk.init(), late]);
    return sdk.environment === 'crazygames' || sdk.environment === 'local' ? sdk : null;
  } catch {
    return null; // no network or a blocker: the game works without them too
  }
}

export const crazy = await join();
