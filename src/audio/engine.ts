import { clamp } from '../core/math';
import { state } from '../core/state';
import { isBoosting, type Racer } from '../core/types';
import { GRASS } from '../maps/track';
import { bufferOf, mixer, type Desk } from './mixer';
import { MOTORS, motorLoop } from './motors';
import { hear } from './sounds';
import { RATE, dice } from './synth';

// Everything that sounds as long as the car drives: its engine, the wind, tyres in a corner, the edge of the road, and the rival next to it.
const GEARS = [0, 13, 24, 34, 60] as const; // m/s
const SHIFT = 0.14; // seconds without gas between two gears
const EARSHOT = 34; // metres to a rival's engine
const SOUND_SPEED = 340;

interface Voice { source: AudioBufferSourceNode; dull: BiquadFilterNode; gain: GainNode; pan: StereoPannerNode }
interface Ride { name: string; motor: Voice; wind: Voice; skid: Voice; edge: Voice; gear: number; shift: number; speed: number; steady: number }
let ride: Ride | null = null;
let rival: { car: Racer; voice: Voice } | null = null;
const loops = new Map<string, AudioBuffer>();

function loopOf(name: string, { context }: Desk): AudioBuffer {
  const known = loops.get(name);
  if (known) return known;
  const motor = MOTORS[name];
  const random = dice(3);
  const samples = motor ? motorLoop(motor) : new Float32Array(RATE).map(() => random() * 2 - 1); // anything else is made of noise
  const loop = bufferOf(context, samples, RATE);
  loops.set(name, loop);
  return loop;
}

function voice(name: string, desk: Desk, type: BiquadFilterType, hz: number, q = 0.7): Voice {
  const { context } = desk;
  const [source, dull, gain, pan] = [context.createBufferSource(), context.createBiquadFilter(), context.createGain(), context.createStereoPanner()];
  Object.assign(source, { buffer: loopOf(name, desk), loop: true });
  dull.type = type;
  dull.frequency.value = hz;
  dull.Q.value = q;
  gain.gain.value = 0;
  source.connect(dull).connect(gain).connect(pan).connect(desk.in);
  source.start();
  return { source, dull, gain, pan };
}

function stop({ source, gain, pan }: Voice, now: number): void {
  gain.gain.setTargetAtTime(0, now, 0.05);
  source.stop(now + 0.4);
  source.onended = () => pan.disconnect();
}

const to = (param: AudioParam, value: number, now: number, time = 0.05): void => void param.setTargetAtTime(value, now, time);

/** How fast the engine turns, 0..1.3, and in which gear. */
function revs(car: Racer, gear: number): number {
  const [low, high] = [GEARS[gear] as number, GEARS[gear + 1] as number];
  const share = clamp((Math.abs(car.speed) - low) / (high - low), 0, 1);
  return (gear ? 0.52 : 0.18) + share * (gear ? 0.42 : 0.7) + (car.air ? 0.22 : 0) + (isBoosting(car) ? 0.2 : 0);
}

function hearRival(player: Racer, desk: Desk, now: number): void {
  const near = state.racers.filter((r) => r !== player && r.stun <= 0).map((car) => ({ car, ...hear(car) })).sort((a, b) => a.distance - b.distance)[0];
  if (rival && (rival.car !== near?.car || near.distance > EARSHOT)) {
    stop(rival.voice, now);
    rival = null;
  }
  if (!near || near.distance > EARSHOT) return;
  const { car, distance, side } = near;
  rival ??= { car, voice: voice(car.spec.name, desk, 'lowpass', 1200) };
  const closing = ((car.vx - player.vx) * (player.x - car.x) + (car.vz - player.vz) * (player.z - car.z)) / (distance || 1);
  const gear = Math.max(0, GEARS.findIndex((top) => top > Math.abs(car.speed)) - 1);
  to(rival.voice.source.playbackRate, (0.5 + revs(car, gear)) * (1 + (closing * 3) / SOUND_SPEED), now); // three times the real change of pitch, toys pass slowly
  to(rival.voice.gain.gain, (1 - distance / EARSHOT) ** 2 * 0.2 * (MOTORS[car.spec.name]?.volume ?? 1), now);
  to(rival.voice.pan.pan, side, now);
}

/** Called in every frame with the player's car; `null` turns everything off. */
export function engineSound(car: Racer | null, dt = 0): void {
  const desk = mixer();
  if (!desk) return;
  const now = desk.context.currentTime;
  if (!car || (ride && ride.name !== car.spec.name)) {
    if (ride) [ride.motor, ride.wind, ride.skid, ride.edge].forEach((v) => stop(v, now));
    if (rival) stop(rival.voice, now);
    [ride, rival] = [null, null];
  }
  if (!car) return;
  ride ??= { name: car.spec.name, motor: voice(car.spec.name, desk, 'lowpass', 900), wind: voice('noise', desk, 'lowpass', 500), skid: voice('noise', desk, 'bandpass', 1500, 9), edge: voice('noise', desk, 'lowpass', 190), gear: 0, shift: 0, speed: 0, steady: 0 };
  const speed = Math.abs(car.speed);
  ride.shift = Math.max(0, ride.shift - dt);
  if (speed > (GEARS[ride.gear + 1] as number) + 0.5 && ride.gear < GEARS.length - 2) [ride.gear, ride.shift] = [ride.gear + 1, SHIFT];
  else if (speed < (GEARS[ride.gear] as number) - 2 && ride.gear) ride.gear--;
  // Nobody wants to hear one note for a minute: after two steady seconds the engine steps back, hills and corners change its voice.
  ride.steady = Math.abs(speed - ride.speed) > 2.5 || car.air || car.stun > 0 || isBoosting(car) || speed < 5 ? 0 : ride.steady + dt;
  if (!ride.steady) ride.speed = speed;
  const calm = clamp(ride.steady - 2, 0, 1);
  const blip = state.countdown > 0 ? (state.countdown < 1.7 ? Math.abs(Math.sin(state.countdown * 7)) * 0.5 : Math.random() * 0.03) : 0; // on the start line
  const turning = revs(car, ride.gear) + blip + Math.sin(now * 1.7) * 0.012 - clamp(car.slope, -0.3, 0.3) * 0.22 - Math.abs(car.steer) * 0.05;
  const gas = blip > 0.1 ? 1 : car.stun > 0 ? 0.15 : ride.shift > 0 ? 0.35 : car.throttle > 0 || isBoosting(car) ? 1 : 0.45;
  to(ride.motor.source.playbackRate, 0.5 + turning, now, 0.04);
  to(ride.motor.dull.frequency, 420 + turning * 1500 + gas * 1300, now);
  to(ride.motor.gain.gain, (0.1 + gas * 0.12) * (1 - calm * 0.35) * (MOTORS[car.spec.name]?.volume ?? 1), now, 0.03);
  to(ride.wind.gain.gain, (speed / 46) ** 2 * (car.air ? 0.13 : 0.07), now);
  to(ride.wind.dull.frequency, 300 + speed * 14, now);
  const sliding = car.stun > 0 ? speed / 30 : speed > 22 ? clamp((Math.abs(car.steer) - 0.45) * 2, 0, 1) : 0;
  to(ride.skid.gain.gain, car.air ? 0 : clamp(sliding, 0, 1) * 0.16, now, 0.04);
  to(ride.skid.dull.frequency, 1050 + speed * 12, now);
  const edge = !car.route && !car.air && Math.abs(car.offset) > GRASS ? clamp(speed / 30, 0, 1) : 0;
  to(ride.edge.gain.gain, edge * (0.3 + 0.25 * Math.sin(car.progress * 2.2)), now, 0.012);
  hearRival(car, desk, now);
}
