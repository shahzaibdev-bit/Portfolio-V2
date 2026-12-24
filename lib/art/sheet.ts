import { mark, markWidth } from "@/components/keyboard/draw";
import { blurred, C, clamp, cross, ease, poly, Spring, stage, type Pt } from "./stage";

/* How I work: one sheet of paper that starts as the scope, bends into the build and ends live, with a block for each of the four steps. */
export const SW = 660, SH = 400;
const B = 186, L = 404, ox = 412, oy = 66, tall = [14, 45, 82, 120], t0 = 266, t1 = 293;
const skins = {
  light: { paper: ["#fbfaf7", "#f1efea"], under: "#d9d6cf", edge: "#bdb9b0", ink: "#8f8b83", faint: "#cfccc4", dark: "#33312d", shade: "40,36,28", lift: .17, lit: "255,255,255", ground: "#4a443830", guide: "#00000030", top: "#fffefb", left: "#e9e6df", right: "#d2cec5", line: "#b9b5ab", b: ["#a9cbff", "#74a9fb", "#3f7df0", "#8bb8ff"], tick: "#2563eb" },
  dark: { paper: ["#2b2b2f", "#212124"], under: "#0c0c0e", edge: "#5b5b63", ink: "#93939c", faint: "#45454c", dark: "#f1f1f3", shade: "0,0,0", lift: .5, lit: "255,255,255", ground: "#000000b0", guide: "#ffffff2e", top: "#4c4c52", left: "#35353a", right: "#232327", line: "#66666f", b: ["#9cc4ff", "#5e98f7", "#2456c4", "#b7d3ff"], tick: "#6ea0ff" },
};
const P = (w: number, t: number, z = 0): Pt => [ox + (w - t) * C, oy + (w + t) * .5 - z];
const hump = (x: number) => (Math.abs(x) < 1 ? (Math.cos(Math.PI * x) + 1) / 2 : 0);

export function sheet(cv: HTMLCanvasElement, theme: "light" | "dark") {
  let s = skins[theme], fonts = "sans-serif", roll = 0, wave = 2, inside = false;
  const amp = new Spring(0, 0, 90, 13), crest = new Spring(184, 184, 120, 17), tick = new Spring(0, 0, 60, 14), bars = tall.map((_, i) => new Spring(0, 0, 150 + i * 4, 15)), lamp = tall.map((_, i) => new Spring(i === 3 ? 1 : 0, i === 3 ? 1 : 0, 160, 24)), tex = document.createElement("canvas");
  let started = false, stood = false, hold: number[] = [];

  const print = (k: number) => {
    const q = Math.min(3, k * 1.15), g = tex.getContext("2d")!; if (tex.width !== Math.ceil(B * q)) { tex.width = Math.ceil(B * q); tex.height = Math.ceil(L * q); }
    g.setTransform(q, 0, 0, q, 0, 0); const f = g.createLinearGradient(0, 0, B, L * .4); f.addColorStop(0, s.paper[0]); f.addColorStop(1, s.paper[1]); g.fillStyle = f; g.fillRect(0, 0, B, L);
    const rule = (x: number, y: number, w: number, c = s.faint, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, word = (t: string, x: number, y: number, c = s.ink) => { g.fillStyle = c; g.font = `600 9px ${fonts}`; g.letterSpacing = "1.6px"; g.fillText(t, x, y); g.letterSpacing = "0px"; };
    rule(9, 0, .8, s.faint, L); rule(B - 9.8, 0, .8, s.faint, L);
    // Scope
    const bar = g.createLinearGradient(20, 0, 104, 0); bar.addColorStop(0, "#5b9bff"); bar.addColorStop(1, "#1f5fe6"); g.fillStyle = bar; g.fillRect(20, 16, 84, 11); word("SCOPE", 122, 25, s.dark);
    [128, 142, 110, 134, 92, 120].forEach((w, i) => rule(20, 40 + i * 7.5, w, s.ink, .9));
    // Build
    word("BUILD", 92, 197, s.dark); [0, 1, 2].forEach((i) => rule(34, 211 + i * 15, 102 - i * 9, s.ink, .9));
    g.strokeStyle = s.tick; g.lineWidth = 2.6; g.lineCap = "round"; g.lineJoin = "round";
    [0, 1, 2].forEach((i) => { const p = clamp(tick.x * 1.8 - i * .4); if (p <= 0) return; const x = 149, y = 211 + i * 15, a = clamp(p * 2.6), b = clamp((p - .38) / .62); g.beginPath(); g.moveTo(x, y - 1); g.lineTo(x + 5 * a, y - 1 + 5.5 * a); if (b) g.lineTo(x + 5 + 12 * b, y + 4.5 - 12 * b); g.stroke(); });
    // The steps, then live
    rule(9, 254, B - 18); g.textAlign = "center"; tall.forEach((_, i) => { g.fillStyle = lamp[i].x > .5 ? s.tick : s.ink; g.font = `600 9.5px ${fonts}`; g.fillText(`0${i + 1}`, 30.5 + i * 42, 307); }); g.textAlign = "left"; rule(9, 316, B - 18);
    g.save(); g.translate(20, 335); g.scale(1.42, 1.42); g.fillStyle = s.dark; g.fill(new Path2D(mark)); g.restore();
    word("LIVE", 28 + markWidth * 1.42 + 12, 346, s.dark); g.fillStyle = "#22c55e"; g.beginPath(); g.arc(150, 342.6, 3, 0, 7); g.fill(); [70, 52, 62].forEach((w, i) => rule(100, 356 + i * 7, w, s.ink, .9));
  };

  const frame = (g: CanvasRenderingContext2D, dt: number, k: number) => {
    let busy = [amp, crest, tick, ...bars, ...lamp].map((q) => q.step(dt)).some(Boolean);
    if (started && roll < 1) { roll = Math.min(1, roll + dt / 1.05); busy = true; } if (wave < 1.25) { wave += dt * 1.15; busy = true; }
    print(k); const len = L * ease(roll), c = crest.x, a = amp.x;
    const h = (t: number) => a * hump((t - c) / 82) + a * .27 * hump((t - 66) / 66) + (wave < 1.25 ? 13 * hump((t - wave * 250) / 60) : 0) * clamp((262 - t) / 40);

    // Drafting lines on the desk
    g.strokeStyle = s.guide; g.lineWidth = 1; g.setLineDash([1, 3.5]); g.lineCap = "round"; g.beginPath();
    for (const [p, q] of [[P(-54, 0), P(B + 70, 0)], [P(-60, L), P(B + 60, L)], [P(0, -52), P(0, L + 60)], [P(B, -60), P(B, L + 54)]] as [Pt, Pt][]) { g.moveTo(...p); g.lineTo(...q); } g.stroke(); g.setLineDash([]);
    for (const p of [P(-30, 0), P(B + 34, 0), P(0, L + 34), P(B, L + 30), P(-34, L)]) cross(g, p[0], p[1], 5);
    if (started && !stood && len > t1 + 20) { stood = true; grow(); }
    if (len < 2) return busy;

    // Its shadow on the desk, darkest where the paper is highest
    blurred(g, k, 12, s.ground, () => poly(g, [P(2, 4), P(B + 3, 4), P(B + 3, len), P(2, len)]));
    const n = 126, d = len / n, sx = tex.width / B, sy = tex.height / L;
    { const e: Pt[] = []; for (let i = 0; i <= n; i++) e.push(P(B, i * d, h(i * d))); for (let i = n; i >= 0; i--) e.push(P(B, i * d)); poly(g, e); const f = g.createLinearGradient(P(B, L * .75)[0], 0, P(B, 0)[0], 0); f.addColorStop(0, `rgba(${s.shade},${s.lift * .8})`); f.addColorStop(1, `rgba(${s.shade},${s.lift * 1.7})`); g.fillStyle = f; g.fill(); }
    for (let i = 0; i < n; i++) {
      const t = i * d, z = h(t), z2 = h(t + d), up = (z2 - z) / d, over = Math.min(d * 1.1, L - t - d) * (i < n - 1 ? 1 : 0), A = P(0, t, z), Bk = P(B, t, z), Bn = P(B, t + d, z2), An = P(0, t + d, z2);
      if (up >= .5) { g.fillStyle = s.under; poly(g, [A, Bk, Bn, An]); g.fill(); g.strokeStyle = s.under; g.lineWidth = .6; g.stroke(); }
      else {
        g.save(); g.transform(C, .5, -C, .5 - up, A[0], A[1]); g.drawImage(tex, 0, t * sy, B * sx, (d + over) * sy, 0, 0, B, d + over);
        const v = up > 0 ? s.lift * Math.min(1, up * 1.7) : 0; if (v > .004) { g.fillStyle = `rgba(${s.shade},${v})`; g.fillRect(0, 0, B, d + .15); }
        const lit = up < 0 ? Math.min(1, -up * 1.1) * (theme === "dark" ? .1 : .5) : 0; if (lit > .004) { g.fillStyle = `rgba(${s.lit},${lit})`; g.fillRect(0, 0, B, d + .15); } g.restore();
      }
      g.strokeStyle = s.edge; g.lineWidth = .9; g.beginPath(); g.moveTo(...A); g.lineTo(...An); g.moveTo(...Bk); g.lineTo(...Bn); if (!i) { g.moveTo(...A); g.lineTo(...Bk); } if (i === n - 1) { g.moveTo(...An); g.lineTo(...Bn); } g.stroke();
    }

    // A block for each step. The one you are on turns blue.
    bars.forEach((b, i) => {
      const H = tall[i] * b.x; if (H < .5) return; const w0 = 17 + i * 42, w1 = w0 + 27, on = lamp[i].x;
      blurred(g, k, 5, theme === "dark" ? "#000000d0" : on > .5 ? "#1d4ed85c" : "#4a443852", () => poly(g, [P(w0, t0), P(w1 + 9, t0 + 1), P(w1 + 12, t1), P(w0 + 4, t1 + 3)]));
      const face = (p: Pt[], hi: string, lo: string) => { const ys = p.map((q) => q[1]), f = g.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys)); f.addColorStop(0, hi); f.addColorStop(1, lo); g.fillStyle = f; poly(g, p); g.fill(); };
      const left = [P(w0, t1, H), P(w1, t1, H), P(w1, t1), P(w0, t1)], right = [P(w1, t1, H), P(w1, t0, H), P(w1, t0), P(w1, t1)], top = [P(w0, t0, H), P(w1, t0, H), P(w1, t1, H), P(w0, t1, H)];
      face(left, s.left, s.left); face(right, s.right, s.right); face(top, s.top, s.top);
      if (on > .01) { g.globalAlpha = Math.min(1, on); face(left, s.b[0], s.b[1]); face(right, s.b[1], s.b[2]); face(top, s.b[3], s.b[0]); g.globalAlpha = 1; }
      g.lineJoin = "round"; g.lineWidth = .8; g.strokeStyle = on > .5 ? s.b[3] : s.line; for (const q of [left, right, top]) { poly(g, q); g.stroke(); }
      g.strokeStyle = on > .5 ? "#ffffffc0" : theme === "dark" ? "#ffffff38" : "#ffffff"; g.lineWidth = 1; g.beginPath(); g.moveTo(...P(w0 + 1, t1, H)); g.lineTo(...P(w1, t1, H)); g.lineTo(...P(w1, t0 + 1, H)); g.stroke();
    });
    return busy;
  };
  const grow = (wait = 0, gap = 70) => { hold.forEach(clearTimeout); hold = bars.map((b, i) => window.setTimeout(() => { b.to = 1; art.go(); }, wait + i * gap)); };
  const light = (n: number) => lamp.forEach((q, i) => { q.to = i === n ? 1 : 0; });
  const art = stage(cv, SW, SH, frame, () => { started = true; amp.to = 58; }, { at: 350, full: () => { roll = 1; amp.x = 58; tick.x = 1; bars.forEach((b) => { b.x = 1; }); return () => { roll = amp.x = tick.x = 0; bars.forEach((b) => { b.x = 0; }); }; } });
  const names = () => { fonts = getComputedStyle(document.body).fontFamily; art.go(); }; names(); void document.fonts.ready.then(names);
  return {
    stop: () => { hold.forEach(clearTimeout); art.stop(); },
    skin: (t: "light" | "dark") => { theme = t; s = skins[t]; art.go(); },
    /** The bend follows the pointer. x runs from 0 to 1 across the card. */
    over: (x: number) => { if (!inside) { inside = true; wave = -.2; tick.to = 1; amp.to = 72; bars.forEach((b) => { b.to = .45; }); grow(120, 60); } crest.to = 186 - (clamp(x) - .5) * 40; light(Math.min(3, Math.floor(clamp(x) * 4))); art.go(); },
    out: () => { inside = false; tick.to = 0; amp.to = 58; crest.to = 184; light(3); art.go(); },
  };
}
