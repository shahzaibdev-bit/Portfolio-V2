"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { me } from "@/lib/content";
import { icons } from "@/lib/icons";
import { afterIntro } from "@/lib/intro";
import { ui } from "@/lib/sound";
import { useStore } from "@/lib/store";
import { useInView, useWebGL } from "@/lib/hooks";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="row">
      <div className="wrap hatch grid overflow-hidden lg:grid-cols-[1.1fr_1fr]">
        <div className="px-5 py-16 md:px-9 md:py-24">
          <div data-rise="head"><p className="label">About me</p><h2 id="about-title" className="h2 mt-3 max-w-[11em]">One developer, from first call <span className="warm">to live system</span></h2></div>
          <div data-rise style={{ ["--i" as string]: 1 }} className="lead mt-8 max-w-[33em] space-y-6">
            <p>I&apos;m Shahzaib Ahmad, a full-stack developer and AI engineer. I founded BugChase, a live bug bounty marketplace, and built ERPs for a fan manufacturer and a copper wire factory.</p>
            <p>Most of my work starts the same way: stock in one register, payroll in another, and nobody sure which number is right. I turn that into one system the whole team can use.</p>
            <p>BS Computer Science, GIFT University, 2026.</p>
          </div>
          <div data-rise style={{ ["--i" as string]: 2 }} className="mt-9 flex items-center gap-2">
            <a href={me.linkedin} target="_blank" rel="noreferrer" className="btn !min-h-10 !px-4 !text-sm">LinkedIn</a>
            <a href={me.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="go !size-10"><svg viewBox="0 0 24 24" className="size-[17px]" fill="currentColor"><path d={icons.github.path} /></svg></a>
            <a href={me.whatsapp} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="go !size-10"><svg viewBox="0 0 24 24" className="size-[17px]" fill="currentColor"><path d={icons.whatsapp.path} /></svg></a>
            <a href="/Shahzaib_Ahmad_Resume.pdf" download className="group ml-3 inline-flex items-center gap-3 text-[.95rem] font-medium text-body hover:text-fg">Resume<span className="go !size-8"><ArrowDown size={15} /></span></a>
          </div>
        </div>
        <Badge />
      </div>
    </section>
  );
}

type LanyardProps = { frontImage: string; backImage: string; strapImage: string; cardColor: string; strapColor: string; size: number; strapLength: number; strapWidth: number; cornerRadius: number; finish: "glossy" | "matte"; metal: "silver" | "graphite"; breeze: number; className?: string };
const Lanyard = dynamic(() => import("./Lanyard"), { ssr: false }) as React.ComponentType<LanyardProps>;
/** React Bits' lanyard with my own card: drag it, throw it, or click it to see the back. */
function Badge() {
  const box = useRef<HTMLDivElement>(null), near = useInView(box, "500px"), webgl = useWebGL(), [ready, setReady] = useState(false), held = useRef<{ x: number; y: number } | null>(null), light = useStore((s) => s.theme) === "light";
  // Building the badge takes a moment, so do it early, in a pause when nobody is scrolling or moving the pointer.
  useEffect(() => {
    let last = performance.now(), from = Infinity; const off = afterIntro(() => { from = performance.now(); }, 1200), busy = () => { last = performance.now(); }, on = ["scroll", "pointermove", "keydown"]; on.forEach((n) => window.addEventListener(n, busy, { passive: true }));
    const t = setInterval(() => { const now = performance.now(); if (near || (now - from > 2800 && now - last > 450)) { clearInterval(t); setReady(true); } }, near ? 0 : 150);
    return () => { off(); clearInterval(t); on.forEach((n) => window.removeEventListener(n, busy)); };
  }, [near]);
  useEffect(() => { const up = (e: PointerEvent) => { const h = held.current; if (!h) return; held.current = null; if (Math.hypot(e.clientX - h.x, e.clientY - h.y) > 24) ui.boing(); else ui.whoop(1); }; window.addEventListener("pointerup", up); return () => window.removeEventListener("pointerup", up); }, []);
  return (
    <div ref={box} data-snd="none" data-cur="grab" onPointerDown={(e) => { held.current = { x: e.clientX, y: e.clientY }; ui.down(); }} className="relative min-h-[640px] lg:-ml-24">
      <p className="label pointer-events-none absolute inset-x-0 bottom-5 text-center lg:pl-24">Drag it, throw it, click to flip</p>
      <div className="absolute inset-0">{webgl ? ready && <Lanyard frontImage="/img/badge-front-sa.webp" backImage="/img/badge-back-sa.webp" strapImage="/img/badge-strap.webp" cardColor="#f6f5f2" strapColor="#141417" size={.6} strapLength={.46} strapWidth={.62} cornerRadius={.28} finish="glossy" metal={light ? "graphite" : "silver"} breeze={.35} />
        : <Image src="/img/badge-front-sa.webp" alt="" width={1024} height={1440} className="mx-auto mt-20 w-[280px] rounded-3xl shadow-2xl" />}</div>
    </div>
  );
}
