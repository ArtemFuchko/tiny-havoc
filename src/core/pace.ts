/** A trial, only for us: `?speed=1.4` makes everybody that much faster and brings the camera closer to the road. Without it nothing changes. */
const asked = typeof location === 'undefined' ? 1 : Number(new URLSearchParams(location.search).get('speed'));
export const PACE = asked >= 0.5 && asked <= 2.5 ? asked : 1;
/** 0 to 1: how much closer and lower the camera of the trial stands. */
export const CLOSER = Math.min(1, Math.max(0, PACE - 1) / 0.4);
