"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { afterIntro } from "@/lib/intro";
import { useCalm, useWebGL } from "@/lib/hooks";
import { Controls } from "./Controls";
import { Logo } from "./Logo";
import { Search } from "./Search";

const Stars = dynamic(() => import("./Stars"), { ssr: false });
declare global { interface Window { __lenis?: Lenis } }

export function Shell({ children }: { children: React.ReactNode }) {
  const calm = useCalm(), webgl = useWebGL(), sky = useRef<HTMLDivElement>(null), [stars, setStars] = useState(false);
  useEffect(() => afterIntro(() => setStars(true), 1100), []);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger); if (calm) return;
    // Long, even glide: each frame covers a tenth of the distance left, whatever the screen's refresh rate.
    const l = new Lenis({ lerp: .1, wheelMultiplier: 1.05, touchMultiplier: 1.4, anchors: { offset: 0, duration: 1.5, easing: (t) => 1 - Math.pow(1 - t, 4) } }); window.__lenis = l; l.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => l.raf(t * 1000); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); l.destroy(); delete window.__lenis; };
  }, [calm]);
  useEffect(() => {
    const o = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { e.target.classList.add("in"); o.unobserve(e.target); } }, { rootMargin: "0px 0px -9% 0px" });
    document.querySelectorAll("[data-rise]").forEach((el) => o.observe(el)); return () => o.disconnect();
  }, []);
  useEffect(() => {
    // Load and decode the lower pictures one by one while nothing is happening, so scrolling to them never stutters.
    let on = true; const later = (f: () => void) => (window.requestIdleCallback ?? ((g: () => void) => setTimeout(g, 200)))(f), off = afterIntro(async () => {
      for (const img of document.querySelectorAll<HTMLImageElement>('main img[loading="lazy"]')) { await new Promise<void>((r) => later(r)); if (!on) return; img.loading = "eager"; await img.decode().catch(() => {}); }
    }, 1500);
    return () => { on = false; off(); };
  }, []);
  useEffect(() => {
    const lines = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { e.target.classList.add("seen"); lines.unobserve(e.target); } });
    document.querySelectorAll(".row").forEach((el) => lines.observe(el));
    // The stars stay out of the way of the headline and fade in as you scroll.
    const f = () => { if (sky.current) sky.current.style.opacity = String(Math.min(1, Math.max(0, window.scrollY / window.innerHeight - .25) * 2.2)); }; f(); window.addEventListener("scroll", f, { passive: true });
    return () => { window.removeEventListener("scroll", f); lines.disconnect(); };
  }, []);
  return (
    <>
      <a href="#work" className="fixed left-4 top-4 z-50 -translate-y-24 rounded-full bg-fg px-4 py-2 text-bg focus:translate-y-0">Skip to my work</a>
      <div ref={sky} aria-hidden className="pointer-events-none fixed inset-0 z-0 opacity-0">{webgl && stars && <Stars calm={calm} />}</div>
      <Nav />
      <main className="relative z-10">{children}</main>
    </>
  );
}

const links = [["Home", "top"], ["Stack", "stack"], ["Work", "work"], ["About", "about"]] as const;
function Nav() {
  const [at, setAt] = useState("top"), bar = useRef<HTMLElement>(null), pill = useRef<HTMLSpanElement>(null), was = useRef<{ x: number; w: number } | null>(null), calm = useCalm();
  useEffect(() => {
    const o = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) setAt(e.target.id); }, { rootMargin: "-45% 0px -50% 0px" });
    for (const id of ["top", "stack", "work", "about", "mark", "contact"]) { const el = document.getElementById(id); if (el) o.observe(el); } return () => o.disconnect();
  }, []);
  useLayoutEffect(() => {
    const el = bar.current?.querySelector<HTMLElement>(`[data-id="${at}"]`), p = pill.current; if (!p) return;
    p.style.opacity = el?.offsetWidth ? "1" : "0"; if (!el?.offsetWidth) { was.current = null; return; }
    const a = was.current, x = el.offsetLeft, w = el.offsetWidth; was.current = { x, w }; p.style.left = x + "px"; p.style.width = w + "px"; if (!a || calm) return;
    // The bubble stretches across both items like a drop of water, then snaps together on the new one.
    const l = Math.min(a.x, x), r = Math.max(a.x + a.w, x + w), right = x > a.x;
    p.animate([{ left: a.x + "px", width: a.w + "px", scale: "1 1" }, { left: l + (right ? (x - a.x) * .3 : 0) + "px", width: r - l - Math.abs(x - a.x) * .3 + "px", scale: "1 .8", offset: .38 }, { left: x + (right ? 5 : -5) + "px", width: w - 4 + "px", scale: "1 1.1", offset: .68 }, { left: x + "px", width: w + "px", scale: "1 1" }], { duration: 560, easing: "cubic-bezier(.3, .5, .3, 1)" });
  }, [at, calm]);
  const item = "relative whitespace-nowrap rounded-full px-3 py-2 md:px-3.5 transition-colors hover:text-fg";
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-[clamp(0px,2.8vw,40px)]">
      <div aria-hidden className="absolute inset-x-0 top-0 h-24 [background:linear-gradient(var(--bg)_30%,transparent)] md:h-20 lg:hidden" />
      <div className="enter relative mx-auto flex h-20 max-w-[1480px] items-center justify-between px-4 md:px-5 [&>*]:pointer-events-auto">
        <a href="#top" aria-label="Shahzaib Ahmad, back to the top" data-snd="go" className="group grid h-11 place-items-center rounded-2xl px-1"><Logo className="h-7 text-[var(--logo)] transition-[transform,color] duration-500 ease-[cubic-bezier(.2,1.9,.4,1)] group-hover:scale-110 group-hover:text-fg" /></a>
        <Controls />
      </div>
      <div className="fixed bottom-4 left-1/2 flex -translate-x-1/2 hold animate-[arrive_.9s_var(--spring)_.25s_backwards] items-center gap-2.5 md:bottom-auto md:top-[18px] [&>*]:pointer-events-auto">
        <nav ref={bar} aria-label="Main" className="glass relative flex items-center gap-0.5 rounded-full p-1 text-[.86rem] font-medium">
          <span ref={pill} aria-hidden className="absolute top-1 h-9 rounded-full opacity-0 [background:var(--bub)] [box-shadow:var(--bub-rim)]" />
          {links.map(([t, id]) => <a key={id} data-id={id} data-snd="nav" href={"#" + id} aria-current={at === id ? "true" : undefined} className={`${item} ${id === "top" ? "max-md:hidden " : ""}${at === id ? "text-fg" : "text-muted"}`}>{t}</a>)}
          <Link href="/wall" data-snd="nav" className={`${item} text-muted`}>Wall</Link>
          <a href="#contact" className="btn !min-h-9 !px-4 !text-[.86rem] max-[420px]:hidden md:max-[999px]:hidden">Get in touch</a>
        </nav>
        <Search />
      </div>
    </header>
  );
}
