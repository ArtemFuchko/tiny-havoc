// Draws the name of the game for the menu: src/assets/thumbs/logo.webp
// Usage: node scripts/logo.mjs   (the icon and the cover come from the key art, see art/cover)
import { writeFileSync } from 'node:fs';
import { bytes, inStudio } from './studio.mjs';

await inStudio(400, 300, async (page) => {
  const logo = await page.evaluate(() => {
    const INK = '#221c26';
    const size = 128;
    const canvas = Object.assign(document.createElement('canvas'), { width: 860, height: 148 });
    const c = canvas.getContext('2d');
    c.font = `italic 800 ${size}px Kanit`;
    c.lineJoin = 'round';
    c.lineWidth = size * 0.2;
    /** Toy letters: a thick ink line with a lip below. */
    const letters = (text, x, y, colors) => {
      c.strokeStyle = INK;
      for (const drop of [size * 0.07, 0]) c.strokeText(text, x, y + drop);
      const paint = c.createLinearGradient(0, y - size * 0.7, 0, y);
      colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color));
      c.fillStyle = paint;
      c.fillText(text, x, y);
    };
    const [a, b, gap] = [c.measureText('TINY').width, c.measureText('HAVOC').width, size * 0.28];
    const x = (canvas.width - a - b - gap) / 2;
    letters('TINY', x, 114, ['#ffffff', '#ffffff', '#dfe6f5']);
    letters('HAVOC', x + a + gap, 114, ['#ffe04a', '#ffc21c', '#ff9d14']);
    return canvas.toDataURL('image/webp', 0.92);
  });
  writeFileSync('src/assets/thumbs/logo.webp', bytes(logo));
});
