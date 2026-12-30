import { sound } from '../audio/sounds';
import { WORLDS, medalsOfCar } from '../career/worlds';
import { snapshot, type Parked } from '../core/snapshot';
import { t } from '../i18n';
import { sendPicture, sharesFiles } from '../platform/share';
import { note } from '../platform/stats';
import { el } from '../ui/dom';
import { iconImage, iconUrl } from '../ui/skins/icons';
import { logo, picture } from '../ui/thumbs';
import { parkedCar } from './showroom';

// A photo of the own car, with paint, stickers and whoever rides on its roof, to be sent to friends.
const [WIDE, HIGH] = [1200, 800]; // points
const [FRAME, ROUND, INK, PAPER] = [26, 44, '#221c26', '#fff6e2'];

function write(on: CanvasRenderingContext2D, text: string, x: number, y: number, size: number): number {
  on.font = `italic 800 ${size}px Kanit, Rubik, sans-serif`;
  Object.assign(on, { lineJoin: 'round', lineWidth: size * 0.26, strokeStyle: INK, fillStyle: '#fff' });
  on.strokeText(text, x, y);
  on.fillText(text, x, y);
  return on.measureText(text).width;
}

const fetched = async (src: string): Promise<HTMLImageElement> => {
  const image = picture(src);
  await image.decode();
  return image;
};

async function develop(car: string, place: Parked): Promise<HTMLCanvasElement> {
  const canvas = snapshot(place, WIDE, HIGH);
  const on = canvas.getContext('2d') as CanvasRenderingContext2D;
  const [name, medal] = await Promise.all([fetched(logo()), fetched(iconUrl('medal_cup'))]);
  on.drawImage(name, FRAME + 26, FRAME + 18, 380, (380 * name.height) / name.width);
  const base = HIGH - FRAME - 34;
  const wide = write(on, car, FRAME + 34, base, 92);
  const medals = WORLDS.reduce((sum, world) => sum + medalsOfCar(car, world), 0);
  if (medals) {
    on.drawImage(medal, FRAME + 62 + wide, base - 82, 92, 92);
    write(on, String(medals), FRAME + 162 + wide, base, 64);
  }
  // A frame of paper with round corners inside, as around a real photo.
  on.beginPath();
  on.rect(0, 0, WIDE, HIGH);
  on.roundRect(FRAME, FRAME, WIDE - 2 * FRAME, HIGH - 2 * FRAME, ROUND);
  on.fillStyle = PAPER;
  on.fill('evenodd');
  on.beginPath();
  on.roundRect(FRAME, FRAME, WIDE - 2 * FRAME, HIGH - 2 * FRAME, ROUND);
  Object.assign(on, { lineWidth: 8, strokeStyle: INK });
  on.stroke();
  return canvas;
}

let file: Blob | null = null;
async function take(car: string): Promise<void> {
  const place = parkedCar();
  if (!place) return;
  const canvas = await develop(car, place);
  file = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.9));
  if (!file) return;
  const image = el<HTMLImageElement>('#photo-picture');
  URL.revokeObjectURL(image.src);
  image.src = URL.createObjectURL(file);
  sound('put');
  note('photo', { step: 'taken' });
  el('#photo').classList.remove('hidden');
}

export function bindPhoto(car: () => string): void {
  el('#camera').innerHTML = iconImage('camera');
  el('#camera').onclick = () => void take(car());
  el('#photo-send').textContent = t(sharesFiles ? 'SEND' : 'SAVE');
  el('#photo-send').onclick = () => {
    if (file) void sendPicture(file, `tiny-havoc-${car().toLowerCase()}.jpg`).then((sent) => sent !== 'no' && note('photo', { step: 'sent' }));
  };
  el('#photo-back').onclick = () => el('#photo').classList.add('hidden');
}
