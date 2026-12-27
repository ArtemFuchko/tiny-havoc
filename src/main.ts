import './ui/css/fonts.css';
import './ui/css/base.css';
import './ui/css/race.css';
import './ui/css/menu.css';
import './ui/css/panels.css';
import './ui/css/builder.css';
import './ui/css/career.css';
import './ui/css/town.css';
import './ui/css/world.css';
import { bindSounds, unlockAudio } from './audio/sounds';
import { bindInput } from './core/input';
import { drawLens } from './core/lens';
import { startLoop } from './core/loop';
import { watchFrameRate } from './core/quality';
import { render, resize } from './core/renderer';
import { state } from './core/state';
import { drawStreaks } from './core/streaks';
import { isBeginner } from './career/gifts';
import type { Step } from './career/onward';
import { career } from './career/store';
import { learnLanguage, t } from './i18n';
import { mapReady, openMap } from './maps/circuit';
import { DESK } from './maps/plans/desk';
import { WINTER } from './maps/plans/winter';
import { updateWorld } from './maps/world';
import { buildMenu, chooseMap, closeMenu, fetchTrack, menuReady, nudgeMenu, openMenu, openPlace, selectedCar, selectedMap, selectedName } from './scenes/menu';
import { bindWorld, chosenTrack, closeWorld, isWorldShown, openWorld } from './scenes/world';
import { bindBuilder, drawWithKeys, isBuilding, nudge, openBuilder } from './scenes/builder';
import { builderPicture } from './scenes/builderView';
import { bindGains } from './scenes/gains';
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
import { updateHall } from './hall/room';
import { updateParade } from './secret/parade';
import { updateSigns } from './scenes/signs';
import { carryOn } from './scenes/townFingers';
import { updateTown } from './town/town';
import { updateView } from './town/view';
import { el } from './ui/dom';
import { bindKeys } from './ui/keys';
import { needsRotation, watchOrientation } from './ui/orientation';
import { fitWords } from './ui/fit';
import { bindHelp } from './ui/help';
import { bindLanguages } from './ui/languages';
import { bindSettings } from './ui/settings';
import { liftSplash } from './ui/splash';

const play = (car: number): void => {
  unlockAudio();
  closeMenu();
  startRace(car);
};

// Canvas textures use the game font, so it has to be there first.
await learnLanguage();
await Promise.allSettled([document.fonts.load('800 40px Kanit', '?'), document.fonts.load('italic 800 40px Kanit', 'TINY'), document.fonts.load('italic 800 40px Rubik', t('PLAY'))]);
watchOrientation();
bindInput();
bindSounds();
bindSettings();
bindLanguages();
fitWords();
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
const toWorld = (): void => {
  unlockAudio();
  const beginner = isBeginner();
  openWorld(selectedName(), beginner ? WINTER[0] : selectedMap());
  if (beginner) el('#go').click(); // the first race explains itself, there is nothing to choose yet
};
/** From the world into the race. The first drive on a track has to fetch its things. */
const race = async (): Promise<void> => {
  unlockAudio();
  document.body.classList.add('fetching');
  await new Promise((painted) => requestAnimationFrame(() => setTimeout(painted)));
  await fetchTrack(chosenTrack());
  document.body.classList.remove('fetching');
  closeWorld();
  play(selectedCar());
};
bindWorld(() => void race(), closeWorld);
buildMenu(toWorld, () => play(selectedCar()), (track) => void build(track));
const again = (): void => play(selectedCar());
const toMenu = (): void => {
  stopRace();
  clearRace();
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
/** On to the next mode, or over the map of the world to the next track. */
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
bindResults((step) => openGifts(() => onward(step)), () => openGifts(again), () => openGifts(toMap));
bindGains(() => openGifts(toHall));
bindPause(again, toMap);
bindGifts();
bindLeague(() => openGifts(openMenu));
bindKeys((x, y) => nudge(x, y) || nudgeMenu(x, y));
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
  if (isWorldShown()) return;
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
  drawStreaks(dt);
});

// Read-only snapshot for the Playwright tests.
declare global {
  interface Window { __havoc: () => { running: boolean; progress: number; offset: number } }
}
window.__havoc = () => ({ running: state.running, progress: state.player?.progress ?? 0, offset: state.player?.offset ?? 0 });
