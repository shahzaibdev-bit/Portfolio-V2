import { useCallback } from "react";
import type { CapSet } from "@/lib/rewards";
import type { Cap, Draw } from "./Caps";
import { keys } from "./layout";

const at = new Map(keys.map((k) => [k.code, k]));
const arrows: Record<string, number> = { up: 0, right: 90, down: 180, left: 270 };
/** The SA monogram, 47.8 wide and 28 tall. Every cut follows the slant of the A. */
export const mark = "M31.6 0H8.2A8.2 8.2 0 0 0 8.2 16.4H13.4A3.5 3.5 0 0 1 13.4 23.4H2.3L0 28H13.4A8.1 8.1 0 0 0 18.51 26.19L21.49 20.21A8.1 8.1 0 0 0 13.4 11.8H8.2A3.6 3.6 0 0 1 8.2 4.6H29.3ZM33.8 0L47.8 28H42.6L33.8 10.4L25.0 28H19.8Z", markWidth = 47.8;
/** The width of a cap's flat top compared with a one-unit cap. */
export const topRatio = (w: number) => (w - .325) / .695;

export function useDraw(set: CapSet): Draw {
  return useCallback((g: CanvasRenderingContext2D, cap: Cap, s: number) => {
    const k = at.get(cap.id)!, bg = set[k.kind], ink = k.kind === "accent" ? set.accentInk : k.kind === "mod" ? set.modInk : set.ink, fam = getComputedStyle(document.body).fontFamily;
    g.fillStyle = bg; g.fillRect(0, 0, s, s); if (!k.label) return;
    const u = s / 224; g.fillStyle = g.strokeStyle = ink; g.translate(s / 2, s / 2); g.scale(u / topRatio(k.w), u); g.textBaseline = "middle"; g.textAlign = "center"; g.lineCap = g.lineJoin = "round"; g.lineWidth = 11;
    if (k.label in arrows) { g.rotate((arrows[k.label] * Math.PI) / 180); g.beginPath(); g.moveTo(-30, 14); g.lineTo(0, -16); g.lineTo(30, 14); g.stroke(); return; }
    if (k.label === "theme") { g.beginPath(); g.arc(0, 0, 19, 0, 7); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; g.moveTo(Math.cos(a) * 38, Math.sin(a) * 38); g.lineTo(Math.cos(a) * 51, Math.sin(a) * 51); } g.stroke(); return; }
    if (k.label === "music") { g.beginPath(); g.moveTo(-18, 34); g.lineTo(-18, -36); g.lineTo(36, -46); g.lineTo(36, 24); g.stroke(); g.beginPath(); g.arc(-32, 34, 15, 0, 7); g.arc(22, 24, 15, 0, 7); g.fill(); return; }
    if (k.label === "SA") { g.scale(2.7, 2.7); g.translate(-markWidth / 2, -14); g.fill(new Path2D(mark)); return; }
    if (k.top) { g.font = `600 66px ${fam}`; g.fillText(k.label, 0, 42); g.fillText(k.top, 0, -38); return; }
    if (k.kind === "alpha" && k.label.length === 1) { g.font = `600 98px ${fam}`; g.fillText(k.label, 0, 4); return; }
    g.font = `600 ${k.w === 1 && k.label.length > 3 ? 54 : k.label.length > 2 ? 60 : 66}px ${fam}`; g.fillText(k.label, 0, 2);
  }, [set]);
}
