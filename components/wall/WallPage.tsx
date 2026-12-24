"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Mail, Minus, Plus, Scan, X } from "lucide-react";
import { me } from "@/lib/content";
import { printMask } from "@/lib/print";
import { ui } from "@/lib/sound";
import { useStore } from "@/lib/store";
import { spot, total } from "@/lib/terrain";
import { useCalm, useWebGL } from "@/lib/hooks";
import { Controls } from "../Controls";
import { cursor } from "@/lib/cursor";
import { clampView, far, perPixel, screen, view } from "./view";
import type { Slot } from "./Scene";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
type Print = { id: string; name: string; seed: number; wpm: number | null; via: "linkedin" | "email"; at: string };
const owner: Print = { id: "owner", name: me.name, seed: 20261, wpm: null, via: "linkedin", at: "2026-12-25" };
const newSeed = () => (crypto.getRandomValues(new Uint32Array(1))[0] % 0xfffffffe) + 1;

export function WallPage() {
  const calm = useCalm(), webgl = useWebGL(), light = useStore((s) => s.theme) === "light";
  const [signed, setSigned] = useState<Print[] | null>(null), [fail, setFail] = useState(false), [mine, setMine] = useState<string | null>(null), [born, setBorn] = useState<string | null>(null), [open, setOpen] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null), tags = useRef<HTMLDivElement>(null), prints = useMemo(() => [owner, ...(signed ?? [])], [signed]);
  const slots = useMemo<Slot[]>(() => Array.from({ length: total(prints.length) }, (_, i) => (prints[i] ? { key: prints[i].id, seed: prints[i].seed, kind: prints[i].id === mine ? 2 : 1 } : { key: "g" + i, seed: 0, kind: 0 })), [prints, mine]);

  const load = useCallback(() => fetch("/api/wall").then((r) => { if (!r.ok) throw 0; return r.json(); }).then((d: { prints: Print[] }) => { setSigned(d.prints); setFail(false); }).catch(() => setFail(true)), []);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { const phone = window.innerWidth < 700; Object.assign(view, { x: 0, y: 0, d: 40, tx: 0, ty: phone ? -.4 : -.5, td: phone ? 15 : 12.5, vx: 0, vy: 0, hover: -1 }); return () => { cursor.over = null; }; }, []);
  useEffect(() => { const s = spot(slots.length - 1); view.reach = Math.hypot(s.x, s.y); }, [slots]);

  const fly = useCallback((i: number, d = 4.4) => { const s = spot(i), wide = window.innerWidth >= 900; if (!wide) d *= 1.5; view.vx = view.vy = 0; view.tx = s.x + (wide ? d * .13 : 0); view.ty = s.y - d * (wide ? .05 : 0); view.td = d; }, []);
  const show = useCallback((i: number) => { setOpen(i); fly(i); }, [fly]);
  const zoom = useCallback((f: number, cx?: number, cy?: number) => {
    const before = view.td; view.td *= f; clampView(); const k = view.td / before;
    if (cx !== undefined && cy !== undefined) { const u = perPixel() * (before / view.d), dx = (cx - view.w / 2) * u, dy = -(cy - view.h / 2) * u; view.tx += dx * (1 - k); view.ty += dy * (1 - k); clampView(); }
  }, []);

  /** Runs once per rendered frame: keeps each name under its print. */
  const place = useCallback(() => {
    const box = tags.current; if (!box) return; const l = screen.list;
    for (const el of box.children as unknown as HTMLElement[]) {
      const i = Number(el.dataset.i), r = l[i * 3 + 2], x = l[i * 3], y = l[i * 3 + 1], on = r > 21 && x > -60 && x < view.w + 60 && y > -60 && y < view.h;
      el.style.visibility = on ? "visible" : "hidden"; if (on) { el.style.opacity = String(Math.min(1, (r - 21) / 14)); el.style.transform = `translate(-50%, 0) translate(${x.toFixed(1)}px, ${(y + r * 1.13).toFixed(1)}px)`; }
    }
  }, []);

  useEffect(() => {
    const el = stage.current; if (!el) return; const down = new Map<number, { x: number; y: number }>(); let moved = 0, last = 0, gap = 0;
    const pos = (e: { clientX: number; clientY: number }) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const pick = (x: number, y: number) => { const l = screen.list; let best = -1, near = 1; for (let i = 0; i < l.length / 3; i++) { const r = l[i * 3 + 2]; if (!r) continue; const q = Math.hypot((x - l[i * 3]) / (r * .78), (y - l[i * 3 + 1]) / r); if (q < near) { near = q; best = i; } } return best; };
    const start = (e: PointerEvent) => { if (e.button) return; el.setPointerCapture(e.pointerId); down.set(e.pointerId, pos(e)); if (down.size === 1) { moved = 0; view.held = true; view.vx = view.vy = 0; last = performance.now(); } else { const [a, b] = [...down.values()]; gap = Math.hypot(a.x - b.x, a.y - b.y); moved = 99; } };
    const move = (e: PointerEvent) => {
      const p = pos(e), was = down.get(e.pointerId); view.px = (p.x / view.w) * 2 - 1; view.py = 1 - (p.y / view.h) * 2;
      if (!was) { if (e.pointerType === "touch") return; const i = pick(p.x, p.y); if (i !== view.hover) { view.hover = i; cursor.over = i >= 0 ? "hand" : null; if (i >= 0) ui.pip(i); } return; }
      down.set(e.pointerId, p);
      if (down.size > 1) { const [a, b] = [...down.values()], g = Math.hypot(a.x - b.x, a.y - b.y); if (gap > 0 && g > 0) zoom(gap / g, (a.x + b.x) / 2, (a.y + b.y) / 2); gap = g; return; }
      moved += Math.hypot(p.x - was.x, p.y - was.y); if (moved < 6) return; cursor.over = null; view.hover = -1; const u = perPixel(), dx = -(p.x - was.x) * u, dy = ((p.y - was.y) * u) / Math.cos(.35), now = performance.now(), dt = Math.max(.008, (now - last) / 1000); last = now;
      view.tx += dx; view.ty += dy; view.vx += (dx / dt - view.vx) * .4; view.vy += (dy / dt - view.vy) * .4; clampView();
    };
    const end = (e: PointerEvent) => {
      if (!down.delete(e.pointerId) || down.size) return; view.held = false; if (performance.now() - last > 90) view.vx = view.vy = 0;
      if (moved >= 6 || e.type === "pointercancel") return; const p = pos(e), i = pick(p.x, p.y); if (i < 0) { setOpen(null); return; } ui.pop(); show(i);
    };
    const wheel = (e: WheelEvent) => { e.preventDefault(); const p = pos(e), dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY; zoom(Math.exp(Math.max(-160, Math.min(160, dy)) * (e.ctrlKey ? .009 : .0017)), p.x, p.y); };
    const out = () => { view.hover = -1; cursor.over = null; };
    el.addEventListener("pointerdown", start); el.addEventListener("pointermove", move); el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end); el.addEventListener("pointerleave", out); el.addEventListener("wheel", wheel, { passive: false });
    return () => { el.removeEventListener("pointerdown", start); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", end); el.removeEventListener("pointercancel", end); el.removeEventListener("pointerleave", out); el.removeEventListener("wheel", wheel); };
  }, [show, zoom]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; const s = view.td * .16, m: Record<string, () => void> = { ArrowLeft: () => { view.tx -= s; }, ArrowRight: () => { view.tx += s; }, ArrowUp: () => { view.ty += s; }, ArrowDown: () => { view.ty -= s; }, "+": () => zoom(.75), "=": () => zoom(.75), "-": () => zoom(1.33), Escape: () => setOpen(null) };
      if (m[e.key] && !e.ctrlKey && !e.metaKey) { e.preventDefault(); m[e.key](); clampView(); }
    };
    window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f);
  }, [zoom]);

  const added = (p: Print, repeat: boolean) => {
    const list = signed ?? [], old = list.findIndex((x) => x.id === p.id), i = old >= 0 ? old + 1 : list.length + 1; setOpen(null); setMine(p.id);
    fly(i, 4); if (old < 0) setTimeout(() => { setBorn(p.id); setSigned((l) => [...(l ?? []).filter((x) => x.id !== p.id), p]); ui.stamp(); }, calm || repeat ? 0 : 900);
    setTimeout(() => { if (old < 0) setOpen(i); }, 3400);
  };
  const count = signed?.length ?? 0, tool = "grid size-10 place-items-center rounded-full text-muted transition-colors hover:text-fg";
  return (
    <main className="fixed inset-0 animate-[page_.9s_ease-out] overflow-hidden bg-bg">
      <div ref={stage} data-snd="none" data-cur="grab" role="application" aria-label="Fingerprint wall. Drag to move, scroll to zoom, or use the arrow, plus and minus keys." tabIndex={0} className="absolute inset-0 touch-none select-none outline-none">
        {webgl && <Scene slots={slots} light={light} calm={calm} born={born} onFrame={place} />}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_52%,var(--bg)_100%)]" />
      <div ref={tags} className="pointer-events-none absolute inset-0 overflow-hidden">
        {prints.map((p, i) => <button key={p.id} data-i={i} onClick={() => show(i)} className="pointer-events-auto absolute left-0 top-0 max-w-40 truncate rounded-full bg-bg/75 px-2.5 py-0.5 text-[.82rem] text-body transition-colors hover:text-fg" style={{ visibility: "hidden" }}>{p.name}</button>)}
      </div>

      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-4 md:p-6 [&>*]:pointer-events-auto">
        <Link href="/#mark" data-snd="btn" className="glass flex h-11 items-center gap-2.5 rounded-full pl-3.5 pr-5 text-[.9rem] font-medium text-muted transition-colors hover:text-fg"><ArrowLeft size={16} />Portfolio</Link>
        <Controls />
      </header>
      <div className="pointer-events-none absolute inset-x-0 top-20 text-center md:top-7"><h1 className="h3 [text-shadow:0_0_24px_var(--bg)]">The fingerprint <span className="warm">wall</span></h1><p className="label mt-1">{fail ? "" : !signed ? "Loading prints" : count === 0 ? "No visitors yet. Yours would be the first." : `${count} ${count === 1 ? "visitor has" : "visitors have"} signed`}</p>
        {fail && <p className="pointer-events-auto text-sm text-muted">The wall didn&apos;t load. <button className="underline" onClick={() => { setFail(false); void load(); }}>Try again</button></p>}
        {!webgl && <p className="text-sm text-muted">This browser can&apos;t show the 3D map, but you can still sign.</p>}
      </div>

      <div className="glass absolute bottom-[270px] right-4 flex flex-col rounded-full p-0.5 md:bottom-7 md:right-6">
        <button className={tool} aria-label="Zoom in" onClick={() => zoom(.62)}><Plus size={17} /></button><button className={tool} aria-label="Zoom out" onClick={() => zoom(1.6)}><Minus size={17} /></button>
        <button className={tool} aria-label="See the whole wall" onClick={() => { setOpen(null); view.vx = view.vy = 0; view.tx = 0; view.ty = -1; view.td = Math.min(far, 10 + view.reach * 1.1); }}><Scan size={16} /></button>
      </div>

      {open !== null && <Card key={slots[open]?.key ?? open} p={prints[open] ?? null} onClose={() => setOpen(null)} />}
      <Sign onAdded={added} />
    </main>
  );
}

function Card({ p, onClose }: { p: Print | null; onClose: () => void }) {
  const [to, setTo] = useState<string | null>(p?.id === "owner" ? me.linkedin : null), [err, setErr] = useState("");
  useEffect(() => { if (!p || p.id === "owner") return; let on = true; fetch("/api/wall/" + encodeURIComponent(p.id)).then(async (r) => { const d = await r.json(); if (!on) return; if (r.ok) setTo(d.contact); else setErr(d.error); }).catch(() => on && setErr("That didn't load. Check your connection.")); return () => { on = false; }; }, [p]);
  const mail = p?.via === "email";
  return (
    <aside aria-live="polite" className="glass absolute inset-x-4 top-[8.6rem] mx-auto max-w-sm animate-[rise_.5s_cubic-bezier(.2,1,.3,1)] rounded-[24px] p-5 md:inset-x-auto md:right-24 md:top-1/2 md:w-[318px] md:-translate-y-1/2">
      <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 grid size-9 place-items-center rounded-full text-muted hover:text-fg"><X size={16} /></button>
      {p ? (<>
        <div className="flex items-center gap-4"><span className="print-ink block h-16 w-12 shrink-0" style={{ ["--mask" as string]: `url(${printMask(p.seed)})` }} /><div className="min-w-0 pr-6"><p className="title truncate !text-fg">{p.name}</p><p className="label mt-1">{p.id === "owner" ? "Built this wall" : new Date(p.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}{p.wpm ? ` · ${p.wpm} wpm` : ""}</p></div></div>
        {to ? <a href={mail ? "mailto:" + to : to} {...(mail ? {} : { target: "_blank", rel: "noopener noreferrer nofollow ugc" })} className="btn pale mt-5 w-full !px-4"><span className="truncate">{mail ? to : "Open LinkedIn"}</span>{mail ? <Mail size={15} className="shrink-0" /> : <ArrowUpRight size={16} className="shrink-0" />}</a> : <p className="mt-5 grid h-[2.95rem] place-items-center text-sm text-muted">{err || "Finding their contact..."}</p>}
      </>) : (<><p className="title !text-fg">This spot is free</p><p className="mt-1 pr-4 text-[.92rem] text-muted">Add your email or LinkedIn below and your print joins the wall.</p></>)}
    </aside>
  );
}

function Sign({ onAdded }: { onAdded: (p: Print, repeat: boolean) => void }) {
  const wpm = useStore((s) => s.last), [name, setName] = useState(""), [contact, setContact] = useState(""), [trap, setTrap] = useState(""), [busy, setBusy] = useState(false), [msg, setMsg] = useState<{ t: string; bad?: boolean } | null>(null), box = useRef<HTMLInputElement>(null);
  const send = async (e: React.FormEvent) => {
    e.preventDefault(); if (busy) return; const c = contact.trim();
    if (!/linkedin\.com\/in\/[^/\s?#]{3,}/i.test(c) && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c)) { setMsg({ t: "Enter an email, or a LinkedIn link like linkedin.com/in/your-name.", bad: true }); ui.wrong(); box.current?.focus(); return; }
    setBusy(true); setMsg(null);
    try {
      const r = await fetch("/api/wall", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, contact: c, seed: newSeed(), wpm: wpm || null, website: trap }) }), d = await r.json();
      if (!r.ok) { setMsg({ t: d.error, bad: true }); ui.wrong(); return; }
      box.current?.blur(); setContact(""); setName(""); setMsg({ t: d.repeat ? "You've already signed. Here's your print." : "Your print is on the wall." }); onAdded(d.print, d.repeat);
    } catch { setMsg({ t: "That didn't save. Check your connection and try again.", bad: true }); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={send} noValidate className="absolute inset-x-4 bottom-4 mx-auto max-w-[680px] md:bottom-7">
      <div className="glass flex flex-col gap-1.5 rounded-[28px] p-1.5 md:flex-row md:rounded-full">
        <input ref={box} aria-label="Email or LinkedIn link" className="field md:flex-[1.5]" value={contact} onChange={(e) => { setContact(e.target.value); setMsg(null); }} placeholder="Email or LinkedIn link" autoComplete="email" inputMode="email" autoCapitalize="off" spellCheck={false} maxLength={200} />
        <input aria-label="Name, optional" className="field md:flex-1" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name (optional)" autoComplete="name" maxLength={40} />
        <input value={trap} onChange={(e) => setTrap(e.target.value)} name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />
        <button disabled={busy} className="btn pale shrink-0">{busy ? "Adding..." : "Add fingerprint"}</button>
      </div>
      <p role="status" className={`mt-2 text-center text-[.82rem] [text-shadow:0_0_10px_var(--bg)] ${msg?.bad ? "text-[#f43f5e]" : "text-muted"}`}>{msg?.t ?? "Anyone who opens your print can see the email or LinkedIn you enter."}</p>
    </form>
  );
}
