"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { onGo, stage } from "@/lib/intro";
import { ui } from "@/lib/sound";
import { useCalm } from "@/lib/hooks";
import { bubbles } from "./Fx";

const pics = [{ src: "/img/me-jacket.webp", alt: "Shahzaib in a brown jacket" }, { src: "/img/me-suit.webp", alt: "Shahzaib in a black blazer and blue shirt" }];
/** Resting places as shares of a photo's width: the one in front, and the one behind it. */
const slots = [{ x: 0, y: 0, r: -4, hx: -.05, hy: -.03, hr: -7 }, { x: .8, y: .07, r: 5, hx: .93, hy: .02, hr: 9 }];
const fresh = () => ({ x: 0, y: 0, r: 0, s: 1, rx: 0, ry: 0, vx: 0, vy: 0, vr: 0, vs: 0, vrx: 0, vry: 0 });

/** A small pile of prints on springs. Drag one, throw it to the back, or tap to swap them. */
export function Photos({ className = "" }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null), calm = useCalm();
  useEffect(() => {
    const root = box.current!, els = [...root.querySelectorAll<HTMLElement>("[data-photo]")], b = els.map(fresh), slot = [0, 1];
    let w = els[0].offsetWidth, id = 0, t0 = 0, over = -1, open = false, seen = false, px = 0, py = 0;
    let held: { i: number; id: number; x: number; y: number; ox: number; oy: number; lx: number; ly: number; lt: number; vx: number; vy: number; far: boolean } | null = null;
    const paint = () => els.forEach((el, i) => { const p = b[i]; el.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0) perspective(700px) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) rotate(${p.r.toFixed(2)}deg) scale(${p.s.toFixed(4)})`; });
    const stack = () => els.forEach((el, i) => { el.style.zIndex = held?.i === i ? "4" : String(2 - slot[i]); });
    const step = (t: number) => {
      // Small fixed steps keep the springs steady at any frame rate.
      // The first frame can carry a time from just before it was asked for, so nothing moves yet, but keep going.
      let left = Math.min(.05, (t - t0) / 1000), busy = !!held || left <= 0; t0 = t;
      while (left > 0) {
        const d = Math.min(left, 1 / 240); left -= d;
        b.forEach((p, i) => {
          const s = slots[slot[i]], mine = held?.i === i, hot = over === i && !mine;
          const gx = mine ? held!.x - held!.ox : (open ? s.hx : s.x) * w, gy = mine ? held!.y - held!.oy : (open ? s.hy : s.y) * w - (hot ? w * .05 : 0), gr = mine ? Math.max(-24, Math.min(24, p.vx * .018)) : open ? s.hr : s.r, gs = mine ? 1.09 : hot ? 1.05 : 1;
          const k = mine ? 900 : 150, c = mine ? 46 : 13;
          p.vx += ((gx - p.x) * k - p.vx * c) * d; p.vy += ((gy - p.y) * k - p.vy * c) * d; p.vr += ((gr - p.r) * 170 - p.vr * 11) * d; p.vs += ((gs - p.s) * 260 - p.vs * 15) * d;
          p.vrx += (((hot || mine ? -py * 13 : 0) - p.rx) * 200 - p.vrx * 17) * d; p.vry += (((hot || mine ? px * 15 : 0) - p.ry) * 200 - p.vry * 17) * d;
          p.x += p.vx * d; p.y += p.vy * d; p.r += p.vr * d; p.s += p.vs * d; p.rx += p.vrx * d; p.ry += p.vry * d;
          if (Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.vr) + Math.abs(p.vs) * 60 + Math.abs(p.vrx) + Math.abs(p.vry) > 1 || Math.abs(gx - p.x) + Math.abs(gy - p.y) > .3) busy = true;
        });
      }
      paint(); id = busy ? requestAnimationFrame(step) : 0;
    };
    const wake = () => { if (!seen) return; if (calm && !held) { b.forEach((p, i) => { const s = slots[slot[i]]; Object.assign(p, fresh(), { x: s.x * w, y: s.y * w, r: s.r }); }); paint(); return; } if (!id) { t0 = performance.now(); id = requestAnimationFrame(step); } };
    const swap = () => { slot.reverse(); stack(); };
    const off = onGo(() => {
      // Tossed onto the page from below, one after the other.
      if (stage() === "go") { seen = true; stack(); if (!calm) b.forEach((p, i) => Object.assign(p, { x: (slots[slot[i]].x - 1.6 - i * .9) * w, y: w * (1.5 + i * 1.1), r: -46 - i * 34, s: 1.2 })); root.style.opacity = "1"; wake(); }
    });

    const at = (e: PointerEvent) => els.findIndex((el) => el.contains(e.target as Node));
    const lean = (e: PointerEvent, i: number) => { const p = b[i], r = root.getBoundingClientRect(); px = Math.max(-.5, Math.min(.5, (e.clientX - r.left - p.x) / w - .5)); py = Math.max(-.5, Math.min(.5, (e.clientY - r.top - p.y) / (w * 1.25) - .5)); els[i].style.setProperty("--gx", (px + .5) * 100 + "%"); els[i].style.setProperty("--gy", (py + .5) * 100 + "%"); };
    const enter = (e: PointerEvent) => { if (e.pointerType === "touch") return; const i = at(e); if (i < 0 || held || over === i) return; over = i; open = true; ui.whoop(i); lean(e, i); wake(); };
    const leave = () => { if (held) return; over = -1; open = false; wake(); };
    const down = (e: PointerEvent) => {
      const i = at(e); if (i < 0 || held || e.button) return; root.setPointerCapture(e.pointerId); ui.down(); held = { i, id: e.pointerId, x: e.clientX, y: e.clientY, ox: e.clientX - b[i].x, oy: e.clientY - b[i].y, lx: e.clientX, ly: e.clientY, lt: e.timeStamp, vx: 0, vy: 0, far: false }; over = i; stack(); root.style.zIndex = "30"; wake();
    };
    const move = (e: PointerEvent) => {
      const h = held; if (h && e.pointerId === h.id) {
        const dt = Math.max(1, e.timeStamp - h.lt) / 1000; h.vx = h.vx * .6 + ((e.clientX - h.lx) / dt) * .4; h.vy = h.vy * .6 + ((e.clientY - h.ly) / dt) * .4; h.lx = h.x = e.clientX; h.ly = h.y = e.clientY; h.lt = e.timeStamp;
        if (Math.hypot(h.x - h.ox - slots[slot[h.i]].x * w, h.y - h.oy - slots[slot[h.i]].y * w) > 9) h.far = true; wake(); return;
      }
      if (over >= 0 && e.pointerType !== "touch") { lean(e, over); wake(); }
    };
    const up = (e: PointerEvent) => {
      const h = held; if (!h || e.pointerId !== h.id) return; held = null; const p = b[h.i], s = slots[slot[h.i]], idle = e.timeStamp - h.lt > 90, vx = idle ? 0 : h.vx, vy = idle ? 0 : h.vy, away = Math.hypot(p.x - s.x * w, p.y - s.y * w);
      if (!h.far) { ui.pop(); bubbles(e.clientX, e.clientY, 6); if (slot[h.i] === 1) { swap(); b.forEach((q, i) => { q.vx += (i === h.i ? 1 : -1) * w * 5; q.vy -= w * 3; }); } else { p.vr += 420; p.vs += 1.6; } }
      else { p.vx = Math.max(-2600, Math.min(2600, vx)); p.vy = Math.max(-2600, Math.min(2600, vy)); p.vr += p.vx * .16; if (slot[h.i] === 0 && (away > w * .55 || Math.hypot(vx, vy) > 900)) { swap(); ui.swish(); } ui.boing(); }
      stack(); over = -1; if (e.pointerType === "touch") open = false; else { const r = root.getBoundingClientRect(); open = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; }
      setTimeout(() => { if (!held) root.style.zIndex = ""; }, 500); wake();
    };
    const size = () => { w = els[0].offsetWidth; wake(); };
    root.addEventListener("pointerover", enter); root.addEventListener("pointerleave", leave); root.addEventListener("pointerdown", down); root.addEventListener("pointermove", move); root.addEventListener("pointerup", up); root.addEventListener("pointercancel", up); window.addEventListener("resize", size);
    return () => { off(); cancelAnimationFrame(id); root.removeEventListener("pointerover", enter); root.removeEventListener("pointerleave", leave); root.removeEventListener("pointerdown", down); root.removeEventListener("pointermove", move); root.removeEventListener("pointerup", up); root.removeEventListener("pointercancel", up); window.removeEventListener("resize", size); };
  }, [calm]);
  return (
    <div ref={box} data-snd="none" data-cur="grab" data-tip="Drag me" className={`photos pointer-events-auto relative z-10 aspect-[1.86/1.36] w-[calc(var(--w)*1.86)] shrink-0 touch-pan-y select-none ${className}`}>
      {pics.map((p, i) => <div key={p.src} data-photo className="polaroid absolute left-0 top-0 w-(--w)" style={{ zIndex: 2 - i, transform: `translate(${slots[i].x * 100}%, ${slots[i].y * 80}%) rotate(${slots[i].r}deg)` }}><Image src={p.src} alt={p.alt} width={360} height={450} priority draggable={false} className="pointer-events-none aspect-[4/5] w-full object-cover" /><i aria-hidden className="shine" /></div>)}
    </div>
  );
}
