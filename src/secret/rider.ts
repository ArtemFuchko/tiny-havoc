import type { Object3D } from 'three';
import type { WorldId } from '../career/worlds';
import { townNow } from '../town/which';
import { animalOf } from './builds';
import { rides } from './finds';
import { createFigure, fetchFigure, type Figure } from './figure';
import { RIDER, seatOf } from './seats';

// The caught animal on the roof of a car that stands: in the menu and on a statue.
/** Puts it there as soon as its files are here; `still` tells whether the car is still shown. */
export function giveRide(car: string, body: Object3D, still: () => boolean, onReady: (figure: Figure) => void): void {
  const animal = animalOf(townNow());
  void fetchFigure(animal).then((ready) => {
    if (!ready || !still()) return;
    const figure = createFigure(animal, RIDER);
    figure.act('sit');
    figure.root.position.set(...seatOf(car));
    body.add(figure.root);
    onReady(figure);
  });
}
/** In the menu sits the animal of the town the car is in, unless it has been sent away. */
export const sitsOn = (car: string, world: WorldId = townNow()): boolean => rides(car, world);
