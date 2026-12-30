import type { Air } from '../airs';

/** Days in the jungle of the flower bed: a morning as fresh as mint, mist between the trees, a sunset, a violet storm, and a noon at which the sun goes out. */
export const JUNGLE_AIRS = {
  morning: {
    mood: { haze: '#bfe8d0', near: 150, far: 760, sky: '#efffe8', ground: '#7a8a4a', ambient: 1.7, sun: '#fff4c8', power: 3.1 },
    heaven: {
      colors: [[0, '#2a98d0'], [0.45, '#5cc4dc'], [0.75, '#a8e8dc'], [0.93, '#dcf8dc'], [1, '#eaffdc']],
      clouds: 22, cloud: ['#b4dcd4', '#ffffff'],
      ranges: [{ peak: '#7cc8a0', foot: '#bfe8d4', high: 170, far: 760, rough: 1.1 }, { peak: '#3f9a58', foot: '#8cd09c', high: 88, far: 700, rough: 2.4 }],
    },
  },
  // Milk between the trees, the road itself stays clear.
  mist: {
    mood: { haze: '#c4dccb', near: 85, far: 470, sky: '#eefbf0', ground: '#6a7f58', ambient: 1.85, sun: '#f4ffdc', power: 2.2 },
    heaven: {
      colors: [[0, '#6aa8a8'], [0.45, '#94c4b8'], [0.75, '#bcdccb'], [0.92, '#d4e8d4'], [1, '#dcecd8']],
      clouds: 14, cloud: ['#b0ccc0', '#e4f4e8'], moon: { turn: 0.3, height: 0.36, color: '#fdfff0', size: 48, sun: true },
      ranges: [{ peak: '#9cc4b0', foot: '#c4dccb', high: 190, far: 760, rough: 1.2 }, { peak: '#6fa88a', foot: '#b4d4c0', high: 100, far: 700, rough: 2.6 }],
    },
  },
  // The sun lies on the tops of the palms.
  coral: {
    mood: { haze: '#ffb890', near: 150, far: 780, sky: '#ffe4c8', ground: '#8a6a4a', ambient: 1.65, sun: '#ffbe70', power: 3 },
    heaven: {
      colors: [[0, '#3a62b0'], [0.35, '#8a78c0'], [0.62, '#f08a88'], [0.86, '#ffa860'], [1, '#ffd88c']],
      clouds: 20, cloud: ['#e88a80', '#ffdcb4'], moon: { turn: 0.2, height: 0.455, color: '#fff4c0', size: 92, sun: true },
      ranges: [{ peak: '#c87a78', foot: '#ffb088', high: 160, far: 760, rough: 1.1 }, { peak: '#5a6a4a', foot: '#c08a68', high: 86, far: 700, rough: 2.5 }],
    },
  },
  // Warm rain out of violet clouds, every leaf shines.
  storm: {
    mood: { haze: '#8a80b4', near: 120, far: 680, sky: '#d8d0ff', ground: '#4f6a52', ambient: 1.8, sun: '#ffe8d8', power: 1.9 },
    heaven: {
      colors: [[0, '#2a2458'], [0.42, '#4f4488'], [0.72, '#8070b0'], [0.92, '#b8a0c8'], [1, '#e0c8d0']],
      clouds: 40, cloud: ['#453c70', '#8a7cb4'],
      ranges: [{ peak: '#6a6098', foot: '#9488bc', high: 170, far: 760, rough: 1.1 }, { peak: '#3a6a5c', foot: '#746ca0', high: 90, far: 700, rough: 2.5 }],
    },
    rain: 1,
  },
  // Noon over the sleeping snake; when it wakes up the moon stands before the sun.
  eclipse: {
    mood: { haze: '#d8f0c4', near: 180, far: 820, sky: '#f8ffe8', ground: '#8a9a4a', ambient: 1.7, sun: '#fff8d8', power: 3.3 },
    heaven: {
      colors: [[0, '#1f86d0'], [0.45, '#4cb4e0'], [0.76, '#98dce4'], [0.94, '#dcf4d4'], [1, '#f0fcd0']],
      clouds: 16, moon: { turn: 0.3, height: 0.2, color: '#fffbe0', size: 40, sun: true },
      ranges: [{ peak: '#80c088', foot: '#c8e8c4', high: 170, far: 760, rough: 1 }, { peak: '#4f9a44', foot: '#a0d088', high: 86, far: 700, rough: 2.4 }],
    },
    later: {
      mood: { haze: '#2f5a6a', near: 150, far: 720, sky: '#a8e8e8', ground: '#3f5a52', ambient: 1.75, sun: '#ffd8a0', power: 1.5 },
      heaven: {
        colors: [[0, '#0a1838'], [0.42, '#143a58'], [0.72, '#2a6a78'], [0.9, '#e09058'], [1, '#ffc078']],
        clouds: 10, cloud: ['#1f3c58', '#4a7480'], stars: 260, moon: { turn: 0.3, height: 0.2, color: '#0c1428', size: 46, sun: true },
        ranges: [{ peak: '#2a5a68', foot: '#5a7a78', high: 170, far: 755, rough: 1 }, { peak: '#1c4a48', foot: '#345a5c', high: 86, far: 695, rough: 2.4 }],
      },
    },
  },
} satisfies Record<string, Air>;
