import type { Air } from '../airs';

/** Days over the car repair shop: noon, a golden afternoon full of dust, a summer shower, a sunset, and a morning that turns into evening. */
export const YARD_AIRS = {
  day: {
    mood: { haze: '#c4e2ee', near: 200, far: 860, sky: '#e8f4ff', ground: '#b8925c', ambient: 1.7, sun: '#fff0cc', power: 3.1 },
    heaven: {
      colors: [[0, '#1f78d8'], [0.5, '#4fa4ee'], [0.8, '#8fcaf6'], [0.95, '#cfeaf8'], [1, '#d8eef4']],
      clouds: 26,
      ranges: [{ peak: '#9fc7a8', foot: '#c4e0e6', high: 150, far: 760, rough: 0.8 }, { peak: '#7fb35c', foot: '#a9cf92', high: 70, far: 700, rough: 1.5 }],
    },
  },
  // Dust hangs in the low sun over the scrap yard.
  dusty: {
    mood: { haze: '#f0cf96', near: 150, far: 760, sky: '#fff0d0', ground: '#b87f4a', ambient: 1.65, sun: '#ffd890', power: 3 },
    heaven: {
      colors: [[0, '#3f7fc0'], [0.4, '#7fb0cc'], [0.7, '#e0c896'], [0.9, '#f8d08a'], [1, '#ffe2ac']],
      clouds: 16, cloud: ['#d8a878', '#fff0d4'],
      moon: { turn: 0.34, height: 0.4, color: '#fff8dc', size: 46, sun: true },
      ranges: [{ peak: '#d8b080', foot: '#f0cf9c', high: 160, far: 760, rough: 0.9 }, { peak: '#b0a05a', foot: '#dcc088', high: 76, far: 700, rough: 1.6 }],
    },
  },
  // Rain out of one cloud while the sun shines: everything glitters, and there is a rainbow.
  shower: {
    mood: { haze: '#a3bccb', near: 130, far: 720, sky: '#d4e4f2', ground: '#7f8a78', ambient: 1.6, sun: '#fff2d0', power: 2.1 },
    heaven: {
      colors: [[0, '#4a6a8c'], [0.45, '#6f90ac'], [0.75, '#9ab8c8'], [0.93, '#cfdfdf'], [1, '#e6ecdc']],
      clouds: 34, cloud: ['#6a7f94', '#a9bccb'], rainbow: 1,
      ranges: [{ peak: '#86a89a', foot: '#a9c4c6', high: 160, far: 760, rough: 0.9 }, { peak: '#6a9a5c', foot: '#92b592', high: 72, far: 700, rough: 1.6 }],
    },
    rain: 1,
  },
  // The sky burns, the oil shines in all its colours.
  sunset: {
    mood: { haze: '#f0956a', near: 160, far: 780, sky: '#ffd2b8', ground: '#8a5a72', ambient: 1.6, sun: '#ffb060', power: 2.9 },
    heaven: {
      colors: [[0, '#2f2a78'], [0.35, '#7a3f8c'], [0.65, '#e0587a'], [0.88, '#ff8f52'], [1, '#ffc46a']],
      clouds: 20, cloud: ['#d86a88', '#ffc8a0'], stars: 60,
      moon: { turn: 0.18, height: 0.46, color: '#fff0b8', size: 74, sun: true },
      ranges: [{ peak: '#c8687a', foot: '#f0a078', high: 170, far: 760, rough: 1 }, { peak: '#7a4a6a', foot: '#b8686a', high: 80, far: 700, rough: 1.7 }],
    },
  },
  // The final starts in the morning; when the truck has tipped its load the evening comes.
  evening: {
    mood: { haze: '#ffe0b8', near: 190, far: 840, sky: '#fff0dc', ground: '#a89070', ambient: 1.75, sun: '#ffe8bc', power: 2.9 },
    heaven: {
      colors: [[0, '#3a8ad8'], [0.45, '#86bcec'], [0.75, '#d8e4e0'], [0.92, '#ffe0b0'], [1, '#fff0c8']],
      clouds: 18, cloud: ['#e8c8b8', '#fffaf0'],
      ranges: [{ peak: '#a8c0a0', foot: '#e4dcc0', high: 150, far: 760, rough: 0.8 }, { peak: '#8ab05c', foot: '#c4cc94', high: 70, far: 700, rough: 1.5 }],
    },
    later: {
      mood: { haze: '#4a4a86', near: 180, far: 800, sky: '#b8b4ff', ground: '#6a4a72', ambient: 1.65, sun: '#ffb47a', power: 1.9 },
      heaven: {
        colors: [[0, '#0f1244'], [0.4, '#2a2a78'], [0.7, '#6a4090'], [0.9, '#d8687a'], [1, '#ffa868']],
        clouds: 12, cloud: ['#3a3470', '#8a5a94'], stars: 320, moon: { turn: 0.68, height: 0.28, color: '#fff6dc', size: 44 },
        ranges: [{ peak: '#6a5a94', foot: '#a86a86', high: 150, far: 755, rough: 0.8 }, { peak: '#3f3a62', foot: '#6a4a72', high: 70, far: 695, rough: 1.5 }],
      },
    },
  },
} satisfies Record<string, Air>;
