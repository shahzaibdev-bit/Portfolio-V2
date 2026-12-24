"use client";
import { useEffect, useRef } from "react";
import { icons } from "@/lib/icons";
import { ui } from "@/lib/sound";
import { clamp, Spring } from "@/lib/art/stage";

const tools: { id: string; name: string; bg: string; ink: string; split?: boolean }[] = [
  { id: "git", name: "Git", bg: "linear-gradient(160deg, #ff7250, #e0391a)", ink: "#fff" }, { id: "github", name: "GitHub", bg: "linear-gradient(160deg, #40464f, #16191d)", ink: "#fff" },
  { id: "vercel", name: "Vercel", bg: "linear-gradient(160deg, #ffffff, #dcdce0)", ink: "#0a0a0a" }, { id: "supabase", name: "Supabase", bg: "linear-gradient(160deg, #21463a, #0d1f19)", ink: "#3ecf8e" },
  { id: "stripe", name: "Stripe", bg: "linear-gradient(160deg, #8c86ff, #4d43e8)", ink: "#fff" }, { id: "n8n", name: "n8n", bg: "linear-gradient(160deg, #ff7596, #dc2f58)", ink: "#fff", split: true },
  { id: "zapier", name: "Zapier", bg: "linear-gradient(160deg, #ffffff, #e5e2dd)", ink: "#ff4f00" }, { id: "make", name: "Make", bg: "linear-gradient(160deg, #a24bff, #5a10c9)", ink: "#fff" },
];
const base = 48, gap = 9, pad = 12, rule = 15;

/** A dock that swells under the pointer. It runs past the card's edge and slides along to show the rest. */
export function Dock() {
  const wrap = useRef<HTMLDivElement>(null), tray = useRef<HTMLDivElement>(null), tip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = wrap.current!, bar = tray.current!, say = tip.current!, card = box.closest<HTMLElement>(".card")!, tiles = [...bar.querySelectorAll<HTMLElement>("[data-tool]")], size = tiles.map(() => new Spring(base, base, 260, 26)), pan = new Spring(0, 0, 120, 22), lift = new Spring(0, 0, 260, 20);
    let x: number | null = null, y = 0, hot = 3, id = 0, last = 0;
    const lay = () => { let p = pad; return tiles.map((_, i) => { if (tools[i].split) p += rule; const l = p; p += size[i].x + gap; return l + size[i].x / 2; }); };
    const draw = (now: number) => {
      id = 0; const dt = Math.min(.034, Math.max(.008, (now - last) / 1000)); last = now; const mid = lay(), touch = getComputedStyle(box).overflowX === "auto", room = box.clientWidth, full = bar.offsetWidth;
      const over = x !== null && y > -34 && y < bar.offsetHeight + 26;
      if (over) { let best = 1e9; mid.forEach((m, i) => { const d = Math.abs(x! - pan.x - m); if (d < best) { best = d; if (d < 40 && i !== hot) { hot = i; ui.pip(i); } } const q = clamp(1 - d / 118); size[i].to = base + 24 * q * q * (3 - 2 * q); }); } else size.forEach((q) => { q.to = base; });
      pan.to = touch || x === null || full <= room ? 0 : (room - full - 18) * clamp((x - room * .28) / (room * .6)); lift.to = over ? 1 : 0;
      const busy = [...size, pan, lift].map((q) => q.step(dt)).some(Boolean), at = lay();
      tiles.forEach((t, i) => { t.style.width = t.style.height = size[i].x.toFixed(2) + "px"; }); bar.style.transform = `translateX(${pan.x.toFixed(2)}px)`;
      if (say.textContent !== tools[hot].name) say.textContent = tools[hot].name; say.style.transform = `translate(${(at[hot] + (touch ? 0 : pan.x)).toFixed(1)}px, ${(-(size[hot].x - base) - 12).toFixed(1)}px) translate(-50%, -100%)`;
      if (busy) go();
    };
    const go = () => { if (!id) { last = performance.now() - 16; id = requestAnimationFrame(draw); } };
    const move = (e: PointerEvent) => { if (e.pointerType === "touch") return; const r = box.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - bar.getBoundingClientRect().top; go(); }, out = () => { x = null; go(); };
    const click = (e: MouseEvent) => { const t = (e.target as Element).closest<HTMLElement>("[data-tool]"); if (!t) return; hot = tiles.indexOf(t); ui.pop(); t.firstElementChild!.animate([{ transform: "none" }, { transform: "translateY(-26px)", easing: "cubic-bezier(.5,0,.8,.5)", offset: .28 }, { transform: "none", easing: "cubic-bezier(.2,.6,.4,1)", offset: .55 }, { transform: "translateY(-9px)", easing: "cubic-bezier(.5,0,.8,.5)", offset: .75 }, { transform: "none" }], { duration: 760, easing: "cubic-bezier(.2,.6,.4,1)" }); go(); };
    const ro = new ResizeObserver(go); ro.observe(box); card.addEventListener("pointermove", move); card.addEventListener("pointerleave", out); bar.addEventListener("click", click); go();
    return () => { cancelAnimationFrame(id); ro.disconnect(); card.removeEventListener("pointermove", move); card.removeEventListener("pointerleave", out); bar.removeEventListener("click", click); };
  }, []);
  return (
    <div ref={wrap} data-snd="none" className="bare absolute left-5 right-0 top-[84px] pb-9 pt-[74px] sm:left-6 pointer-coarse:overflow-x-auto pointer-coarse:pr-5">
      <div ref={tray} className="dock" role="list" aria-label="Tools">
        {tools.map((t) => <div key={t.id} role="listitem" className={`dock-slot ${t.split ? "split" : ""}`}><div data-tool style={{ width: base, height: base }}><span className="dock-app" style={{ background: t.bg }}><svg viewBox="0 0 24 24" className="size-[52%]" role="img" aria-label={t.name} fill={t.ink}><path d={icons[t.id].path} /></svg></span></div></div>)}
      </div>
      <div ref={tip} aria-hidden className="dock-tip" />
    </div>
  );
}
