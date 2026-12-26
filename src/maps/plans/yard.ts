import type { TrackPlan } from '../plan';
import { Pen, type Drawing } from './pen';

const track = (name: string, drawing: Drawing, more: Partial<TrackPlan> = {}): TrackPlan =>
  ({ name, color: '#d8542a', laps: 1, theme: 'yard', dirt: 'mud', half: 12.6, ...drawing, ...more });

/** The five tracks around the car repair shop: four sprints and a final over two laps. */
export const YARD: readonly TrackPlan[] = [
  // Out of the gate and past heaps of tyres: a jump from a truck and a long wall of tin.
  track('Tyre Alley', new Pen()
    .go(190).left(70, 100).go(70).jump(26).right(95, 90)
    .wall('left', (p) => p.go(40).right(60, 115).go(50))
    .go(40).loop(1).right(85, 90).go(110).left(60, 95)
    .wall('right', (p) => p.go(30).left(55, 120).go(40))
    .right(100, 90).go(220).home(0.9), { par: 61.5, ace: 59.2 }),
  // Two rings of old tyres on a hill of scrap.
  track('Scrap Loop', new Pen()
    .go(150).right(75, 95, 7).loop(-1).go(30).right(60, 100, -7).jump(28)
    .wall('left', (p) => p.go(30).right(85, 110).go(60))
    .left(95, 85).go(80).loop(1).right(90, 90).go(60).left(50, 100)
    .right(95, 90).go(40).home(0.8), { par: 64.7, ace: 62.5 }),
  // Hardly any level road: four walls in a row.
  track('Rusty Wall', new Pen()
    .go(160).left(50, 110).wall('right', (p) => p.go(40).left(80, 110).go(50))
    .right(60, 90).wall('left', (p) => p.go(30).right(70, 115).go(40))
    .left(75, 90, 6).jump(28).left(60, 95, -6)
    .wall('right', (p) => p.go(30).left(75, 110).go(70))
    .go(60).left(40, 110).go(290).right(45, 100).wall('right', (p) => p.go(30).left(50, 120).go(50)).home(0.9), { par: 49, ace: 46.6 }),
  // Three jumps over oil and a ring between them.
  track('Oil Pit', new Pen()
    .go(170).right(65, 100).jump(28).left(70, 90, 6).jump(26).right(50, 100, -6)
    .loop(-1).right(75, 85).go(50).jump(30).right(60, 95)
    .wall('left', (p) => p.go(40).right(45, 120).go(50))
    .left(60, 95).go(130).right(70, 95).home(0.95), { par: 57.1, ace: 55.2 }),
  // The final: two laps with everything.
  track('Wrench Cup', new Pen()
    .go(160).right(80, 90).loop(1).left(60, 90, 5).jump(26).right(95, 85, -5)
    .wall('left', (p) => p.go(30).right(65, 110).go(60))
    .left(55, 90).go(40).right(110, 85).go(60)
    .wall('right', (p) => p.go(30).left(40, 120).go(40)).right(70, 90).home(0.95), { laps: 2, finish: undefined, par: 103.9, ace: 99.2 }),
];
