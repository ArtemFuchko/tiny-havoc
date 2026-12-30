import { Vector3 } from 'three';
import { sound } from '../audio/sounds';
import { camera, view } from '../core/renderer';
import { angleDelta } from '../core/math';
import { standings, state } from '../core/state';
import type { Racer } from '../core/types';
import { t } from '../i18n';
import { above } from '../maps/stunts';
import { duelNow } from '../modes/duel';
import { ghostCar } from '../modes/ghost';
import { threatTo } from '../weapons/threats';
import { el } from './dom';
import { carThumb } from './thumbs';

// Things that hang over the cars: place and armor of rivals, the red warning over the player.
const VISIBLE = 95; // metres
const tags = new Map<Racer, HTMLElement>();
const point = new Vector3();
let alarm = 0;
let lastTime = 0;

/** Screen position of a point above a car, or null when it is behind the camera. */
function onScreen(car: Racer, height: number): { x: number; y: number } | null {
  point.copy(above(car, height)).project(camera);
  if (point.z > 1 || Math.abs(point.x) > 1.1 || Math.abs(point.y) > 1.1) return null;
  return { x: ((point.x + 1) / 2) * view.width, y: ((1 - point.y) / 2) * view.height };
}

export const pips = (left: number, all: number): string => Array.from({ length: all }, (_, i) => `<i class="${i < left ? 'on' : ''}"></i>`).join('');

function tagOf(car: Racer): HTMLElement {
  const known = tags.get(car);
  if (known) return known;
  const tag = document.createElement('div');
  tag.className = 'tag';
  tag.append(document.createElement('b'), document.createElement('span'));
  el('#tags').append(tag);
  tags.set(car, tag);
  return tag;
}

function updateRivals(player: Racer): void {
  standings().forEach((car, i) => {
    if (car === player) return;
    const tag = tagOf(car);
    const distance = Math.hypot(car.x - player.x, car.z - player.z);
    const spot = distance < VISIBLE && !car.out ? onScreen(car, car.spec.height + 0.4) : null;
    tag.hidden = !spot;
    if (!spot) return;
    const scale = Math.max(0.55, 1.1 - distance / 110);
    tag.style.transform = `translate(${spot.x}px, ${spot.y}px) translate(-50%, -100%) scale(${scale})`;
    const face = `${i + 1}|${car.armor}|${car.shield > 0}`;
    if (tag.dataset.face === face) return;
    tag.dataset.face = face;
    (tag.firstElementChild as HTMLElement).textContent = String(i + 1);
    (tag.lastElementChild as HTMLElement).innerHTML = pips(car.armor, car.spec.armor);
    tag.classList.toggle('shielded', car.shield > 0);
  });
}

const BESIDE = 4; // metres: next to the player the car of a friend fades, and his name with it
/** The name of a friend over his car. */
function updateFriend(player: Racer): void {
  const [duel, friend] = [duelNow(), ghostCar()];
  if (!duel || !friend) return;
  const tag = tagOf(friend);
  const distance = Math.hypot(friend.x - player.x, friend.z - player.z);
  const spot = distance > BESIDE && distance < VISIBLE * 2 && !player.finished ? onScreen(friend, friend.spec.height + 0.5) : null;
  tag.hidden = !spot;
  if (!spot) return;
  tag.classList.add('friend');
  tag.style.transform = `translate(${spot.x}px, ${spot.y}px) translate(-50%, -100%)`;
  (tag.firstElementChild as HTMLElement).textContent = duel.name || t('A friend');
}

const NEAR = 15; // metres behind the player: from there the camera shows a car itself
const HEARD = 170; // and further back nobody counts
let follows = '';
/** Who comes from behind, how far away and on which side of the road: whoever leads is never alone. */
function updateBehind(player: Racer): void {
  const box = el('#behind');
  const all = state.countdown > 0 || state.mode === 'ghost' ? [] : state.racers.filter((car) => car !== player && !car.out && !car.finished && car.progress < player.progress - NEAR && car.progress > player.progress - HEARD);
  const nearest = all.sort((a, b) => b.progress - a.progress)[0];
  box.hidden = !nearest;
  if (!nearest) return;
  if (follows !== nearest.spec.name) {
    follows = nearest.spec.name;
    (box.querySelector('img') as HTMLImageElement).src = carThumb(follows);
  }
  const metres = `${Math.round((player.progress - nearest.progress) / 5) * 5} M`;
  const words = box.querySelector('b') as HTMLElement;
  if (words.textContent !== metres) words.textContent = metres;
  box.classList.toggle('hit', nearest.stun > 0);
  box.classList.toggle('close', player.progress - nearest.progress < 45);
  box.style.setProperty('--aside', String(Math.max(-1, Math.min(1, (nearest.offset - player.offset) / 16))));
}

/** The closer the danger, the faster it blinks and beeps. The arrow points to where it comes from. */
function updateWarning(player: Racer): void {
  const box = el('#warning');
  const threat = state.countdown > 0 ? null : threatTo(player);
  const spot = threat && onScreen(player, player.spec.height + 0.9);
  box.hidden = !spot;
  const now = performance.now() / 1000;
  const dt = Math.min(0.1, now - lastTime);
  lastTime = now;
  if (!threat || !spot) return;
  const pace = Math.min(12, Math.max(2.5, 160 / (threat.distance + 6)));
  alarm += dt * pace;
  if (alarm >= 1) {
    alarm %= 1;
    sound('alarm');
  }
  box.style.opacity = alarm < 0.6 ? '1' : '0.25';
  box.style.transform = `translate(${spot.x}px, ${spot.y}px) translate(-50%, -100%)`;
  const side = angleDelta(player.heading, Math.atan2(-(threat.z - player.z), threat.x - player.x));
  el('#warning-arrow').style.transform = `rotate(${-side}rad)`;
}

export function updateTags(player: Racer): void {
  updateRivals(player);
  updateFriend(player);
  updateBehind(player);
  updateWarning(player);
}

export function clearTags(): void {
  tags.forEach((tag) => tag.remove());
  tags.clear();
  el('#warning').hidden = el('#behind').hidden = true;
}
