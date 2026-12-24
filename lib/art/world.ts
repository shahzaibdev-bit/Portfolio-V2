import { at, H, land, W } from "@/lib/map";
import { calm, clamp, ease, stage } from "./stage";

const rad = Math.PI / 180, skins = { light: { dot: "#8d8d96", night: .36, text: "#3f3f46", halo: "#fafafb", warm: "255,176,64", line: "#00000038", blue: "#2563eb" }, dark: { dot: "#a2a2ac", night: .3, text: "#d4d4d8", halo: "#121214", warm: "255,190,80", line: "#ffffff3d", blue: "#5b8cff" } };
type Spot = { name: string; lon: number; lat: number; left?: boolean };
/** Where the sun is overhead right now. */
const sun = (d: Date) => { const day = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5; return { lon: (12 - d.getUTCHours() - d.getUTCMinutes() / 60) * 15, lat: -23.44 * Math.cos(((day + 10) * 2 * Math.PI) / 365) }; };

/** A dotted world with real daylight on it. Dots swell under the pointer, and picking a city sends a ripple out from home. */
export function world(cv: HTMLCanvasElement, theme: "light" | "dark", home: Spot) {
  let s = skins[theme], to: Spot | null = null, t = 9, px = -999, py = -999, near = 0, want = 0, font = "sans-serif", seen = false; const dots = land(), [hx, hy] = at(home.lon, home.lat);
  const frame = (g: CanvasRenderingContext2D, dt: number) => {
    const still = calm(), size = W / (cv.offsetWidth || W); t = still ? 9 : t + dt; near = still ? want : near + (want - near) * (1 - Math.exp(-dt * 11));
    const day = sun(new Date()), sl = Math.sin(day.lat * rad), cl = Math.cos(day.lat * rad), [sx, sy] = at(day.lon, day.lat);
    for (const x of [sx - W, sx, sx + W]) { const f = g.createRadialGradient(x, sy, 0, x, sy, 62); f.addColorStop(0, `rgba(${s.warm},.34)`); f.addColorStop(1, `rgba(${s.warm},0)`); g.fillStyle = f; g.fillRect(x - 62, sy - 62, 124, 124); }
    // The line between day and night
    g.beginPath(); for (let x = 0; x <= W; x += 3) { const lon = x * (360 / W) - 168, lat = Math.atan(-Math.cos((lon - day.lon) * rad) / Math.tan((Math.abs(day.lat) < .4 ? .4 : day.lat) * rad)) / rad, y = (78 - lat) * 1.4; if (x) g.lineTo(x, y); else g.moveTo(x, y); } g.strokeStyle = s.line; g.lineWidth = .8; g.setLineDash([1.5, 3]); g.stroke(); g.setLineDash([]);
    const ring = t * 210, moving = ring < 560;
    for (const d of dots) {
      const up = sl * Math.sin(d.lat * rad) + cl * Math.cos(d.lat * rad) * Math.cos((d.lon - day.lon) * rad), light = s.night + (1 - s.night) * clamp(up * 4 + .5); let hot = 0;
      if (near > .01) { const q = Math.hypot(d.x - px, d.y - py); if (q < 44) hot = near * Math.pow(1 - q / 44, 1.5); }
      if (moving) { const q = Math.abs(Math.hypot(d.x - hx, d.y - hy) - ring); if (q < 20) hot = Math.max(hot, (1 - q / 20) * .85 * clamp(1.25 - ring / 420)); }
      const r = .78 + hot * .95; g.globalAlpha = Math.max(light, hot); g.fillStyle = hot > .12 ? s.blue : s.dot; g.fillRect(d.x - r, d.y - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
    const tag = (q: Spot, x: number, y: number, a: number) => { g.globalAlpha = a; g.font = `600 ${9.2 * size}px ${font}`; g.letterSpacing = `${.7 * size}px`; g.textAlign = q.left ? "right" : "left"; g.textBaseline = "middle"; const tx = x + (q.left ? -8 : 8) * size, name = q.name.toUpperCase(); g.lineJoin = "round"; g.lineWidth = 3.4 * size; g.strokeStyle = s.halo; g.strokeText(name, tx, y); g.fillStyle = s.text; g.fillText(name, tx, y); g.letterSpacing = "0px"; g.globalAlpha = 1; };
    if (to) {
      const [x, y] = at(to.lon, to.lat), mx = (hx + x) / 2, my = Math.min(hy, y) - 12 - Math.abs(hx - x) * .2, p = ease((t - .12) / .95), on = (q: number) => [(1 - q) ** 2 * hx + 2 * q * (1 - q) * mx + q * q * x, (1 - q) ** 2 * hy + 2 * q * (1 - q) * my + q * q * y] as const;
      g.beginPath(); g.moveTo(hx, hy); for (let i = 1; i <= 40; i++) g.lineTo(...on((i / 40) * p)); g.strokeStyle = s.blue; g.lineWidth = 1.5; g.lineCap = "round"; g.stroke();
      if (near > .02 || t < 3.2) { const q = ((t * .55) % 1) * p, [ax, ay] = on(q); g.fillStyle = s.blue; g.globalAlpha = .25; g.beginPath(); g.arc(ax, ay, 5, 0, 7); g.fill(); g.globalAlpha = 1; g.beginPath(); g.arc(ax, ay, 2.1, 0, 7); g.fill(); }
      const a = clamp((t - .7) * 4); if (a) { g.globalAlpha = a; g.fillStyle = s.halo; g.beginPath(); g.arc(x, y, 4.4, 0, 7); g.fill(); g.fillStyle = s.text; g.beginPath(); g.arc(x, y, 2.7, 0, 7); g.fill(); tag(to, x, y, a); }
    }
    g.fillStyle = s.halo; g.beginPath(); g.arc(hx, hy, 5, 0, 7); g.fill(); g.fillStyle = s.blue; g.beginPath(); g.arc(hx, hy, 3.2, 0, 7); g.fill(); tag(home, hx, hy, 1);
    return !still && (moving || t < 3.2 || want > 0 || near > .01);
  };
  const art = stage(cv, W, H, frame, () => { seen = true; t = 0; }, { at: 750, full: () => { t = 1; near = 1; px = W / 2; py = H / 2; return () => { t = 9; near = 0; }; } });
  void document.fonts.ready.then(() => { font = getComputedStyle(document.body).fontFamily; art.go(); });
  return {
    stop: art.stop, go: art.go, skin: (n: "light" | "dark") => { theme = n; s = skins[n]; art.go(); },
    fly: (c: Spot | null) => { to = c; if (seen) t = 0; art.go(); },
    /** Pointer position from 0 to 1 on the map, or null when it leaves. */
    over: (x: number | null, y = 0) => { if (x === null) want = 0; else { want = 1; px = x * W; py = y * H; } art.go(); },
  };
}
