/** Draws thumbprint patterns from a number. They are generated art, not anyone's real fingerprint. */
export function rng(seed: number) { let s = (seed >>> 0) || 1; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Returns ink strength 0..1 at (x, y), each running -1..1 across the thumb. */
export function pattern(seed: number) {
  const r = rng(seed), cx = (r() - .5) * .26, cy = -.12 + (r() - .5) * .2, arms = Math.floor(r() * 4) - 1, freq = 21 + r() * 5, lean = (r() - .5) * .5, loop = r() < .6 ? .55 + r() * .5 : 0;
  // A whole number of spiral arms keeps the ridges joined where the angle wraps round.
  const w = Array.from({ length: 5 }, () => [1.2 + r() * 2.6, 1.2 + r() * 2.6, r() * 6.3, .02 + r() * .035]);
  const p = Array.from({ length: 6 }, () => [4 + r() * 9, 4 + r() * 9, r() * 6.3]);
  return (x: number, y: number) => {
    const edge = 1 - Math.pow(Math.abs(x) * 1.03, 2.5) - Math.pow(Math.abs(y) * 1.02, 2.7);
    if (edge <= 0) return 0;
    let dx = x - cx, dy = (y - cy) * 1.22; for (const [a, b, c, m] of w) { dx += Math.sin(y * a + c) * m; dy += Math.cos(x * b + c) * m; }
    const rad = Math.hypot(dx, dy), ang = Math.atan2(dy, dx);
    const whorl = rad + Math.sin(ang - lean * 3) * .05 + (ang * arms) / (freq * 2.05), arch = Math.hypot(dx * (.62 - loop * .3), Math.max(0, -dy + .35)) + Math.max(0, dy - .1) * .1 + Math.abs(dx + lean * dy) * loop * .5;
    const k = smooth(.12, .85, dy), d = whorl * (1 - k) + (arch + .42 - dy * .5) * k;
    let grain = 0; for (const [a, b, c] of p) grain += Math.sin(x * a * 2.1 + y * b + c) * Math.cos(y * a * 1.7 - x * b + c * 2);
    const ridge = smooth(-.28 + grain * .05, .42 + grain * .05, Math.sin(d * freq * 2.05));
    return ridge * smooth(0, .2, edge) * Math.min(1, .8 + grain * .07);
  };
}
const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

const cache = new Map<string, string>();
/** A transparent PNG used as a CSS mask, so prints follow the theme's ink colour. */
export function printMask(seed: number, h = 200) {
  const id = seed + ":" + h, hit = cache.get(id); if (hit) return hit;
  const w = Math.round(h * .74), c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d")!, img = g.createImageData(w, h), f = pattern(seed);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) img.data[(y * w + x) * 4 + 3] = 255 * f((x + .5) / w * 2 - 1, (y + .5) / h * 2 - 1);
  g.putImageData(img, 0, 0); const url = c.toDataURL(); cache.set(id, url); return url;
}
