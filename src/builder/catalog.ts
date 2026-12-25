import type { PropName } from '../maps/kit';

/** `road`: low and wide, cars drive over it. `jump`: a thin thing, the road leaps over it. `wall`: tall, the road goes around it. */
export type ThingKind = 'road' | 'jump' | 'wall';
/** A thing from the shop. `wide` and `deep` are cells, `tall` is metres, `shift` puts the middle of the model onto the middle of its cells. */
export interface Thing { id: string; name: string; prop: PropName; size: number; wide: number; deep: number; tall: number; kind: ThingKind; shift?: readonly [x: number, z: number] }

export const CELL = 8; // metres

const thing = (id: string, name: string, prop: PropName, size: number, wide: number, deep: number, tall: number, kind: ThingKind, shift?: Thing['shift']): Thing => ({ id, name, prop, size, wide, deep, tall, kind, shift });

/** Things for the pupil's desk. Ids are saved in players' browsers, never rename them. */
export const DESK_THINGS: readonly Thing[] = [
  thing('book-blue', 'BLUE BOOK', 'book_blue', 14, 8, 6, 8.8, 'road'),
  thing('book-red', 'RED BOOK', 'book_red', 14, 8, 6, 8.8, 'road'),
  thing('book-green', 'GREEN BOOK', 'book_green', 14, 8, 6, 8.8, 'road'),
  thing('notebook', 'NOTEBOOK', 'notebook', 14, 8, 6, 4.4, 'road'),
  thing('pencil', 'PENCIL', 'pencil', 6.4, 5, 1, 3.3, 'jump'),
  thing('pencil-red', 'RED PENCIL', 'pencil_red', 6.4, 5, 1, 3.2, 'jump', [0.38, 0]),
  thing('ruler', 'RULER', 'ruler', 8, 10, 1, 0.9, 'jump'),
  thing('calculator', 'CALCULATOR', 'calculator', 14, 7, 5, 8.4, 'road'),
  thing('eraser', 'ERASER', 'eraser', 9, 3, 2, 7.8, 'road'),
  thing('textbook', 'TEXTBOOK', 'textbook', 11, 8, 9, 8.2, 'road', [-0.38, 0]),
  thing('tape', 'TAPE', 'tape', 10, 4, 4, 9, 'road'),
  thing('scissors', 'SCISSORS', 'scissors', 9, 7, 4, 4, 'road', [-0.28, 0]),
  thing('globe', 'GLOBE', 'globe', 14, 6, 7, 64, 'wall', [0, 0.15]),
  thing('clock', 'ALARM CLOCK', 'clock', 12, 2, 4, 45, 'wall'),
  thing('cup', 'PENCIL CUP', 'cup', 10, 4, 3, 55, 'wall', [0.23, 0.05]),
  thing('desklamp', 'DESK LAMP', 'desklamp', 12, 8, 5, 80, 'wall', [-0.7, 0]),
  thing('apple', 'APPLE', 'apple', 11, 4, 4, 29, 'wall', [0.06, 0]),
  thing('glue', 'GLUE', 'glue', 10, 3, 2, 30, 'wall', [-0.68, 0.25]),
  thing('ink', 'INK', 'ink', 10, 4, 3, 16, 'wall', [-0.7, -0.36]),
  thing('pencilcase', 'PENCIL CASE', 'pencilcase', 12, 7, 4, 18, 'wall'),
  thing('paperball', 'PAPER BALL', 'paperball', 8, 2, 2, 16, 'wall'),
];

const known = new Map(DESK_THINGS.map((t) => [t.id, t]));
export const thingById = (id: string): Thing | undefined => known.get(id);
