import { afterIntro } from "@/lib/intro";

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };

/** A value on a spring. step() returns true while it is still moving. */
export class Spring {
  v = 0;
  constructor(public x: number, public to = x, public k = 170, public c = 20) {}
  step(dt: number) {
    if (calm()) { this.x = this.to; this.v = 0; return false; }
    for (let i = 0; i < 2; i++) { this.v += ((this.to - this.x) * this.k - this.v * this.c) * (dt / 2); this.x += this.v * (dt / 2); }
    if (Math.abs(this.to - this.x) < .0015 && Math.abs(this.v) < .01) { this.x = this.to; this.v = 0; return false; }
    return true;
  }
}

/** Redraws a canvas only while something on it moves and it is on screen. `frame` returns true to keep going, `seen` runs once when it first comes into view.
 * `warm` puts the drawing in its busiest state and returns a way back: drawn once unseen after the opening, so the graphics card has it ready and scrolling to it doesn't stall. */
export function stage(cv: HTMLCanvasElement, W: number, H: number, frame: (g: CanvasRenderingContext2D, dt: number, k: number, now: number) => boolean, seen: () => void, warm: { at: number; full: () => () => void }) {
  const g = cv.getContext("2d")!; let raf = 0, last = 0, on = false, k = 1, begun = false;
  const draw = (now: number) => { raf = 0; const gap = (now - last) / 1000, dt = gap > .1 || gap <= 0 ? 1 / 60 : Math.min(gap, .034); last = now; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); if (frame(g, dt, k, now)) go(); };
  const go = () => { if (!raf && on) raf = requestAnimationFrame(draw); };
  const size = () => { k = clamp((devicePixelRatio * (cv.offsetWidth || W)) / W, 1.25, 2.5); const w = Math.round(W * k), h = Math.round(H * k); if (w !== cv.width || h !== cv.height) { cv.width = w; cv.height = h; go(); } };
  const ro = new ResizeObserver(size); ro.observe(cv); size();
  const near = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) go(); else { cancelAnimationFrame(raf); raf = 0; } }, { rootMargin: "160px" }); near.observe(cv);
  const first = new IntersectionObserver(([e]) => { if (e.isIntersecting) { first.disconnect(); begun = true; seen(); go(); } }, { threshold: .45 }); first.observe(cv);
  const cold = afterIntro(() => { if (begun) return; const back = warm.full(); g.setTransform(k, 0, 0, k, 0, 0); frame(g, 0, k, performance.now()); back();
    // Taking a copy makes the browser really draw it. Cleared straight away, it would be skipped.
    void createImageBitmap(cv).then((b) => { b.close(); if (!begun) { g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); } go(); }, go); }, warm.at);
  return { go, stop: () => { cold(); cancelAnimationFrame(raf); on = false; ro.disconnect(); near.disconnect(); first.disconnect(); } };
}

/* Isometric drawing. x runs down to the right, y down to the left, z up. */
export const C = Math.cos(Math.PI / 6);
export type Pt = [number, number];
export const poly = (g: CanvasRenderingContext2D, p: Pt[]) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
/** A blurred shape on its own, for soft shadows and glows. */
export function blurred(g: CanvasRenderingContext2D, k: number, blur: number, color: string, path: () => void, stroke = 0) {
  g.save(); g.shadowColor = color; g.shadowBlur = blur * k; g.shadowOffsetX = 4000 * k; g.translate(-4000, 0); path(); g.fillStyle = g.strokeStyle = "#000"; if (stroke) { g.lineWidth = stroke; g.stroke(); } else g.fill(); g.restore();
}
/** A small x with dotted lines through it, like a drafting mark. */
export function cross(g: CanvasRenderingContext2D, x: number, y: number, s = 5) { g.beginPath(); g.moveTo(x - s, y - s * .58); g.lineTo(x + s, y + s * .58); g.moveTo(x + s, y - s * .58); g.lineTo(x - s, y + s * .58); g.stroke(); }
