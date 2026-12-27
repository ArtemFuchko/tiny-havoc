import type { Object3D } from 'three';
import { rides } from './finds';
import { createFigure, fetchFigure, type Figure } from './figure';
import { RIDER, seatOf } from './seats';

// The caught penguin on the roof of a car that stands: in the menu and on a statue.
/** Puts him there as soon as his files are here; `still` tells whether the car is still shown. */
export function giveRide(car: string, body: Object3D, still: () => boolean, onReady: (figure: Figure) => void): void {
  void fetchFigure().then((ready) => {
    if (!ready || !still()) return;
    const figure = createFigure(RIDER);
    figure.act('sit');
    figure.root.position.set(...seatOf(car));
    body.add(figure.root);
    onReady(figure);
  });
}
/** In the menu he sits on the car wherever it has caught him, unless he has been sent away. */
export const sitsOn = (car: string): boolean => rides(car, 'winter');
