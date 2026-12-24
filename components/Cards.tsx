"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { icons } from "@/lib/icons";
import { process as steps, skills } from "@/lib/content";
import { note, tone, ui } from "@/lib/sound";
import { useStore } from "@/lib/store";
import { useInView } from "@/lib/hooks";
import { at, H, W } from "@/lib/map";
import { sheet, SH, SW } from "@/lib/art/sheet";
import { CH, chip, CW, labelY } from "@/lib/art/chip";
import { world } from "@/lib/art/world";
import { Dock } from "./cards/Dock";

export function Cards() {
  return (
    <section aria-label="How I work" className="row">
      <div className="wrap hatch tiles grid gap-3 p-3 lg:grid-cols-6">
        <Process /><Drivers /><Layers /><Remote /><Toolkit />
      </div>
    </section>
  );
}
const Head = ({ label, children, narrow }: { label: string; children: React.ReactNode; narrow?: boolean }) => <div className="pointer-events-none relative z-10 p-5 sm:p-6"><p className="label">{label}</p><h2 className={`title mt-2 ${narrow ? "max-w-[15em]" : "max-w-[21em]"}`}>{children}</h2></div>;
const Foot = ({ children, href }: { children: React.ReactNode; href?: string }) => <div className="pointer-events-none absolute inset-x-5 bottom-4 z-10 flex min-h-9 items-center justify-between gap-4 sm:inset-x-6"><div className="label !text-body">{children}</div>{href && <span className="go"><ArrowRight size={15} /></span>}</div>;
const tint = (id: string) => (/^#(0|1)[0-9A-F]0/i.test(icons[id].hex) || ["github", "vercel", "express", "nextdotjs", "socketdotio", "ollama", "expo"].includes(id) ? "var(--fg)" : `color-mix(in oklab, ${icons[id].hex} 76%, var(--fg))`);

/** One of the drawings: made once, recoloured with the theme, stopped when the page leaves. */
function useArt<T extends { stop: () => void; skin: (t: "light" | "dark") => void }>(make: (cv: HTMLCanvasElement, theme: "light" | "dark") => T) {
  const cv = useRef<HTMLCanvasElement>(null), art = useRef<T | null>(null), theme = useStore((s) => s.theme), first = useRef(theme), build = useRef(make);
  useEffect(() => { const a = build.current(cv.current!, first.current); art.current = a; return () => { a.stop(); art.current = null; }; }, []);
  useEffect(() => { first.current = theme; art.current?.skin(theme); }, [theme]);
  return [cv, art] as const;
}

function Process() {
  const [on, set] = useState<number | null>(null), was = useRef<number | null>(null), [cv, art] = useArt(sheet);
  const move = (e: React.PointerEvent<HTMLElement>) => { if (e.pointerType === "touch") return; const r = e.currentTarget.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, i = Math.max(0, Math.min(3, Math.floor(x * 4))); art.current?.over(x); if (i !== was.current) { was.current = i; set(i); tone(note(i * 2), { dur: .24, vol: .06 }); } };
  return (
    <a href="#contact" data-rise className="card group h-[400px] sm:h-[304px] lg:col-span-3" data-snd="card" data-note="0" onPointerMove={move} onPointerLeave={() => { was.current = null; set(null); art.current?.out(); }}>
      <Head label="How I work" narrow>A written scope first, then a live preview you can open any day</Head>
      <canvas ref={cv} aria-hidden style={{ aspectRatio: `${SW} / ${SH}` }} className="pointer-events-none absolute -right-9 top-[108px] w-[404px] max-w-none sm:-right-10 sm:-top-1 sm:w-[540px] lg:-right-14 lg:top-9 lg:w-[424px] xl:-right-10 xl:-top-3 xl:w-[568px]" />
      <Foot href="#contact"><span className="block max-w-[15.5rem] lg:max-w-[8.6rem] xl:max-w-[15.5rem]">{on === null ? steps.map((s) => s.t).join(" → ") : <>{steps[on].t}<br />{steps[on].d}</>}</span></Foot>
    </a>
  );
}

const groups: [string, string[]][] = [["All", []], ["Frontend", ["Frontend", "Language", "Mobile"]], ["Backend", ["Backend", "Payments", "Hosting"]], ["Data", ["Database"]], ["AI and tools", ["AI", "Automation", "Tools"]]];
const belts = [0, 1, 2, 3].map((r) => skills.filter((_, i) => i % 4 === r));
function Drivers() {
  const [g, set] = useState(0), pick = groups[g][1];
  return (
    <article data-rise style={{ ["--i" as string]: 1 }} className="card h-[354px] sm:h-[304px] lg:col-span-3" data-snd="card" data-note="2">
      <Head label="Daily drivers">The stack behind everything I ship</Head>
      <div className="group/belts fade-x absolute inset-x-0 top-[112px] py-1 sm:top-[90px] space-y-2.5" aria-hidden>
        {belts.map((b, r) => <div key={r} className={`belt group-hover/belts:[animation-play-state:paused] ${r % 2 ? "back" : ""}`} style={{ ["--t" as string]: 46 + r * 9 + "s" }}>{[...b, ...b, ...b, ...b].map((s, i) => <span key={i} data-snd="chip" data-note={i} className="pill tech mx-1 !px-3 !py-1.5 hover:z-10 hover:scale-[1.18] hover:-rotate-3" style={{ opacity: !g || pick.includes(s.group) ? 1 : .22 }}><svg viewBox="0 0 24 24" className="size-3.5" fill={tint(s.icon)}><path d={icons[s.icon].path} /></svg><span className="text-body">{s.name}</span></span>)}</div>)}
      </div>
      <ul className="sr-only">{skills.map((s) => <li key={s.name}>{s.name}</li>)}</ul>
      <div role="group" aria-label="Filter the stack" className="absolute bottom-3.5 left-3.5 right-3.5 flex flex-wrap gap-0.5">{groups.map(([t], i) => <button key={t} className="tab" aria-pressed={g === i} onClick={() => set(i)}>{t}</button>)}</div>
    </article>
  );
}

const layers = [["Interface", "React, Next.js"], ["API", "Express, FastAPI"], ["Data", "PostgreSQL, MongoDB"], ["Security", "Roles, 2FA, row rules"]];
function Layers() {
  const [open, set] = useState(false), [at, pick] = useState(1), [cv, art] = useArt(chip), auto = useRef(0);
  const go = (i: number, loud = true) => { if (i === at) return; pick(i); art.current?.pick(3 - i); if (loud) ui.pip(3 - i); };
  const flip = (v: boolean) => { if (v === open) return; set(v); art.current?.open(v); if (v) { ui.whoop(3); ui.open(); } else ui.shut(); };
  const move = (e: React.PointerEvent<HTMLElement>) => { if (e.pointerType === "touch" || !open) return; const r = e.currentTarget.getBoundingClientRect(), up = r.bottom - e.clientY; go([0, 1, 2, 3].reduce((b, i) => (Math.abs(labelY(3 - i) - up) < Math.abs(labelY(3 - b) - up) ? i : b), 0)); };
  // Tapped open on a phone: the light steps through the parts by itself.
  useEffect(() => { if (!open || !auto.current) return; const t = setInterval(() => pick((i) => { const n = (i + 1) % 4; art.current?.pick(3 - n); return n; }), 1500); return () => clearInterval(t); }, [open, art]);
  return (
    <article data-rise data-snd="none" className="card h-[336px] lg:col-span-2" onPointerEnter={(e) => { if (e.pointerType !== "touch") { auto.current = 0; flip(true); } }} onPointerMove={move} onPointerLeave={(e) => e.pointerType !== "touch" && flip(false)} onPointerUp={(e) => { if (e.pointerType === "touch") { auto.current = 1; flip(!open); } }}>
      <Head label="What you get">Interface, API, data and security, built as one system</Head>
      <canvas ref={cv} aria-hidden style={{ width: CW, height: CH }} className="pointer-events-none absolute bottom-0 left-1/2 max-w-none -translate-x-1/2" />
      <ul className="parts" data-open={open || undefined}>{layers.map((l, i) => <li key={l[0]} data-on={at === i || undefined} className={i % 2 ? "l" : "r"} style={{ bottom: labelY(3 - i), transitionDelay: open ? `${110 + i * 45}ms` : "0ms" }}><i /><span><b>{l[0]}</b><em>{l[1]}</em></span></li>)}</ul>
    </article>
  );
}

const home = { name: "Gujranwala", lon: 74.2, lat: 32.2 }, zoneHome = "Asia/Karachi";
const cities: { tab: string; name: string; lon: number; lat: number; left?: boolean; zone?: string }[] = [
  { tab: "You", name: "Your time", lon: 0, lat: 0 }, { tab: "Gulf", name: "Dubai", lon: 55.3, lat: 25.2, left: true, zone: "Asia/Dubai" }, { tab: "UK", name: "London", lon: -.1, lat: 51.5, left: true, zone: "Europe/London" }, { tab: "Canada", name: "Toronto", lon: -79.4, lat: 43.7, zone: "America/Toronto" },
];
const time = (d: Date, timeZone?: string) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone });
const globe = (cv: HTMLCanvasElement, theme: "light" | "dark") => { const a = world(cv, theme, home); a.fly(cities[1]); return a; };
function Remote() {
  const ref = useRef<HTMLElement>(null), seen = useInView(ref), [now, set] = useState<Date | null>(null), [i, pick] = useState(1), c = cities[i], [cv, art] = useArt(globe), [hx, hy] = at(home.lon, home.lat);
  useEffect(() => { if (!seen) return; const f = () => set(new Date()); f(); const t = setInterval(f, 5000); return () => clearInterval(t); }, [seen]);
  const move = (e: React.PointerEvent) => { if (e.pointerType === "touch" || !cv.current) return; const r = cv.current.getBoundingClientRect(); art.current?.over((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
  return (
    <article ref={ref} data-rise style={{ ["--i" as string]: 1 }} className="card h-[336px] lg:col-span-2" data-snd="card" data-note="4" onPointerMove={move} onPointerLeave={() => art.current?.over(null)}>
      <Head label="Remote">Based in Pakistan, working worldwide</Head>
      <div aria-hidden className="map absolute inset-x-0 bottom-[54px]">
        <canvas ref={cv} style={{ aspectRatio: `${W} / ${H}` }} className="block w-full" />
        <i className="absolute -ml-2 -mt-2 size-4 animate-[ping_2.6s_ease-out_infinite] rounded-full bg-accent" style={{ left: `${(hx / W) * 100}%`, top: `${(hy / H) * 100}%`, animationPlayState: seen ? "running" : "paused" }} />
      </div>
      <div className="absolute inset-x-3.5 bottom-3.5 flex items-center justify-between gap-1">
        <div role="group" aria-label="Compare times" className="flex">{cities.map((k, n) => <button key={k.tab} className="tab !px-2.5" aria-pressed={n === i} onClick={() => { pick(n); art.current?.fly(k.zone ? k : null); }}>{k.tab}</button>)}</div>
        <p className="label whitespace-nowrap pr-2 text-right tabular-nums !text-body" aria-live="polite">{now ? `${c.name} ${time(now, c.zone)}` : c.name}</p>
      </div>
      <p className="label absolute right-6 top-6 tabular-nums max-sm:right-5 max-sm:top-5">{now && `My time ${time(now, zoneHome)}`}</p>
    </article>
  );
}

function Toolkit() {
  return (
    <article data-rise style={{ ["--i" as string]: 2 }} className="card h-[336px] lg:col-span-2" data-snd="card" data-note="6">
      <Head label="Toolkit">What I ship, host and automate with</Head>
      <Dock />
      <Foot>Ship → Host → Automate</Foot>
    </article>
  );
}
