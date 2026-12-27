/** How fast everybody is: a track says it (`pace` of its plan), 1 where nothing is said. `closer` 0 to 1: how much closer and lower the camera of a fast track stands. */
export const pace = { now: 1, closer: 0 };
export function setPace(own = 1): void {
  pace.now = own;
  pace.closer = Math.min(1, Math.max(0, pace.now - 1) / 0.4);
}
