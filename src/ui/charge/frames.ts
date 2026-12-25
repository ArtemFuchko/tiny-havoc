import { E, H, P, S } from '../../garage/pen';
import { TAU, along, corners, ellipse, glow, inked, type Painter } from './brush';

// What lights up around the screen when the super of a car is ready. One painter per car, in its own material.
const flames: Painter = (sheet) => {
  const { c, w, random } = sheet;
  glow(sheet, '#ff3b14', 120);
  const tongue = (x: number, long: number, wide: number, lean: number): Path2D => {
    const path = new Path2D();
    path.moveTo(x - wide, -8);
    path.quadraticCurveTo(x - wide * 1.1 + lean * 0.3, long * 0.5, x + lean, long);
    path.quadraticCurveTo(x + wide * 0.5 + lean * 0.2, long * 0.52, x + wide, -8);
    return path;
  };
  along(sheet, Math.round(w / 21), (_, side) => {
    const long = (side === 'bottom' ? 62 : side === 'top' ? 26 : 46) + random() * (side === 'bottom' ? 62 : 34);
    const lean = side === 'left' ? 34 : side === 'right' ? -34 : (random() - 0.5) * 30; // fire goes up on the sides too
    for (const [k, color] of [[1, 'rgba(224,38,31,.92)'], [0.74, 'rgba(255,122,20,.95)'], [0.46, 'rgba(255,214,64,.95)']] as const) {
      c.fillStyle = color;
      c.fill(tongue(0, long * k, 15 * (0.5 + k * 0.6), lean * k));
    }
  });
};

const spikes: Painter = (sheet) => {
  const { c, w, h, random } = sheet;
  glow(sheet, '#ff8a2e', 130);
  along(sheet, 44, () => {
    const long = 34 + random() * 30;
    const steel = c.createLinearGradient(-13, 0, 13, 0);
    steel.addColorStop(0, '#c6bccb');
    steel.addColorStop(0.5, '#8c8090');
    steel.addColorStop(1, '#4a424f');
    inked(c, new Path2D(P(-14, -6, 14, -6, (random() - 0.5) * 8, long)), steel, 4);
  });
  const band = new Path2D();
  band.rect(-20, -20, w + 40, h + 40);
  band.rect(15, 15, w - 30, h - 30);
  c.save();
  c.lineWidth = 9;
  c.strokeStyle = '#221c26';
  c.strokeRect(15, 15, w - 30, h - 30);
  c.fillStyle = '#7d7280';
  c.fill(band, 'evenodd');
  c.clip(band, 'evenodd');
  for (let i = 0; i < 170; i++) {
    const flat = random() < 0.7;
    const [x, y] = flat ? [random() * w, random() < 0.5 ? random() * 15 : h - random() * 15] : [random() < 0.5 ? random() * 15 : w - random() * 15, random() * h];
    c.fillStyle = random() < 0.5 ? '#8a4420' : '#c06a30';
    c.fill(ellipse(x, y, 4 + random() * 13, 3 + random() * 6, random()));
  }
  c.restore();
  corners(sheet, () => inked(c, ellipse(20, 20, 9), '#d8cfdc', 4));
};

const neon: Painter = (sheet) => {
  const { c, w, h, random } = sheet;
  glow(sheet, '#7a1fff', 140);
  const frame = (gap: number, cut: number): Path2D => new Path2D(P(gap + cut, gap, w - gap - cut, gap, w - gap, gap + cut, w - gap, h - gap - cut, w - gap - cut, h - gap, gap + cut, h - gap, gap, h - gap - cut, gap, gap + cut));
  const light = (path: Path2D, color: string, wide: number): void => {
    c.save();
    c.lineJoin = 'round';
    Object.assign(c, { shadowColor: color, shadowBlur: 26, strokeStyle: color, lineWidth: wide });
    c.stroke(path);
    c.stroke(path);
    Object.assign(c, { shadowBlur: 0, strokeStyle: '#ffe9ff', lineWidth: wide * 0.4 });
    c.stroke(path);
    c.restore();
  };
  light(frame(13, 46), '#d24dff', 7);
  c.save();
  c.setLineDash([90, 46, 22, 46]);
  light(frame(31, 40), '#48e0ff', 4);
  c.restore();
  corners(sheet, () => {
    const bolt = new Path2D();
    let [x, y] = [30, 52];
    bolt.moveTo(x, y);
    for (let i = 0; i < 5; i++) bolt.lineTo((x += 14 + random() * 20), (y += (i % 2 ? 1 : -1) * (14 + random() * 14)));
    light(bolt, '#ff7bff', 4);
  });
};

const smoke: Painter = (sheet) => {
  const { c, random } = sheet;
  glow(sheet, '#17d8bd', 130);
  const cloud = (n: number, reach: number, size: number): void => {
    const puffs = Array.from({ length: n }, (_, i) => {
      const a = (i / Math.max(1, n - 1)) * (Math.PI / 2);
      return [Math.cos(a) * reach * (0.7 + random() * 0.4), Math.sin(a) * reach * (0.45 + random() * 0.3), size * (0.7 + random() * 0.6)] as const;
    });
    const all = new Path2D();
    for (const [x, y, r] of puffs) all.addPath(ellipse(x, y, r));
    all.addPath(ellipse(0, 0, reach * 0.8, reach * 0.55));
    inked(c, all, '#ffffff', 5);
    for (const [x, y, r] of puffs) {
      c.fillStyle = '#a9efe4';
      c.fill(ellipse(x - r * 0.12, y - r * 0.2, r * 0.78));
      c.fillStyle = '#ffffff';
      c.fill(ellipse(x + r * 0.08, y + r * 0.02, r * 0.62));
    }
  };
  along(sheet, 18, (i) => {
    const r = 13 + random() * 15;
    inked(c, ellipse(0, -4 + random() * 8, r * 1.5, r), i % 3 ? '#ffffff' : '#7fe6d6', 4);
  });
  corners(sheet, (upper) => cloud(upper ? 4 : 6, upper ? 58 : 118, upper ? 20 : 34));
};

const treasure: Painter = (sheet) => {
  const { c, w, h, random } = sheet;
  glow(sheet, '#ffb81c', 130);
  const rope = new Path2D();
  rope.roundRect(12, 12, w - 24, h - 24, 30);
  for (const [color, wide] of [['#221c26', 25], ['#c98f4a', 16], ['#e9bd7c', 6]] as const) {
    Object.assign(c, { strokeStyle: color, lineWidth: wide });
    c.stroke(rope);
  }
  c.save();
  c.setLineDash([3.5, 11]);
  Object.assign(c, { strokeStyle: '#7a4a1e', lineWidth: 16 });
  c.stroke(rope);
  c.restore();
  const coin = (x: number, y: number, r: number): void => {
    inked(c, ellipse(x, y, r, r * 0.92), '#f2b21f', 4);
    c.strokeStyle = '#ffe58a';
    c.lineWidth = r * 0.16;
    c.stroke(ellipse(x, y, r * 0.66, r * 0.6));
    c.fillStyle = '#c97f0c';
    c.fill(new Path2D(S(x, y, r * 0.42, r * 0.19, 5)));
  };
  corners(sheet, (upper) => {
    const pile = upper ? [[24, 24, 17], [58, 18, 12], [20, 56, 11]] : [[104, 14, 16], [16, 96, 16], [74, 18, 20], [22, 62, 21], [48, 46, 22], [18, 20, 24], [48, 12, 18]];
    for (const [x = 0, y = 0, r = 0] of pile) coin(x, y, r);
  });
  along(sheet, 16, () => {
    c.fillStyle = '#fff3b8';
    c.fill(new Path2D(S(0, 30 + random() * 26, 9 + random() * 8, 2.4, 4)));
  });
};

const hearts: Painter = (sheet) => {
  const { c, random } = sheet;
  glow(sheet, '#ff4fa3', 150);
  const heart = (x: number, y: number, size: number, color: string, turn: number): void => {
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    inked(c, new Path2D(H(0, 0, size)), color, 4);
    c.fillStyle = 'rgba(255,255,255,.75)';
    c.fill(new Path2D(E(-size * 0.46, -size * 0.36, size * 0.2, size * 0.13, -35)));
    c.restore();
  };
  const colors = ['#ff6fb0', '#ff3b6b', '#ffd0e6', '#ff97c8'];
  along(sheet, 34, (i, side) => {
    const upright = { top: 0, bottom: Math.PI, left: Math.PI / 2, right: -Math.PI / 2 }[side];
    heart(0, 6 + random() * 24, 10 + random() * 15, colors[i % 4] as string, upright + (random() - 0.5) * 0.8);
  });
  for (const [x, y, size, turn] of [[40, 40, 31, -0.4], [92, 24, 18, 0.3], [26, 94, 19, -0.2]] as const) {
    c.save();
    for (const [left, top] of [[1, 1], [0, 1], [1, 0], [0, 0]] as const) heart(left ? x : sheet.w - x, top ? y : sheet.h - y, size, '#ff4f86', left ? turn : -turn);
    c.restore();
  }
};

const hazard: Painter = (sheet) => {
  const { c, w, h, random } = sheet;
  glow(sheet, '#ffc21c', 120);
  const band = new Path2D();
  band.rect(-20, -20, w + 40, h + 40);
  band.roundRect(24, 24, w - 48, h - 48, 26);
  c.save();
  c.strokeStyle = '#221c26';
  c.lineWidth = 11;
  c.beginPath();
  c.roundRect(24, 24, w - 48, h - 48, 26);
  c.stroke();
  c.clip(band, 'evenodd');
  c.fillStyle = '#ffc21c';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#26222b';
  for (let x = -h; x < w + h; x += 56) c.fill(new Path2D(P(x, h, x + 28, h, x + 28 + h, 0, x + h, 0)));
  c.fillStyle = 'rgba(122,78,34,.8)';
  for (let i = 0; i < 90; i++) {
    const flat = random() < 0.68;
    const [x, y] = flat ? [random() * w, random() < 0.5 ? random() * 24 : h - random() * 24] : [random() < 0.5 ? random() * 24 : w - random() * 24, random() * h];
    c.fill(ellipse(x, y, 2 + random() * 9, 2 + random() * 5, random() * 3));
  }
  c.restore();
  corners(sheet, () => inked(c, ellipse(25, 25, 10), '#d5d2dc', 4));
};

const camouflage: Painter = (sheet) => {
  const { c, w, h, random } = sheet;
  glow(sheet, '#6dff2e', 140);
  const colors = ['#74843a', '#3b471b', '#a0b058', '#c9b27c'];
  along(sheet, 46, (i) => {
    const blob = new Path2D();
    const [wide, deep] = [30 + random() * 26, 13 + random() * 15];
    for (let k = 0; k < 9; k++) {
      const a = (k / 9) * TAU;
      const r = 0.78 + random() * 0.4;
      if (k) blob.lineTo(Math.cos(a) * wide * r, Math.sin(a) * deep * r);
      else blob.moveTo(Math.cos(a) * wide * r, Math.sin(a) * deep * r);
    }
    blob.closePath();
    inked(c, blob, colors[i % 4] as string, 3.5);
  });
  corners(sheet, () => {
    const bracket = new Path2D('M46 128V46H128');
    c.lineCap = 'butt';
    for (const [color, wide] of [['#221c26', 17], ['#b8ff5a', 8]] as const) {
      Object.assign(c, { strokeStyle: color, lineWidth: wide, lineJoin: 'miter' });
      c.stroke(bracket);
    }
  });
  for (const [x, y, dx, dy] of [[w / 2, 34, 0, 1], [w / 2, h - 34, 0, -1], [34, h / 2, 1, 0], [w - 34, h / 2, -1, 0]] as const) inked(c, new Path2D(P(x - dy * 13, y - dx * 13, x + dy * 13, y + dx * 13, x + dx * 24, y + dy * 24)), '#ff3b2a', 4);
};

export const FRAMES: Record<string, Painter> = { Speedster: flames, Tank: spikes, Nightrider: neon, Drifter: smoke, Pirate: treasure, Cute: hearts, Rebel: hazard, Military: camouflage };
