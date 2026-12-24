import { mark, markWidth } from "@/components/keyboard/draw";
import { blurred, C, cross, lerp, Spring, stage, type Pt } from "./stage";

/* What you get: four parts of a system, closed up as one device. Opening it lifts them apart. */
export const CW = 470, CH = 306, layers = 4;
const cx = CW / 2;
/** Closed and open size, height and thickness, from the bottom part to the top. */
const shut = [[70, 0, 10], [70, 12.5, 9], [63.5, 25, 17], [40, 42, 5]], opened = [[36, 0, 10], [36, 35, 10], [36, 70, 10], [36, 105, 10]];
/** Where a part's middle sits when open, measured up from the bottom of the canvas. */
export const labelY = (i: number) => CH - (242 - opened[i][1] - 5);
const skins = {
  light: { top: ["#ffffff", "#f1efeb"], side: ["#b9b5ab", "#e8e5de", "#fdfcfa", "#d6d2c9", "#a8a399"], rim: "#ffffff", line: "#c8c4ba", ring: "#dcd9d1", port: "#8f8b83", shadow: "#3d382c66", guide: "#00000030", glow: "#2f74ff", seam: ["#6ba2ff", "#1f66ff", "#6ba2ff"], logo: ["#77adff", "#1f5fe6"], deep: "#1a47ad" },
  dark: { top: ["#3a3a3f", "#232327"], side: ["#0c0c0e", "#29292d", "#5c5c64", "#1c1c1f", "#08080a"], rim: "#8a8a94", line: "#4d4d54", ring: "#4b4b52", port: "#77777f", shadow: "#000000e6", guide: "#ffffff2b", glow: "#4c8dff", seam: ["#4f8dfa", "#a9cbff", "#4f8dfa"], logo: ["#a9ccff", "#4583f5"], deep: "#1c3f8c" },
};

export function chip(cv: HTMLCanvasElement, theme: "light" | "dark") {
  let s = skins[theme], pick = 1, isOpen = false;
  const open = Array.from({ length: layers }, (_, i) => new Spring(0, 0, 150 + i * 14, 17)), glow = Array.from({ length: layers }, (_, i) => new Spring(i === 1 ? 1 : 0, i === 1 ? 1 : 0, 190, 26)), born = new Spring(0, 0, 80, 14), bob = new Spring(0, 0, 60, 9);
  const frame = (g: CanvasRenderingContext2D, dt: number, k: number) => {
    const busy = [...open, ...glow, born, bob].map((q) => q.step(dt)).some(Boolean), o = open[0].x, cy = lerp(212, 242, o);
    const at = (u: number, v: number, z: number): Pt => [cx + (u - v) * C, cy + (u + v) * .5 - z];
    const outline = (h: number, z: number): Pt[] => { const r = h * .27, m = h - r, p: Pt[] = []; for (const [a, b, q] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 10; i++) { const t = (q + i / 10) * Math.PI / 2; p.push(at(a * m + Math.cos(t) * r, b * m + Math.sin(t) * r, z)); } return p; };
    const trace = (p: Pt[], from = 0, to = p.length, first = true) => { for (let i = from; i < to; i++) { const q = p[(i + p.length) % p.length]; if (first && i === from) g.moveTo(...q); else g.lineTo(...q); } };
    /** The part of the outline that faces you, from the left corner round the front to the right one. */
    const front = (p: Pt[]) => { let l = 0, r = 0; p.forEach((q, i) => { if (q[0] < p[l][0]) l = i; if (q[0] > p[r][0]) r = i; }); const out: Pt[] = []; for (let i = r; ; i = (i + 1) % p.length) { out.push(p[i]); if (i === l) break; } return out; };
    const band = (h: number, a: number, b: number) => { const lo = front(outline(h, a)), hi = front(outline(h, b)).reverse(); g.beginPath(); trace(lo); trace(hi, 0, hi.length, false); g.closePath(); };

    g.strokeStyle = s.guide; g.lineWidth = 1; g.lineCap = "round"; g.setLineDash([1, 3.5]); g.beginPath(); const R = lerp(94, 62, o);
    for (const [a, b] of [[at(-R, 0, 0), at(R, 0, 0)], [at(0, -R, 0), at(0, R, 0)]]) { g.moveTo(a[0] - (cx - a[0]) * .25, a[1] - (cy - a[1]) * .25); g.lineTo(b[0] + (b[0] - cx) * .25, b[1] + (b[1] - cy) * .25); } g.stroke(); g.setLineDash([]);
    for (const [u, v] of [[-R, 0], [R, 0], [0, -R], [0, R]]) { const q = at(u, v, 0); cross(g, q[0], q[1], 4.5); }
    const big = lerp(shut[0][0], opened[0][0], o);
    blurred(g, k, lerp(15, 11, o), s.shadow, () => { g.beginPath(); trace(outline(big * 1.03, -7)); g.closePath(); });

    for (let i = 0; i < layers; i++) {
      const q = open[i].x, rise = (1 - born.x) * (10 + i * 15), h = lerp(shut[i][0], opened[i][0], q), z = lerp(shut[i][1], opened[i][1], q) + rise + bob.x * i * 2.2, th = lerp(shut[i][2], opened[i][2], q), lit = glow[i].x, top = outline(h, z + th), x0 = cx - h * 1.6, x1 = cx + h * 1.6;
      if (i) { g.save(); g.beginPath(); trace(outline(lerp(shut[i - 1][0], opened[i - 1][0], q), lerp(shut[i - 1][1], opened[i - 1][1], q) + lerp(shut[i - 1][2], opened[i - 1][2], q) + (1 - born.x) * (10 + (i - 1) * 15) + bob.x * (i - 1) * 2.2)); g.clip(); blurred(g, k, lerp(4, 9, q), theme === "dark" ? "#000000d9" : "#3d382c61", () => { g.beginPath(); trace(outline(h, z - lerp(3, 22, q))); g.closePath(); }); g.restore(); }
      const f = g.createLinearGradient(x0, 0, x1, 0); [.02, .16, .5, .84, .98].forEach((p, n) => f.addColorStop(p, s.side[n])); f.addColorStop(.44, s.side[1]); f.addColorStop(.56, s.side[3]);
      band(h, z, z + th); g.fillStyle = f; g.fill(); g.strokeStyle = s.line; g.lineWidth = .7; g.stroke();
      // Ports and lights along the two sides you can see
      const slot = (left: boolean, a: number, w: number, tall: number, c: string) => { const e = h * .7, [x, y] = left ? at(lerp(-e, e, a), h, z + th * .5) : at(h, lerp(e, -e, a), z + th * .5); g.save(); if (left) g.transform(C, .5, 0, 1, x, y); else g.transform(C, -.5, 0, 1, x, y); g.fillStyle = c; g.beginPath(); g.roundRect(-w / 2, -tall / 2, w, tall, tall / 2); g.fill(); g.restore(); };
      const big3 = i === 2 ? 1 - q : 0;
      if (i < 3) { slot(true, .1, 3, 2.4, lit > .5 ? s.glow : s.port); slot(true, .2, 2.2, 2.2, s.port); slot(true, .28, 2.2, 2.2, s.port); slot(true, .62, 12 + big3 * 5, 2.4 + big3 * 2, s.port); slot(false, .3, 11 + big3 * 5, 2.2 + big3 * 2, s.port); slot(false, .72, 3, 2.2, s.port); slot(false, .82, 3, 2.2, s.port); }
      if (lit > .01) { // The light that runs round the part you're looking at
        g.save(); g.globalAlpha = Math.min(1, lit); const m = z + th * lerp(.42, .3, q), w = lerp(4, 3, q);
        blurred(g, k, 7, s.glow, () => { band(h, m - .6, m + w + .6); }); const e = g.createLinearGradient(x0, 0, x1, 0); e.addColorStop(.1, s.seam[0]); e.addColorStop(.5, s.seam[1]); e.addColorStop(.9, s.seam[2]); band(h, m, m + w); g.fillStyle = e; g.fill(); g.restore();
      }
      const t = g.createLinearGradient(cx - h, cy - z - th - h, cx + h * .6, cy - z - th + h); t.addColorStop(0, s.top[0]); t.addColorStop(1, s.top[1]); g.beginPath(); trace(top); g.closePath(); g.fillStyle = t; g.fill(); g.strokeStyle = s.line; g.lineWidth = .8; g.stroke();
      const lip = front(outline(h - .9, z + th)); g.beginPath(); trace(lip); g.strokeStyle = s.rim; g.globalAlpha = theme === "dark" ? .55 : 1; g.lineWidth = 1.2; g.stroke(); g.globalAlpha = 1;
      g.beginPath(); trace(outline(h * .88, z + th)); g.closePath(); g.strokeStyle = s.ring; g.lineWidth = .8; g.stroke();
      if (i === 2 && q < .9) { g.globalAlpha = 1 - q; for (const [u, v] of [[-.74, 0], [.74, 0], [0, -.74], [0, .74]]) { const [x, y] = at(u * h, v * h, z + th); g.beginPath(); g.ellipse(x, y, 2.6, 1.5, 0, 0, 7); g.fillStyle = s.ring; g.fill(); } g.globalAlpha = 1; }
      if (i === 3) {
        const n = lerp(1.02, .92, q), deep = 4.5; for (let d = 0; d <= deep; d += .5) { const y = cy - z - th - d, last = d >= deep; g.save(); g.translate(cx, y); g.transform(n, 0, 0, n * .66, 0, 0); g.translate(-markWidth / 2, -14); if (!d) { g.shadowColor = s.glow; g.shadowBlur = 9 * k; } if (last) { const e = g.createLinearGradient(0, 0, markWidth, 28); e.addColorStop(0, s.logo[0]); e.addColorStop(1, s.logo[1]); g.fillStyle = e; } else g.fillStyle = s.deep; g.fill(new Path2D(mark)); g.restore(); }
      }
    }
    return busy;
  };
  const aim = () => glow.forEach((q, i) => { q.to = i === (isOpen ? pick : 1) ? 1 : 0; });
  const art = stage(cv, CW, CH, frame, () => { born.to = 1; }, { at: 550, full: () => { open.forEach((q) => { q.x = .5; }); return () => open.forEach((q) => { q.x = 0; }); } });
  return {
    stop: art.stop, skin: (t: "light" | "dark") => { theme = t; s = skins[t]; art.go(); },
    open: (v: boolean) => { isOpen = v; open.forEach((q) => { q.to = v ? 1 : 0; }); if (v) bob.v = 9; aim(); art.go(); },
    pick: (i: number) => { pick = i; aim(); art.go(); },
  };
}
