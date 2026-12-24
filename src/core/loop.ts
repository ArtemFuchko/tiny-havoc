/** `dt` is capped at 40 ms so a slow frame can't teleport cars; `real` is for clocks such as the countdown. */
export function startLoop(step: (dt: number, real: number) => void): void {
  let last = performance.now();
  const tick = (t: number): void => {
    const real = Math.min(Math.max(t - last, 0) / 1000, 0.5);
    last = t;
    step(Math.min(real, 0.04), real);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
