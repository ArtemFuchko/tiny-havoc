import '@fontsource/kanit/latin-400.css';
import '@fontsource/kanit/latin-800.css';
import '@fontsource/kanit/latin-800-italic.css';
import './ui/css/base.css';
import './ui/css/race.css';
import './ui/css/menu.css';
import './ui/css/panels.css';
import './ui/css/builder.css';
import './ui/css/career.css';
import './ui/css/home.css';
import { bindSounds, unlockAudio } from './audio/sounds';
import { bindInput } from './core/input';
import { drawLens } from './core/lens';
import { startLoop } from './core/loop';
import { watchFrameRate } from './core/quality';
import { render, resize } from './core/renderer';
import { state } from './core/state';
import { drawStreaks } from './core/streaks';
import { updateHome } from './home/home';
import { mapReady, openMap } from './maps/circuit';
import { DESK } from './maps/plans/desk';
import { updateWorld } from './maps/world';
import { buildMenu, chooseMap, closeMenu, menuReady, openMenu, selectedCar } from './scenes/menu';
import { bindBuilder, drawWithKeys, isBuilding, nudge, openBuilder } from './scenes/builder';
import { builderPicture } from './scenes/builderView';
import { bindGifts, openGifts } from './scenes/gift';
import { bindLeague } from './scenes/league';
import { bindPause, isPaused } from './scenes/pause';
import type { TrackPlan } from './maps/plan';
import { loadAllCars } from './vehicles/library';
import { buildPickups } from './weapons/pickups';
import { joinTelegram } from './platform/telegram';
import { clearRace, startRace, stopRace, updateRace } from './scenes/race';
import { bindResults } from './scenes/results';
import { updateShowroom } from './scenes/showroom';
import { updateTour } from './scenes/tour';
import { el } from './ui/dom';
import { bindKeys } from './ui/keys';
import { needsRotation, watchOrientation } from './ui/orientation';
import { bindHelp } from './ui/help';
import { bindSettings } from './ui/settings';
import { liftSplash } from './ui/splash';

const play = (car: number): void => {
  unlockAudio();
  closeMenu();
  startRace(car);
};

// Canvas textures use the game font, so it has to be there first.
await Promise.allSettled([document.fonts.load('800 40px Kanit', '?'), document.fonts.load('italic 800 40px Kanit', 'TINY')]);
watchOrientation();
bindInput();
bindSounds();
bindSettings();
bindHelp();
joinTelegram();
resize();
new ResizeObserver(resize).observe(el('#game')); // also when a browser bar slides in or out
/** The player goes to the desk to build and comes back with a track to race on, or without one. */
const build = async (track: TrackPlan | null): Promise<void> => {
  unlockAudio();
  chooseMap(track ?? DESK);
  closeMenu();
  openMap(DESK);
  buildPickups();
  document.body.classList.add('fetching');
  await mapReady();
  document.body.classList.remove('fetching');
  openBuilder(track);
};
bindBuilder((track, race) => {
  chooseMap(track ?? DESK);
  openMenu();
  if (race) void menuReady().then(loadAllCars).then(() => play(selectedCar()));
});
buildMenu(play, (track) => void build(track));
const again = (): void => play(selectedCar());
const toMenu = (): void => {
  stopRace();
  clearRace();
  openMenu();
};
bindResults(() => openGifts(again), () => openGifts(toMenu));
bindPause(again, toMenu);
bindGifts();
bindLeague(() => openGifts(openMenu));
bindKeys(nudge);
openMenu();
liftSplash(menuReady());
startLoop((dt, real) => {
  if (needsRotation()) return;
  if (isBuilding()) {
    drawWithKeys(dt);
    if (builderPicture()) render();
    return;
  }
  if (isPaused()) {
    render(); // the picture stays, also when the window changes its size
    drawLens();
    return;
  }
  watchFrameRate(real);
  updateWorld(dt);
  updateShowroom(dt);
  updateHome(dt);
  updateTour(dt);
  updateRace(dt, real);
  render();
  drawLens();
  drawStreaks(dt);
});

// Read-only snapshot for the Playwright tests.
declare global {
  interface Window { __havoc: () => { running: boolean; progress: number; offset: number } }
}
window.__havoc = () => ({ running: state.running, progress: state.player?.progress ?? 0, offset: state.player?.offset ?? 0 });
