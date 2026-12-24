import { rng } from "./print";
/** The wall is a landscape: gentle hills in a wide bowl, with prints spiralling out from the middle. */
export const height = (x: number, y: number) => { const d = x * x + y * y; return 1.05 * Math.sin(x * .46 + 1) * Math.cos(y * .5) + .38 * Math.sin(x * .9 - y * .62) + (.05 * d) / (1 + Math.sqrt(d) * .16); };
export type Spot = { x: number; y: number; z: number; nx: number; ny: number; rot: number; size: number };
export function spot(i: number): Spot {
  let q = 0, r = 0;
  if (i > 0) { let ring = 1, left = i - 1; while (left >= ring * 6) { left -= ring * 6; ring++; } const dirs = [[-1, 1], [-1, 0], [0, -1], [1, -1], [1, 0], [0, 1]]; q = ring; r = 0; for (let s = 0; s < 6; s++) for (let k = 0; k < ring && left > 0; k++, left--) { q += dirs[s][0]; r += dirs[s][1]; } }
  const f = rng(i * 7919 + 13), x = (q + r / 2) * 1.2 + (f() - .5) * .2, y = -r * 1.44 + (f() - .5) * .16, e = .05;
  return { x, y, z: height(x, y), nx: (height(x - e, y) - height(x + e, y)) / (2 * e), ny: (height(x, y - e) - height(x, y + e)) / (2 * e), rot: i ? (f() - .5) * .75 : -.1, size: i ? .9 + f() * .16 : 1.16 };
}
/** Fill whole rings, with at least two empty rings beyond the last signature. */
export const total = (signed: number) => { let ring = 0; while (1 + 3 * ring * (ring + 1) < signed) ring++; const n = Math.max(8, ring + 2); return 1 + 3 * n * (n + 1); };
