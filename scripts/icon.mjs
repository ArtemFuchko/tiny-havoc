// Draws the icon of the game (home screen, browser tab, Telegram) and the cover: public/icons/*,
// and the name for the menu: src/assets/thumbs/logo.webp
// Usage: node scripts/icon.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { bytes, inStudio } from './studio.mjs';

await inStudio(1200, 1200, async (page) => {
  const pictures = await page.evaluate(async () => {
    const { carAlone, outlined } = window.studio;
    const INK = '#221c26';
    const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
    const TAU = Math.PI * 2;

    /** Blue sky with rays from the middle of the explosion. */
    function sky(c, w, h, x, y) {
      const far = Math.hypot(w, h);
      const glow = c.createRadialGradient(x, y, 0, x, y, far * 0.75);
      glow.addColorStop(0, '#35d0ff');
      glow.addColorStop(0.55, '#1a86f0');
      glow.addColorStop(1, '#2a2fa8');
      c.fillStyle = glow;
      c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.16)';
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU + 0.1;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + Math.cos(a) * far, y + Math.sin(a) * far);
        c.lineTo(x + Math.cos(a + 0.2) * far, y + Math.sin(a + 0.2) * far);
        c.fill();
      }
    }

    /** Comic explosion in three layers with an ink line. */
    function boom(c, x, y, r, flat = 1) {
      const star = (size, turn, seed) => {
        c.beginPath();
        const n = 15;
        for (let i = 0; i < n * 2; i++) {
          const a = (i / (n * 2)) * TAU + turn;
          const wild = 1 + 0.13 * Math.sin(i * 2.7 + seed) + 0.08 * Math.sin(i * 5.1 + seed);
          const q = size * (i % 2 ? 0.7 : 1) * wild;
          c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * flat);
        }
        c.closePath();
      };
      c.lineJoin = 'round';
      star(r, 0, 1);
      c.strokeStyle = INK;
      c.lineWidth = r * 0.075;
      c.stroke();
      for (const [k, color] of [[1, '#ff4b1f'], [0.84, '#ff9414'], [0.66, '#ffd02e'], [0.44, '#fff6d0']]) {
        star(r * k, 0, 1);
        c.fillStyle = color;
        c.fill();
      }
    }

    /** Toy letters: thick ink line with a lip below. */
    function letters(c, text, x, y, size, color) {
      c.font = `italic 800 ${size}px Kanit`;
      c.textBaseline = 'alphabetic';
      c.lineJoin = 'round';
      c.strokeStyle = c.fillStyle = INK;
      c.lineWidth = size * 0.2;
      for (const drop of [size * 0.07, 0]) c.strokeText(text, x, y + drop);
      const paint = c.createLinearGradient(0, y - size * 0.7, 0, y);
      color.forEach((stop, i) => paint.addColorStop(i / (color.length - 1), stop));
      c.fillStyle = paint;
      c.fillText(text, x, y);
    }

    /** The name of the game: white, then yellow that turns orange. Returns its width. */
    function title(c, middle, y, size) {
      c.font = `italic 800 ${size}px Kanit`;
      const [a, b, gap] = [c.measureText('TINY').width, c.measureText('HAVOC').width, size * 0.28];
      const x = middle - (a + b + gap) / 2;
      letters(c, 'TINY', x, y, size, ['#ffffff', '#ffffff', '#dfe6f5']);
      letters(c, 'HAVOC', x + a + gap, y, size, ['#ffe04a', '#ffc21c', '#ff9d14']);
      return a + b + gap;
    }

    const HERO = 'Military'; // the face of the game
    const shots = {
      Military: [[13, 5.2, 7.6], [0.1, 1.3, 0], 24],
      Tank: [[14, 5.4, 5.6], [0.1, 1.2, 0], 22],
      Drifter: [[13, 5.4, -7.4], [0.1, 1.2, 0], 22],
      Nightrider: [[13, 5.0, -5.8], [0.1, 1.1, 0], 22],
    };
    const cars = {};
    for (const [name, view] of Object.entries(shots)) cars[name] = outlined(await carAlone(name, ...view), 1100, 26);

    /** The car jumps out of the explosion. */
    const badge = (name, size, blast) => {
      const out = canvas(1024, 1024);
      const c = out.getContext('2d');
      sky(c, 1024, 1024, 512, 470);
      boom(c, 512, 470, blast);
      c.imageSmoothingQuality = 'high';
      c.drawImage(cars[name], 512 - size / 2, 530 - size / 2, size, size);
      return out;
    };
    const icon = badge(HERO, 940, 500);
    const round = badge(HERO, 780, 440); // nothing important in the corners, for places that cut a circle

    const cover = canvas(1280, 720);
    {
      const c = cover.getContext('2d');
      c.imageSmoothingQuality = 'high';
      sky(c, 1280, 720, 640, 400);
      boom(c, 640, 410, 560, 0.62);
      c.drawImage(cars.Tank, -10, 250, 440, 440);
      c.drawImage(cars.Nightrider, 860, 270, 420, 420);
      c.drawImage(cars.Drifter, 610, 330, 390, 390);
      c.drawImage(cars.Military, 270, 225, 500, 500);
      title(c, 640, 190, 170);
    }
    const logo = canvas(860, 148);
    title(logo.getContext('2d'), 430, 114, 128);
    const sized = (source, w, h, type = 'image/png', q) => {
      const small = canvas(w, h);
      const c = small.getContext('2d');
      c.imageSmoothingQuality = 'high';
      c.drawImage(source, 0, 0, w, h);
      return small.toDataURL(type, q);
    };
    return {
      'logo.webp': logo.toDataURL('image/webp', 0.92),
      'icon-512.png': sized(icon, 512, 512),
      'icon-round-512.png': sized(round, 512, 512),
      'icon-192.png': sized(icon, 192, 192),
      'apple-touch-icon.png': sized(icon, 180, 180),
      'favicon.png': sized(icon, 48, 48),
      'cover.jpg': sized(cover, 1280, 720, 'image/jpeg', 0.9),
    };
  });
  mkdirSync('public/icons', { recursive: true });
  for (const [name, data] of Object.entries(pictures)) {
    writeFileSync(`${name === 'logo.webp' ? 'src/assets/thumbs' : 'public/icons'}/${name}`, bytes(data));
    console.log(name, `${(bytes(data).length / 1024).toFixed(1)} KB`);
  }
});
