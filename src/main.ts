import './ui/css/fonts.css';
import './ui/css/base.css';
import './ui/css/race.css';
import './ui/css/menu.css';
import './ui/css/panels.css';
import './ui/css/career.css';
import './ui/css/town.css';
import './ui/css/world.css';
import { bindSounds, unlockAudio } from './audio/sounds';
import { bindInput } from './core/input';
import { drawLens } from './core/lens';
import { drawPane } from './core/pane';
import { startLoop } from './core/loop';
import { watchFrameRate } from './core/quality';
import { render, resize } from './core/renderer';
import { hold } from './core/queue';
import { state } from './core/state';
import { drawStreaks } from './core/streaks';
import { drawCharge } from './ui/charge';
import { isBeginner } from './career/gifts';
import { signIn } from './garage/nick';
import { stepAfter, trackAhead, type Step } from './career/onward';
import { career } from './career/store';
import { learnLanguage, t } from './i18n';
import { fetchAhead, isOpen } from './maps/circuit';
import { WINTER } from './maps/plans/winter';
import { updateWorld } from './maps/world';
import { buildMenu, closeMenu, fetchTrack, menuOpens, menuReady, nudgeMenu, openMenu, openPlace, pickNamed, selectedCar, selectedMap, selectedName, selectedSpec } from './scenes/menu';
import { bindTrack, drawTrack } from './scenes/trackButton';
import { bindWorld, chosenTrack, closeWorld, dealTrack, isWorldShown, openWorld, raceNow } from './scenes/world';
import { bindDuel, greetDuel } from './scenes/duelCard';
import { bindGains } from './scenes/gains';
import { bindGifts, openGifts } from './scenes/gift';
import { bindLeague } from './scenes/league';
import { bindNewDay, greet } from './scenes/newDay';
import { bindPause, isPaused } from './scenes/pause';
import { setDuel } from './modes/duel';
import { platform } from './platform';
import { watchNotch } from './platform/notch';
import './platform/statsWatch';
import { joinTelegram } from './platform/telegram';
import { clearRace, startRace, stopRace, updateRace } from './scenes/race';
import { bindPhoto } from './scenes/photo';
import { bindResults } from './scenes/results';
import { updateShowroom } from './scenes/showroom';
import { updateHall } from './hall/room';
import { updateParade } from './secret/parade';
import { updateSigns } from './scenes/signs';
import { carryOn } from './scenes/townFingers';
import { updateTown } from './town/town';
import { updateView } from './town/view';
import { el } from './ui/dom';
import { bindKeys } from './ui/keys';
import { needsRotation, watchOrientation } from './ui/orientation';
import { fitCard, fitWords } from './ui/fit';
import { bindHelp } from './ui/help';
import { bindLanguages } from './ui/languages';
import { bindSettings } from './ui/settings';
import { isWaiting, liftSplash, waitingFor } from './ui/splash';

const play = (car: number): void => {
  unlockAudio();
  closeMenu();
  hold(true);
  startRace(car);
  fetchAhead(trackAhead(selectedMap(), selectedName()));
};

// Canvas textures use the game font, so it has to be there first.
await learnLanguage();
await Promise.allSettled([document.fonts.load('800 40px Kanit', '?'), document.fonts.load('italic 800 40px Kanit', 'TINY'), document.fonts.load('italic 800 40px Rubik', t('PLAY'))]);
signIn();
watchOrientation();
bindInput();
bindSounds();
bindSettings();
bindLanguages();
fitWords();
fitCard();
bindHelp(selectedSpec);
joinTelegram();
watchNotch();
resize();
new ResizeObserver(resize).observe(el('#game')); // also when a browser bar slides in or out
const toWorld = (): void => {
  unlockAudio();
  openWorld(selectedName());
};
/** One tap and the race begins. */
const toRace = (): void => {
  unlockAudio();
  if (isBeginner()) dealTrack({ track: WINTER[0] ?? selectedMap(), mode: 'race' }); // the first race explains itself, there is nothing to choose yet
  raceNow(selectedName());
};
/** From the world into the race. The first drive on a track has to fetch its things. */
const race = async (): Promise<void> => {
  unlockAudio();
  hold(true); // the race comes first
  if (!(await waitingFor(() => fetchTrack(chosenTrack()), isOpen(chosenTrack())))) return toMenu(); // no network at all
  closeWorld();
  play(selectedCar());
};
bindWorld(() => void race(), () => {
  closeWorld();
  drawTrack(selectedName());
});
bindTrack(toWorld);
buildMenu(toRace);
const again = (): void => play(selectedCar());
const toMenu = (): void => {
  setDuel(null);
  stopRace();
  clearRace();
  hold(false);
  openMenu();
};
/** After a race the world with its new medals comes first, the town lies behind it. */
const toMap = (): void => {
  toMenu();
  if (career.races === 1) openPlace('home'); // the first present stands there
  else toWorld();
};
const toHall = (): void => {
  toMenu();
  openPlace('hall');
};
/** On to the next race, most often on another track. */
const onward = ({ track, mode }: Step): void => {
  state.mode = mode;
  if (track === selectedMap()) {
    openWorld(selectedName(), track); // the world remembers where the player is
    closeWorld();
    return again();
  }
  stopRace();
  clearRace();
  openWorld(selectedName(), track);
  void race();
};
const CALM = 3; // races without a break in the beginning
let resting = false;
/** Between two races there may be an ad. */
const rest = async (next: () => void): Promise<void> => {
  if (resting) return;
  resting = true;
  if (career.races > CALM) await platform.rest();
  resting = false;
  next();
};
const goOn = (step: Step): void => {
  setDuel(null);
  onward(step);
};
bindResults((step) => openGifts(() => void rest(() => goOn(isBeginner() ? { track: WINTER[0] ?? step.track, mode: 'race' } : step))), () => openGifts(() => void rest(again)), () => openGifts(() => {
  dealTrack(stepAfter(selectedMap(), selectedName())); // the map shows what comes next
  toMap();
}));
bindGains(() => openGifts(toHall));
bindPause(again, toMap);
bindGifts();
bindDuel();
bindPhoto(selectedName);
bindNewDay(toRace);
bindLeague(() => openGifts(openMenu));
bindKeys(nudgeMenu);
openMenu();
const dueled = greetDuel(menuReady, pickNamed, ({ track }) => onward({ track, mode: 'ghost' }));
if (!dueled) greet(selectedName());
liftSplash(menuOpens().then(platform.loaded));
startLoop((dt, real) => {
  if (needsRotation()) return;
  if (isPaused()) {
    render(); // the picture stays, also when the window changes its size
    drawLens();
    drawPane(0);
    drawCharge(0);
    return;
  }
  if (isWorldShown() || isWaiting()) return;
  watchFrameRate(real);
  updateWorld(dt);
  updateShowroom(dt);
  updateTown(dt);
  carryOn(dt);
  updateView(dt);
  updateHall(dt);
  updateParade(dt, el('#gift').classList.contains('hidden') && !el('#overlay').classList.contains('hidden'), openMenu);
  updateSigns();
  updateRace(dt, real);
  render();
  drawLens();
  drawPane(dt);
  drawStreaks(dt);
  drawCharge(dt);
});

// Read-only snapshot for the Playwright tests.
declare global {
  interface Window { __havoc: () => { running: boolean; progress: number; offset: number } }
}
window.__havoc = () => ({ running: state.running, progress: state.player?.progress ?? 0, offset: state.player?.offset ?? 0 });
