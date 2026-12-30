import * as THREE from 'three';

// Golden stars with four points that twinkle over the footprints.
const MANY = 9;
const LIVES = 0.75; // seconds
const LARGE = 0.95; // metres

/** A star with four long points, a little brighter in the middle, with an ink line. */
function drawn(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const pen = canvas.getContext('2d');
  if (pen) {
    pen.translate(64, 64);
    pen.beginPath();
    for (let i = 0; i <= 4; i++) {
      const a = (i * Math.PI) / 2;
      if (i === 0) pen.moveTo(54, 0);
      else pen.quadraticCurveTo(Math.cos(a - Math.PI / 4) * 12, Math.sin(a - Math.PI / 4) * 12, Math.cos(a) * 54, Math.sin(a) * 54);
    }
    pen.closePath();
    pen.lineJoin = 'round';
    pen.lineWidth = 9;
    pen.strokeStyle = '#b4620a';
    pen.stroke();
    const light = pen.createRadialGradient(0, 0, 2, 0, 0, 44);
    light.addColorStop(0, '#fffbe0');
    light.addColorStop(1, '#ffc928');
    pen.fillStyle = light;
    pen.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
let look: THREE.SpriteMaterial | null = null;

export interface Stars { root: THREE.Group; update: (dt: number, over: readonly THREE.Vector3[]) => void }

export function createStars(): Stars {
  look ??= new THREE.SpriteMaterial({ map: drawn(), depthWrite: false, fog: false });
  const root = new THREE.Group();
  const stars = Array.from({ length: MANY }, (_, i) => {
    const sprite = new THREE.Sprite(look as THREE.SpriteMaterial);
    sprite.visible = false;
    root.add(sprite);
    return { sprite, age: -(i / MANY) * LIVES, size: 1 };
  });
  return {
    root,
    update: (dt, over) => {
      for (const star of stars) {
        const before = star.age;
        star.age += dt;
        const at = over[Math.floor(Math.random() * over.length)];
        if (star.age > LIVES || (before < 0 && star.age >= 0)) {
          star.age = 0;
          star.size = LARGE * (0.45 + Math.random() * 0.75);
          if (at) star.sprite.position.set(at.x + (Math.random() - 0.5) * 2.4, at.y + 0.5 + Math.random() * 1.1, at.z + (Math.random() - 0.5) * 2.4);
          star.sprite.visible = at !== undefined;
        }
        star.sprite.scale.setScalar(Math.max(0.001, star.size * Math.sin(Math.max(0, star.age / LIVES) * Math.PI)));
      }
    },
  };
}
