// Divide long touch events so the player cannot skip nearby collectibles.
export function forEachTouchStep(dx, dy, move, stepSize = 12) {
  const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / stepSize);
  for (let i = 0; i < steps; i++) {
    if (move(dx / steps, dy / steps) === false) break;
  }
}
