import { sound } from '../audio/sounds';
import { clamp } from '../core/math';
import { coins } from '../garage/profile';
import { t } from '../i18n';
import { brushes, isSoil, type Brush } from '../town/brushes';
import type { Point } from '../town/contour';
import { DRIVE, GARAGE, LARGEST, frontOf, rectOf, rightOf, solid } from '../town/places';
import { buyBrush, drawingOf, hasBrush, keepLinks, keepSoil, linksOf, setDrawing, soilOf } from '../town/drawings';
import { landOf, stageOf, thingsOf } from '../town/plots';
import { WATER, drawSoil, linksAlong, tidyLine } from '../town/soil';
import { showStroke } from '../town/stroke';
import { thingOf } from '../town/things';
import { visit } from '../town/town';
import type { TownId } from '../town/plans';
import { townNow } from '../town/which';
import type { Box } from '../town/zones';
import { el } from '../ui/dom';
import { named, option } from '../ui/option';
import { iconImage, iconUrl } from '../ui/skins/icons';
import { picture } from '../ui/thumbs';
import { offerFor, payButton } from './offer';

// Drawing on the ground of a plot: the brush in the hand, the line under the finger, the shelf and the card for it.
const LEASH = 0.35; // metres that the brush stays behind the finger, so the line is calm
const EDGE = 0.45; // metres that a drawing keeps from the fence
const BACK = 40; // drawings that can be taken back
const RUBBER = { id: 'rubber', paint: '#ff9ac0', wide: 2.4 } as const;

let brush: Brush | typeof RUBBER | null = null;
let broad = false;
let line: Point[] = [];
let car = '';
const before: { town: TownId; car: string; drawing: ReturnType<typeof drawingOf> }[] = [];

export const hasBrushInHand = (): boolean => !!brush;
export const dropBrush = (): void => {
  brush = null;
  forgetLine();
};
export function forgetLine(): void {
  line = [];
  showStroke(car, null);
  el('#overlay').classList.remove('stroking');
}
const isRubber = (one: Brush | typeof RUBBER): one is typeof RUBBER => one.id === 'rubber';
const mayDraw = (): boolean => !!brush && (isRubber(brush) || hasBrush(brush));
/** Metres to each side of the line. */
function half(): number {
  if (!brush) return 1;
  const wide = isRubber(brush) || isSoil(brush) ? brush.wide : 0.9;
  return ((isRubber(brush) || isSoil(brush)) && broad ? wide * 1.9 : wide) / 2;
}

const within = (x: number, z: number, [left, right, back, front]: Box, much = 0): boolean => x > left - much && x < right + much && z > back - much && z < front + much;
const HOUSE: Box = [GARAGE.x - 3.6, GARAGE.x + 3.7, GARAGE.z - 3.3, GARAGE.z + 3.3];
/** Where a surface can lie: inside of the fence, not under the garage; water also not on the way of the car and not under things. */
function freeFor(soil: number): (x: number, z: number) => boolean {
  const [land, built] = [landOf(car), stageOf(car) > 0];
  const much = soil === WATER ? 0.9 : EDGE;
  const yard: Box = [LARGEST.left + much, rightOf(land) - much, LARGEST.back + much, frontOf(land) - much];
  const dry = soil === WATER ? thingsOf(car).filter((placed) => solid(placed) && !thingOf(placed.id)?.rule.water).map(rectOf) : [];
  return (x, z) => within(x, z, yard) && !(built && within(x, z, HOUSE)) && !(soil === WATER && within(x, z, [DRIVE.left - 1, LARGEST.right, DRIVE.back, DRIVE.front], 0.4)) && !dry.some((box) => within(x, z, box, 0.35));
}
const inYard = ({ x, z }: Point): Point => ({ x: clamp(x, LARGEST.left + EDGE + 0.3, rightOf(landOf(car)) - EDGE - 0.3), z: clamp(z, LARGEST.back + EDGE + 0.3, frontOf(landOf(car)) - EDGE - 0.3) });

export function beginLine(forCar: string, at: Point): void {
  car = forCar;
  line = [inYard(at)];
}
export function goOn(at: Point): void {
  const tip = line[line.length - 1];
  if (!tip) return;
  const far = Math.hypot(at.x - tip.x, at.z - tip.z);
  if (far < LEASH + 0.12) return;
  const share = (far - LEASH) / far;
  line.push(inYard({ x: tip.x + (at.x - tip.x) * share, z: tip.z + (at.z - tip.z) * share }));
  showStroke(car, line, half(), brush?.paint);
  el('#overlay').classList.add('stroking'); // the whole picture is for the finger now
}
/** The finger is gone: the line becomes ground, a row, or takes something away. */
export function endLine(): void {
  const drawn = line;
  forgetLine();
  if (!drawn.length || !brush || !mayDraw()) return;
  const old = drawingOf(car);
  const free = isRubber(brush) ? (): boolean => true : freeFor(isSoil(brush) ? brush.soil : 0);
  if (isRubber(brush)) {
    const cells = drawSoil(soilOf(car), drawn, half(), 0, free);
    if (cells) keepSoil(car, cells);
    const links = linksOf(car);
    const left = links.filter(({ x, z }) => !drawn.some((p) => Math.hypot(p.x - x, p.z - z) < half() + 0.2));
    if (left.length < links.length) keepLinks(car, left);
  } else if (isSoil(brush)) {
    const cells = drawSoil(soilOf(car), tidyLine(drawn), half(), brush.soil, free);
    if (cells) keepSoil(car, cells);
  } else {
    const { kind, step } = brush;
    const fresh = linksAlong(tidyLine(drawn), kind, step).filter(({ x, z }) => free(x, z));
    // A new row takes the place of the one it is drawn over.
    keepLinks(car, [...linksOf(car).filter((one) => !fresh.some((f) => Math.hypot(f.x - one.x, f.z - one.z) < 0.6)), ...fresh]);
  }
  const now = drawingOf(car);
  if (now.soil === old.soil && now.rows === old.rows) return;
  before.push({ town: townNow(), car, drawing: old });
  if (before.length > BACK) before.shift();
  sound('put');
  visit(car, true);
}
const canUndo = (): boolean => {
  const last = before[before.length - 1];
  return last?.car === car && last.town === townNow();
};
function undo(): void {
  const last = canUndo() ? before.pop() : undefined;
  if (!last) return;
  setDrawing(car, last.drawing);
  sound('put');
  visit(car, true);
}

// ---------- the card and the shelf ----------
export function drawBrushCard(info: HTMLElement, forCar: string, redraw: () => void): void {
  car = forCar;
  if (!brush) return;
  const name = isRubber(brush) ? t('Rubber') : t(brush.name);
  const head = (text: string): string => `<h2 class="card-title">${name}</h2><p class="about">${text}</p>`;
  if (!isRubber(brush) && !hasBrush(brush)) {
    const wanted = brush;
    offerFor(info, head(t('Buy it once, then draw as much as you like in all yards of this town.')), brush.price, t('BUY'), () => {
      if (!buyBrush(wanted)) return;
      sound('buy');
      redraw();
    }, redraw);
    info.querySelector('.offer .plate')?.classList.add('main');
    return;
  }
  info.innerHTML = head(t(isRubber(brush) ? 'Rub out what you have drawn.' : isSoil(brush) ? 'Draw on the ground. Corners get round by themselves.' : 'Draw a line. It leaves a gap for the car and for every arch.'));
  const acts = Object.assign(document.createElement('div'), { className: 'hand-acts' });
  if (isRubber(brush) || isSoil(brush)) {
    const size = payButton(t(broad ? 'WIDE' : 'NARROW'), 'short', true, () => {
      broad = !broad;
      redraw();
    });
    size.dataset.act = 'size';
    acts.append(size);
  }
  const back = payButton(t('UNDO'), 'short', canUndo(), () => {
    undo();
    redraw();
  });
  back.dataset.act = 'undo';
  acts.append(back);
  info.append(acts);
}

export function brushCards(pick: () => void, redraw: () => void): HTMLElement[] {
  return [RUBBER, ...brushes()].map((one) => {
    const rubber = isRubber(one);
    const owned = rubber || hasBrush(one);
    const button = option(rubber ? t('Rubber') : t(one.name), brush?.id === one.id, one.paint, () => {
      const same = brush?.id === one.id;
      pick();
      brush = same ? null : one;
      redraw();
    }, `town-thing brush ${owned ? 'owned' : ''}`);
    button.dataset.brush = one.id;
    button.append(picture(iconUrl(`draw_${one.id}`)));
    button.append(Object.assign(named(''), { className: 'price', innerHTML: owned ? iconImage('brush') : String(rubber ? 0 : one.price) }));
    button.classList.toggle('affordable', !owned && !rubber && one.price <= coins());
    return button;
  });
}
