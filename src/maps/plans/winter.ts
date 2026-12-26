import type { TrackPlan } from '../plan';
import { Pen, type Drawing } from './pen';

const track = (name: string, drawing: Drawing, more: Partial<TrackPlan> = {}): TrackPlan =>
  ({ name, color: '#4a86d8', laps: 1, theme: 'winter', dirt: 'snow', half: 12.6, shortcuts: [], ...drawing, ...more });

/** The five tracks of the winter world: four sprints and a final over two laps. */
export const WINTER: readonly TrackPlan[] = [
  // Easy start: one loop, one wall, one present to jump from.
  track('First Snow', new Pen()
    .go(170).right(80, 95).go(40).loop(1).left(70, 90)
    .wall('right', (p) => p.go(60).left(100, 110).go(50))
    .go(60).left(60, 80, 5).jump(26).right(70, 85, -5).go(50)
    .right(75, 80).go(90).left(95, 85).go(40).left(95, 90)
    .wall('right', (p) => p.go(40).left(45, 120).go(60)).go(30).right(38, 110).go(400).left(65, 100).home(0.95), { par: 63 }),
  // Down the frozen river: long walls on both sides.
  track('Frozen River', new Pen()
    .go(150).left(60, 100, 6)
    .wall('left', (p) => p.go(40).right(110, 105).go(60))
    .right(55, 90).go(50, -6).loop(-1)
    .wall('left', (p) => p.go(20).right(100, 100).go(30))
    .left(60, 90).jump(28).wall('right', (p) => p.go(30).left(65, 105).go(40))
    .right(95, 85, 5).go(120, -5).right(80, 90).go(200).home(0.8), { par: 59 }),
  // Presents everywhere: three jumps in a row and a loop behind them.
  track('Gift Run', new Pen()
    .go(180).left(85, 85).jump(24).right(50, 100, 7).jump(28).left(95, 90, -7).jump(26)
    .loop(1).left(80, 80).go(60)
    .wall('right', (p) => p.go(30).left(80, 110).go(110))
    .right(85, 85).go(270).left(75, 90).go(150).left(60, 90).home(0.9), { par: 56.2 }),
  // Two loops, one after another.
  track('Double Loop', new Pen()
    .go(160).right(60, 110).loop(1).loop(-1).right(110, 95, 8).go(90)
    .wall('left', (p) => p.go(40).right(70, 120).go(40))
    .left(70, 85).jump(30).right(100, 90, -8).go(60)
    .wall('right', (p) => p.go(30).left(65, 115).go(60))
    .right(80, 85).go(160).go(50).right(60, 85).home(), { par: 60.7 }),
  // The final: two laps with everything.
  track('Blizzard Cup', new Pen()
    .go(150).left(75, 90, 5).jump(28).left(60, 95, -5)
    .wall('right', (p) => p.go(40).left(90, 105).go(40)).go(30)
    .loop(1).right(70, 85).left(100, 80).go(40)
    .wall('left', (p) => p.go(30).right(45, 120).go(60))
    .left(110, 80, 4).jump(26).go(30, -4).left(50, 95).home(), { laps: 2, finish: undefined, par: 108.5 }),
];
