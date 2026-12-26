/** How fast everybody is. A track says it (`pace` of its plan), 1 where nothing is said; `?speed=1.4` in the address is a trial, only for us. */
const asked = typeof location === 'undefined' ? NaN : Number(new URLSearchParams(location.search).get('speed') ?? NaN);
/** `closer` 0 to 1: how much closer and lower the camera of a fast track stands. */
export const pace = { now: 1, closer: 0 };
export function setPace(own = 1): void {
  pace.now = asked >= 0.5 && asked <= 2.5 ? asked : own;
  pace.closer = Math.min(1, Math.max(0, pace.now - 1) / 0.4);
}
