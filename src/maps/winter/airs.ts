import type { Mood } from '../../core/renderer';
import type { Heaven } from '../open/heaven';
import type { Flakes } from '../street/weather';
import type { TrackPlan } from '../plan';

// Every track of the winter world has an hour and a weather of its own, so one knows at a glance where one is.
export interface Air { mood: Mood; heaven: Heaven; flakes?: Partial<Flakes>; aurora?: readonly string[]; morning?: Pick<Air, 'mood' | 'heaven'> } // `morning` comes after an avalanche
type AirName = 'night' | NonNullable<TrackPlan['air']>;

export const AIRS: Record<AirName, Air> = {
  night: {
    mood: { haze: '#4a72d2', near: 190, far: 820, sky: '#a9c1ff', ground: '#5468c0', ambient: 1.8, sun: '#e6eaff', power: 2 },
    heaven: {
      colors: [[0, '#0a1450'], [0.45, '#17308f'], [0.75, '#2f5cc8'], [0.93, '#7ea6ee'], [1, '#a9c6f6']],
      stars: 420, moon: { turn: 0.62, height: 0.3, color: '#f3f7ff' },
      ranges: [{ peak: '#b9cffa', foot: '#6f95e0', high: 190, far: 760, rough: 1 }, { peak: '#8fb0f0', foot: '#5f88dc', high: 96, far: 700, rough: 1.7 }],
    },
  },
  // Green northern lights over the frozen river.
  aurora: {
    mood: { haze: '#1f5f86', near: 190, far: 820, sky: '#9ff0e0', ground: '#3a6f9c', ambient: 1.75, sun: '#d8fff0', power: 1.9 },
    heaven: {
      colors: [[0, '#04142e'], [0.4, '#0a2c52'], [0.72, '#14607a'], [0.92, '#3fa79c'], [1, '#86dcc0']],
      stars: 620,
      ranges: [{ peak: '#9fd8dc', foot: '#3f8ea6', high: 190, far: 760, rough: 1.2 }, { peak: '#6fb6c4', foot: '#33809c', high: 96, far: 700, rough: 1.8 }],
    },
    aurora: ['#3dffa0', '#2ff0c8', '#8a7bff'],
  },
  // An evening full of lanterns, snow falls slowly in big flakes.
  amber: {
    mood: { haze: '#c98a74', near: 170, far: 800, sky: '#ffd9b0', ground: '#8a6a94', ambient: 1.75, sun: '#ffd092', power: 2.3 },
    heaven: {
      colors: [[0, '#2a1a52'], [0.4, '#6a3570'], [0.7, '#c8607a'], [0.9, '#ff9f6a'], [1, '#ffcf8f']],
      stars: 160, clouds: 0,
      ranges: [{ peak: '#f3b8a4', foot: '#b9708a', high: 180, far: 760, rough: 1 }, { peak: '#c98a9c', foot: '#a5637f', high: 96, far: 700, rough: 1.6 }],
    },
    flakes: { size: 1.25, fall: 0.42, many: 420 },
  },
  // A huge moon in a violet sky.
  violet: {
    mood: { haze: '#7a5cc8', near: 190, far: 820, sky: '#d3bcff', ground: '#6450b0', ambient: 1.8, sun: '#f3e6ff', power: 2 },
    heaven: {
      colors: [[0, '#160a44'], [0.4, '#341a86'], [0.7, '#6a3cc0'], [0.92, '#b480ea'], [1, '#e8b4f2']],
      stars: 520, moon: { turn: 0.5, height: 0.42, color: '#fff3dc', size: 78 },
      ranges: [{ peak: '#cdb4f8', foot: '#8a68d8', high: 190, far: 760, rough: 1 }, { peak: '#a486ea', foot: '#7a5ccc', high: 96, far: 700, rough: 1.7 }],
    },
  },
  // Dark and full of driving snow; the second lap of the cup is the morning after.
  blizzard: {
    mood: { haze: '#56668a', near: 50, far: 330, sky: '#aebcdc', ground: '#56688e', ambient: 1.35, sun: '#c8d4f0', power: 1 },
    heaven: {
      colors: [[0, '#141d36'], [0.5, '#2c3a5c'], [0.85, '#48587c'], [1, '#5c6c90']],
      ranges: [{ peak: '#62729a', foot: '#56668a', high: 150, far: 760, rough: 1 }],
    },
    flakes: { size: 0.95, fall: 1.9, wind: 30, many: 1700 },
    morning: {
      mood: { haze: '#ffc9a8', near: 190, far: 840, sky: '#ffe6d2', ground: '#8fa0d8', ambient: 1.85, sun: '#ffe2b0', power: 2.6 },
      heaven: {
        colors: [[0, '#3f78d8'], [0.45, '#7fb0f0'], [0.75, '#ffd0b8'], [0.92, '#ffb27a'], [1, '#ffe0a0']],
        moon: { turn: 0.25, height: 0.47, color: '#fff6d8', size: 52 },
        ranges: [{ peak: '#ffe2d4', foot: '#c9a0b8', high: 190, far: 755, rough: 1.1 }, { peak: '#e8bcc4', foot: '#a98cc0', high: 96, far: 695, rough: 1.7 }],
      },
    },
  },
};
export const airOf = (plan: TrackPlan): Air => AIRS[plan.air ?? 'night'];
