"use client";
import { useEffect, useRef } from "react";
import { cursor, type Look } from "@/lib/cursor";
import { get, restore, watchSystem } from "@/lib/store";
import { loadKeys, ui, unlock } from "@/lib/sound";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Glass bubbles that wobble upwards and pop. */
export function bubbles(x: number, y: number, n = 7, spread = 26) {
  if (calm() || document.querySelectorAll(".bub").length > 40) return;
  for (let i = 0; i < n; i++) {
    const b = document.createElement("span"), s = 5 + Math.random() * 13, dx = (Math.random() - .5) * spread * 2.4, up = 34 + Math.random() * 74, side = Math.random() < .5 ? 8 : -8, x0 = x + (Math.random() - .5) * spread - s / 2, y0 = y - s / 2;
    b.className = "bub"; b.style.width = b.style.height = s + "px"; document.body.append(b);
    b.animate([{ transform: `translate(${x0}px, ${y0}px) scale(.2)`, opacity: 0 }, { transform: `translate(${x0 + dx * .4 + side}px, ${y0 - up * .4}px) scale(1.05, .94)`, opacity: 1, offset: .3 }, { transform: `translate(${x0 + dx * .8 - side}px, ${y0 - up * .8}px) scale(.95, 1.06)`, opacity: .95, offset: .78 }, { transform: `translate(${x0 + dx}px, ${y0 - up}px) scale(1.2)`, opacity: .8, offset: .9 }, { transform: `translate(${x0 + dx}px, ${y0 - up - 3}px) scale(1.9)`, opacity: 0 }], { duration: 620 + Math.random() * 620, delay: i * 22, easing: "cubic-bezier(.2, .6, .4, 1)", fill: "both" }).onfinish = () => b.remove();
  }
}

/* What each kind of element does when the pointer arrives and when it is clicked. Sound and movement always come together. */
type Kind = "btn" | "water" | "card" | "nav" | "tab" | "go" | "chip" | "row" | "link";
const kinds: Record<Kind, { hover?: (i: number) => void; click?: () => void; jelly?: boolean; burst?: number }> = {
  btn: { hover: ui.squish, click: ui.pop, jelly: true, burst: 8 }, water: { hover: ui.squish, click: ui.pop, burst: 10 }, card: { hover: ui.whoop, click: ui.pop, burst: 6 }, nav: { hover: ui.hover, click: ui.plop, jelly: true },
  tab: { click: ui.plop, burst: 3 }, go: { hover: ui.pip, click: ui.pop, jelly: true, burst: 5 }, chip: { hover: ui.pip, jelly: true }, row: { hover: ui.swish, click: ui.click }, link: { click: ui.click },
};
const kindOf = (el: HTMLElement): Kind | null => { const k = el.dataset.snd; if (k === "none") return null; if (k && k in kinds) return k as Kind; return el.matches(".btn") ? "btn" : el.matches(".go") ? "go" : el.matches(".tab") ? "tab" : "link"; };

export function Fx() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    restore(); if (get().music) unlock(); void loadKeys(); const unwatch = watchSystem(), still = calm(), fine = matchMedia("(hover: hover) and (pointer: fine)").matches, el = box.current!, tip = el.querySelector("b")!;
    const target = (e: Event) => (e.target as Element | null)?.closest?.<HTMLElement>("[data-snd],a,button") ?? null;
    const wobble = (t: HTMLElement) => { t.classList.remove("jelly"); void t.offsetWidth; t.classList.add("jelly"); t.addEventListener("animationend", (e) => { if (e.target === t) t.classList.remove("jelly"); }, { once: true }); };
    let last: HTMLElement | null = null, lean: HTMLElement | null = null, x = -99, y = -99, cx = -99, cy = -99, turn = 0, id = 0, t0 = 0, held = false, look = "", words = "";

    const over = (e: PointerEvent) => {
      if (e.pointerType === "touch") return; const t = target(e); if (t === last) return; const back = !!t && !!last && t.contains(last); last = t; if (!t || t.matches(":disabled")) return; const k = kindOf(t); if (!k) return;
      if (back) return; kinds[k].hover?.(Number(t.dataset.note ?? 0)); if (kinds[k].jelly && !still) wobble(t);
      if ((k === "btn" || k === "water") && !still) { const r = t.getBoundingClientRect(); bubbles(e.clientX, r.top + 6, 3, 40); }
    };
    const down = () => { unlock(); held = true; el.classList.add("held"); }, up = () => { held = false; el.classList.remove("held"); };
    const click = (e: MouseEvent) => { unlock(); const t = target(e); if (!t) return; const k = kindOf(t); if (!k || (k === "card" && !t.matches("a,button"))) return; kinds[k].click?.(); if (kinds[k].burst && e.clientX) bubbles(e.clientX, e.clientY, kinds[k].burst); };
    const drop = () => { if (!lean) return; lean.style.setProperty("--rx", "0deg"); lean.style.setProperty("--ry", "0deg"); lean = null; };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return; const at = e.target as Element | null; x = e.clientX; y = e.clientY;
      const c = at?.closest?.<HTMLElement>(".card,.lean") ?? null; if (c !== lean) drop();
      if (c) { lean = c; const r = c.getBoundingClientRect(), px = (x - r.left) / r.width, py = (y - r.top) / r.height; c.style.setProperty("--mx", px * 100 + "%"); c.style.setProperty("--my", py * 100 + "%"); if (!still) { const k = Math.min(1, 420 / r.width) * 9; c.style.setProperty("--rx", ((.5 - py) * k).toFixed(2) + "deg"); c.style.setProperty("--ry", ((px - .5) * k).toFixed(2) + "deg"); } }
      const b = at?.closest?.<HTMLElement>(".btn"); if (b) { const r = b.getBoundingClientRect(); b.style.setProperty("--bx", x - r.left + "px"); b.style.setProperty("--by", y - r.top + "px"); }
      if (!fine) return; if (cx === -99) { cx = x; cy = y; }
      const text = !!at?.closest?.("input:not([type=checkbox]),textarea"), grab = at?.closest?.<HTMLElement>("[data-cur]"), say = at?.closest?.<HTMLElement>("[data-tip]")?.dataset.tip ?? "";
      const next: Look = cursor.over ?? (at?.closest?.("a,button,label,[role=option],input[type=checkbox]") ? "hand" : grab ? (grab.dataset.cur as Look) : "arrow");
      if (next !== look) { look = next; el.dataset.look = next; } if (say !== words) { words = say; if (say) tip.textContent = say; el.classList.toggle("tip", !!say); }
      el.style.opacity = text ? "0" : "1"; if (!id) { t0 = performance.now(); id = requestAnimationFrame(frame); }
    };
    const frame = (t: number) => {
      const dt = Math.min(.05, (t - t0) / 1000), k = still ? 1 : 1 - Math.exp(-dt * 34), dx = x - cx, dy = y - cy; t0 = t; cx += dx * k; cy += dy * k;
      const goal = still ? 0 : Math.max(-16, Math.min(16, dx * .32)); turn += (goal - turn) * (1 - Math.exp(-dt * 14));
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0) rotate(${turn.toFixed(2)}deg)`;
      if (cursor.over && cursor.over !== look && !held) { look = cursor.over; el.dataset.look = look; }
      id = Math.abs(dx) + Math.abs(dy) + Math.abs(turn) > .06 ? requestAnimationFrame(frame) : 0;
    };
    const out = () => { el.style.opacity = "0"; cx = cy = -99; drop(); };
    if (fine) document.documentElement.classList.add("has-cur");
    document.addEventListener("keydown", unlock, true); document.addEventListener("touchend", unlock, true); document.addEventListener("pointerover", over); document.addEventListener("pointerdown", down, true); document.addEventListener("pointerup", up, true); document.addEventListener("pointercancel", up, true); document.addEventListener("click", click); document.addEventListener("pointermove", move, { passive: true }); document.documentElement.addEventListener("pointerleave", out);
    return () => { unwatch(); cancelAnimationFrame(id); document.documentElement.classList.remove("has-cur"); document.removeEventListener("keydown", unlock, true); document.removeEventListener("touchend", unlock, true); document.removeEventListener("pointerover", over); document.removeEventListener("pointerdown", down, true); document.removeEventListener("pointerup", up, true); document.removeEventListener("pointercancel", up, true); document.removeEventListener("click", click); document.removeEventListener("pointermove", move); document.documentElement.removeEventListener("pointerleave", out); };
  }, []);
  return (<>
    <div ref={box} aria-hidden className="cur"><i className="arrow" /><i className="hand" /><i className="grab" /><b /></div>
    <svg aria-hidden width="0" height="0" className="absolute">
      {/* Glass for the water buttons: blur and sharpen so shapes melt together, then light the edge from inside. */}
      {[{ id: "goo", rim: "#fff", rimO: .34, low: "#fff", lowO: .2, line: "#000", lineO: .55 }, { id: "goo-light", rim: "#fff", rimO: 1, low: "#5b6b8c", lowO: .17, line: "#7d8aa6", lineO: .42 }].map((f) => (
        <filter key={f.id} id={f.id} x="-10%" y="-20%" width="120%" height="140%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b" /><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11" result="g" />
          <feMorphology in="g" operator="dilate" radius=".7" result="wide" /><feFlood floodColor={f.line} floodOpacity={f.lineO} /><feComposite in2="wide" operator="in" result="line" />
          <feGaussianBlur in="g" stdDeviation="5" result="s" /><feOffset in="s" dy="-6" result="s2" /><feComposite in="g" in2="s2" operator="out" result="l" /><feFlood floodColor={f.low} floodOpacity={f.lowO} /><feComposite in2="l" operator="in" result="low" />
          <feMorphology in="g" operator="erode" radius="1.6" result="thin" /><feGaussianBlur in="thin" stdDeviation=".7" result="thin2" /><feComposite in="g" in2="thin2" operator="out" result="r" /><feFlood floodColor={f.rim} floodOpacity={f.rimO} /><feComposite in2="r" operator="in" result="rim" />
          <feMerge><feMergeNode in="line" /><feMergeNode in="g" /><feMergeNode in="low" /><feMergeNode in="rim" /></feMerge>
        </filter>))}
    </svg>
  </>);
}
