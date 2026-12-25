import { Vector3 } from 'three';
import { gaze } from '../core/camera';
import { clamp, damp } from '../core/math';
import { aimSun, camera, view } from '../core/renderer';
import { UP } from '../home/home';
import { REPAIRS, openRepairs, type Repair, type RepairId } from '../home/repairs';
import { el } from '../ui/dom';

// The camera in the player's garage: the whole room, or close to the corner that is being repaired. Prices hang over the broken things.
const EYE = new Vector3(16.2, 13.4, 17);
const MIDDLE = new Vector3(-1.4, 1.5, -1);
const CLOSE = 10.8; // metres from a corner, there the camera is past the car
const FAR = 16; // from the car itself and the floor
const [WIDE, NEAR] = [44, 40]; // degrees
let touring = false;
let corner: Repair | null = null;
let time = 0;
let fov = WIDE;
const [eye, at, goal, aim, point] = [new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Vector3()];
const marks = new Map<RepairId, HTMLButtonElement>();

export const isTouring = (): boolean => touring;

/** Looks at one corner, or at the whole room. */
export function lookAtCorner(id: RepairId | null): void {
  corner = REPAIRS.find((r) => r.id === id) ?? null;
}

/** Price tags over what can be repaired now. */
export function hangPrices(onPick: ((id: RepairId) => void) | null, chosen: RepairId | null = null): void {
  marks.clear();
  if (onPick) for (const { id, name, price } of openRepairs()) {
    if (id === chosen) continue;
    const mark = document.createElement('button');
    mark.className = 'mark';
    mark.tabIndex = -1;
    mark.setAttribute('aria-label', `${name}, ${price}`);
    mark.innerHTML = `<i class="coin"></i>${price}`;
    mark.onclick = () => onPick(id);
    marks.set(id, mark);
  }
  el('#marks').replaceChildren(...marks.values());
}

export function startTour(): void {
  if (!touring) {
    eye.copy(camera.position);
    if (Math.abs(eye.y - UP) > 60) eye.copy(EYE).setY(UP + EYE.y); // comes from a map
    at.set(0, UP + 0.7, 0);
    fov = camera.fov;
  }
  touring = true;
}
export function endTour(): void {
  touring = false;
  corner = null;
  hangPrices(null);
}

export function updateTour(dt: number): void {
  if (!touring) return;
  time += dt;
  const sway = Math.sin(time * 0.22) * 0.09;
  if (corner) {
    const [x, y, z] = corner.at;
    aim.set(x, y, z);
    goal.copy(EYE).sub(aim);
    goal.y *= 0.62;
    goal.setLength(Math.hypot(x, z) < 6 ? FAR : CLOSE).add(aim);
  } else {
    aim.copy(MIDDLE);
    goal.set(EYE.x * Math.cos(sway) - EYE.z * Math.sin(sway), EYE.y, EYE.x * Math.sin(sway) + EYE.z * Math.cos(sway));
  }
  goal.y += UP;
  aim.y += UP;
  const share = damp(3.2, dt);
  eye.lerp(goal, share);
  at.lerp(aim, share);
  fov += ((corner ? NEAR : WIDE) - fov) * share;
  gaze(eye, at, fov);
  aimSun(0, 0, UP);
  camera.updateMatrixWorld();
  const [first, last] = [el('.tabs').offsetWidth + 60, el('#info').offsetLeft - 46]; // the tags stay between the tabs and the card
  for (const [id, mark] of marks) {
    const [x, y, z] = REPAIRS.find((r) => r.id === id)?.at ?? [0, 0, 0];
    point.set(x, y + UP + 0.8, z).project(camera);
    mark.classList.toggle('hidden', !!corner);
    mark.style.transform = `translate(${clamp(((point.x + 1) / 2) * view.width, first, last)}px, ${((1 - point.y) / 2) * view.height}px) translate(-50%, -100%)`;
  }
}
