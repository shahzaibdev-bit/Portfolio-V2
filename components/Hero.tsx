"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { preload } from "react-dom";
import { useRouter } from "next/navigation";
import { ArrowRight, Play } from "lucide-react";
import { board } from "./keyboard/board";
import { codeFor, keys } from "./keyboard/layout";
import { Cta } from "./Cta";
import { Photos } from "./Photos";
import { me } from "@/lib/content";
import { key as keySound, ui } from "@/lib/sound";
import { set as store, get, toggleTheme, useStore } from "@/lib/store";
import { setStage, stage } from "@/lib/intro";
import { hasWebGL, useCalm, useInView, useWebGL } from "@/lib/hooks";

const Scene = dynamic(() => import("./keyboard/HeroScene"), { ssr: false });
const known = new Set(keys.map((k) => k.code));
const editable = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

/** The keyboard on the page copies your real keys. "Play" opens the full typing page. */
export function Hero() {
  preload("/models/keyboard.glb", { as: "fetch", crossOrigin: "anonymous" });
  const root = useRef<HTMLElement>(null), inView = useInView(root), calm = useCalm(), webgl = useWebGL(), seen = useRef(false), touched = useRef(false), router = useRouter(), [going, setGoing] = useState(false);
  useEffect(() => { seen.current = inView; }, [inView]);
  // No opening without 3D, or when the browser brings you back to a place further down.
  useEffect(() => { if (!hasWebGL() || window.scrollY > window.innerHeight * .4) setStage("go"); }, []);
  useEffect(() => { router.prefetch("/play"); return () => setGoing(false); }, [router]);
  const play = useCallback((e?: React.MouseEvent) => { e?.preventDefault(); ui.enter(); setGoing(true); setTimeout(() => router.push("/play"), calm ? 0 : 360); }, [router, calm]);
  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (editable(e.target) || e.repeat || !seen.current || !known.has(e.code)) return; touched.current = true; board.press(e.code); keySound(e.code); };
    const up = (e: KeyboardEvent) => { if (board.down.has(e.code)) { board.release(e.code); keySound(e.code, true); } }, clear = () => board.down.clear();
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", clear);
    return () => { clear(); window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", clear); };
  }, []);
  const press = useCallback((code: string) => { touched.current = true; board.press(code); keySound(code); if (code === "Theme") toggleTheme(); if (code === "Music") store({ music: !get().music }); }, []);
  const release = useCallback((code: string) => { if (board.down.has(code)) { board.release(code); keySound(code, true); } }, []);
  return (
    <section ref={root} id="top" aria-label="Introduction" className={`relative h-svh min-h-[790px] overflow-x-clip px-[clamp(0px,2.8vw,40px)] transition duration-300 md:min-h-[720px] ${going ? "scale-[1.05] opacity-0" : ""}`}>
      <div className="absolute inset-0 z-0">{webgl && <Scene active={inView} calm={calm} onPress={press} onRelease={release} />}</div>
      <div className="wrap top pointer-events-none z-10 flex h-full flex-col"><Intro onPlay={play} touched={touched} calm={calm} /></div>
    </section>
  );
}

const headline = ["I turn complex operations", "into software people rely on"];
function Intro({ onPlay, touched, calm }: { onPlay: (e?: React.MouseEvent) => void; touched: React.RefObject<boolean>; calm: boolean }) {
  const best = useStore((s) => s.best);
  return (<>
    <div className="flex-1 px-4 pt-28 md:px-5 lg:pt-[clamp(7.5rem,17svh,11rem)]">
      <h1 className="h1" aria-label={headline.join(" ")}>{headline.map((l, i) => <span key={l} aria-hidden className="ink block lg:whitespace-nowrap">{l.split(" ").map((w, j, all) => { const from = (i ? headline[0].length : 0) + all.slice(0, j).join(" ").length; return <span key={j}>{w.split("").map((c, k) => <span key={k} className="ink-c" style={{ ["--n" as string]: from + k }}>{c}</span>)}{j < all.length - 1 ? " " : ""}</span>; })}</span>)}</h1>
      <p style={{ ["--e" as string]: 5 }} className="enter label mt-6 !text-[.7rem] !font-semibold !text-muted">Remote · {me.place}<span className="max-sm:hidden"> · Founder of BugChase</span></p>
      <div className="enter mt-6 flex items-center justify-between gap-4 lg:hidden" style={{ ["--e" as string]: 6 }}>
        <div><p className="font-serif text-[1.9rem] leading-none tracking-[-.02em] md:text-[2.6rem]">Shahzaib Ahmad</p><p className="mb-4 mt-1.5 text-[1.02rem] font-medium tracking-[-.02em] text-muted md:text-[1.25rem]">AI full-stack engineer</p><Cta href="/play" onClick={onPlay} className="pointer-events-auto" icon={<Play size={16} fill="currentColor" />}>Typing test</Cta></div>
        <Photos className="mr-2 [--w:80px] max-[374px]:[--w:68px] sm:[--w:104px] md:mr-6 md:[--w:150px]" />
      </div>
      <div style={{ ["--e" as string]: 7 }} className="enter absolute right-5 top-[clamp(6.4rem,14svh,9rem)] hidden text-right lg:block"><p className="font-serif text-[1.65rem] leading-none tracking-tight">Typing test</p><Ghost on={!calm} touched={touched} /></div>
    </div>
    <div className="hidden items-end justify-between px-5 pb-8 lg:flex">
      <Photos className="ml-3 [--w:clamp(132px,13.2vw,224px)]" />
      <div style={{ ["--e" as string]: 6 }} className="enter text-right"><p className="text-[clamp(1.2rem,1.55vw,1.6rem)] font-medium tracking-[-.03em] text-muted">AI full-stack engineer</p><p className="mt-2 font-serif text-[clamp(3.2rem,4.2vw,4.4rem)] leading-[.9] tracking-[-.03em]">Shahzaib<br />Ahmad</p></div>
    </div>
    <div style={{ ["--e" as string]: 9 }} className="enter pointer-events-auto relative grid grid-cols-2 max-md:pb-[74px] before:absolute before:inset-x-[calc(-1*clamp(0px,2.8vw,40px))] before:top-0 before:h-px before:bg-[linear-gradient(90deg,transparent,var(--line)_14%,var(--line)_86%,transparent)] lg:grid-cols-4">
      <Cell dot="#10b981" label="Now" title="Founder, BugChase" sub="A live bug bounty marketplace" href="#bugchase" />
      <Cell dot="#f97316" label="Delivered" title="Two factory ERPs" sub="GMS Fans and CopperSync" href="#gms" />
      <div className="rule hidden px-5 py-4 lg:block"><Label dot="#0ea5e9" t={best ? `Typing test, your best ${best} wpm` : "Typing test"} /><Cta href="/play" onClick={onPlay} className="w-full" icon={<Play size={16} fill="currentColor" />}>Play on this keyboard</Cta></div>
      <div className="rule hidden px-5 py-4 lg:block"><Label dot="#f43f5e" t="Contact" /><Cta href="#contact" className="w-full">Get in touch</Cta></div>
    </div>
  </>);
}
const Label = ({ dot, t }: { dot: string; t: string }) => <span className="label mb-2.5 flex items-center gap-2.5"><i className="dot" style={{ background: dot }} />{t}</span>;
const Cell = ({ dot, label, title, sub, href }: { dot: string; label: string; title: string; sub: string; href: string }) => (
  <a href={href} data-snd="row" className="rule group relative overflow-hidden px-4 py-4 first:bg-none md:px-5"><span aria-hidden className="absolute inset-0 -z-10 origin-bottom scale-y-0 bg-[linear-gradient(transparent,var(--chip))] opacity-0 transition duration-500 ease-[cubic-bezier(.2,1,.3,1)] group-hover:scale-y-100 group-hover:opacity-100" /><Label dot={dot} t={label} /><span className="block transition-transform duration-500 ease-[cubic-bezier(.2,1.6,.4,1)] group-hover:translate-x-1.5"><b className="block text-[1.06rem] font-medium leading-snug tracking-[-.025em]">{title}</b><span className="text-[.86rem] text-soft">{sub}</span></span><ArrowRight size={16} className="absolute right-4 top-4 text-soft transition duration-500 ease-[cubic-bezier(.2,1.9,.4,1)] group-hover:translate-x-1 group-hover:scale-125 group-hover:text-fg" /></a>
);

/** Before anyone plays, the keyboard types by itself. It stops at the first real key press. */
function Ghost({ on, touched }: { on: boolean; touched: React.RefObject<boolean> }) {
  const [t, set] = useState("hi, i'm shahzaib.");
  useEffect(() => {
    if (!on) return; const says = ["hi, i'm shahzaib.", "press any key.", "can you beat 60?"]; let s = 0, i = 0, id = 0;
    const step = () => {
      if (stage() !== "go" || board.building) { id = window.setTimeout(step, 500); return; }
      if (touched.current) { set("go on, type something."); return; } const w = says[s % says.length]; i++; set(w.slice(0, i));
      const c = codeFor(w[i - 1] ?? ""); if (c && !document.hidden) board.tap(c, "ghost", 110);
      if (i >= w.length) { i = 0; s++; id = window.setTimeout(step, 2600); } else id = window.setTimeout(step, 95 + Math.random() * 90);
    };
    id = window.setTimeout(step, 2600); return () => clearTimeout(id);
  }, [on, touched]);
  return <p aria-hidden className="mt-2 h-7 font-mono text-[.95rem] text-muted">{t}<span className="caret ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-accent" /></p>;
}

