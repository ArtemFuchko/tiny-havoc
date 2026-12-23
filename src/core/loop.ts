let last = 0;
let active = false;

/** Fixed-cap delta loop: dt never exceeds 33 ms so a background tab can't teleport cars. */
export function startLoop(step: (dt: number) => void): void {
  active = true;
  last = performance.now();
  const tick = (t: number): void => {
    if (!active) return;
    const dt = Math.min((t - last) / 1000, 0.033);
    last = t;
    step(dt);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function stopLoop(): void {
  active = false;
}
