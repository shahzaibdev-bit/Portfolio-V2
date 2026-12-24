import { mark } from "@/components/keyboard/draw";
import type { CapSet } from "./rewards";

export type Card = { wpm: number; acc: number; secs: number; set: CapSet; name: string };
export const W = 1080, H = 1350;
const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
/** The site's address, once it has a public one. */
export const siteHost = () => (/^(localhost|127\.|192\.168\.|10\.|\[)/.test(location.hostname) ? "" : location.host);

/** Draws the high-score picture, in the colours of the keycaps that score wins. 4:5 fits Instagram, LinkedIn and WhatsApp. */
export async function drawCard({ wpm, acc, secs, set, name }: Card): Promise<Blob> {
  const css = getComputedStyle(document.documentElement), serif = css.getPropertyValue("--f-serif").trim(), sans = css.getPropertyValue("--f-sans").trim();
  const [kb] = await Promise.all([load(`/img/share/${set.id}.webp`), document.fonts.load(`400 100px ${serif}`, "0123"), document.fonts.load(`600 40px ${sans}`, "abc")]);
  const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!, m = 76;
  const mix = (a: string, b: string, p: number) => `color-mix(in oklab, ${a}, ${b} ${p}%)`;
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, mix(set.shell, "#000", 42)); sky.addColorStop(.62, mix(set.shell, set.glow, 12)); sky.addColorStop(1, mix(set.shell, "#000", 34)); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W * .56, 900, 40, W * .56, 900, 760); glow.addColorStop(0, mix(set.glow, "transparent", 52)); glow.addColorStop(1, "transparent"); g.fillStyle = glow; g.fillRect(0, 0, W, H);

  g.textBaseline = "alphabetic"; g.fillStyle = "#fff";
  g.save(); g.translate(m, 74); g.scale(2, 2); g.fill(new Path2D(mark)); g.restore();
  g.textAlign = "right"; g.font = `500 31px ${sans}`; g.globalAlpha = .72; g.fillText("3D keyboard typing test", W - m, 114); g.globalAlpha = 1; g.textAlign = "left";

  g.fillStyle = mix(set.glow, "#fff", 30); g.font = `600 52px ${sans}`; g.letterSpacing = "-1.5px"; g.fillText(name ? `${name}'s new high score` : "New high score", m, 252, W - m * 2);
  // The number fills the width it can, so 48 and 188 both look deliberate.
  let size = 640; g.letterSpacing = "0px"; const n = String(wpm); g.font = `400 ${size}px ${serif}`; while (g.measureText(n).width > 700) { size -= 10; g.font = `400 ${size}px ${serif}`; }
  const base = 298 + size * .7; g.fillStyle = "#fff"; const left = g.measureText(n).actualBoundingBoxLeft; g.fillText(n, m + left, base); const end = m + left + g.measureText(n).width;
  g.font = `400 124px ${serif}`; g.fillText("wpm", end + 26, base);

  const kw = 1190, kh = (kw * kb.height) / kb.width; g.drawImage(kb, W / 2 - kw / 2 + 34, 1002 - kh / 2, kw, kh);

  g.fillStyle = "#fff"; g.font = `600 36px ${sans}`; g.letterSpacing = "-.6px"; g.fillText(`${acc}% accuracy, ${Math.round(secs)} seconds`, m, H - 120);
  g.font = `500 33px ${sans}`; g.globalAlpha = .8; g.fillText(siteHost() ? `Can you beat it? ${siteHost()}` : "Can you beat it?", m, H - 74, 560); g.globalAlpha = 1;
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("no image"))), "image/png"));
}
