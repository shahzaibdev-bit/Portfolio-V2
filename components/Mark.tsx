"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Cta } from "./Cta";
import { sky } from "@/lib/sky";
import { ui } from "@/lib/sound";
import { useCalm } from "@/lib/hooks";

/** The stars gather into a fingerprint. Clicking it flies through into the wall. */
export function Mark() {
  const ref = useRef<HTMLElement>(null), router = useRouter(), calm = useCalm(), [going, setGoing] = useState(false);
  useGSAP(() => { ScrollTrigger.create({ trigger: ref.current, start: "top 70%", end: "bottom 45%", onUpdate: (s) => { sky.print = Math.min(1, Math.min(s.progress / .34, (1 - s.progress) / .16)); }, onLeave: () => { sky.print = 0; }, onLeaveBack: () => { sky.print = 0; } }); });
  useEffect(() => { router.prefetch("/wall"); return () => { sky.print = sky.hover = sky.dive = 0; document.documentElement.style.overflow = ""; }; }, [router]);
  const enter = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || calm) return; e.preventDefault(); if (going) return;
    setGoing(true); sky.dive = 1; ui.dive(); window.__lenis?.stop(); setTimeout(() => router.push("/wall"), 820);
  };
  const hot = (v: number) => () => { if (v) ui.whoop(4); sky.hover = v; };
  return (
    <section ref={ref} id="mark" aria-labelledby="mark-title" className="row">
      <div className="wrap h-[175vh]"><div className="sticky top-0 flex h-svh flex-col items-center justify-end pb-24 text-center md:pb-10">
        <Link href="/wall" prefetch data-snd="none" data-cur="hand" onClick={enter} onPointerEnter={hot(1)} onPointerLeave={hot(0)} onFocus={hot(1)} onBlur={hot(0)} aria-label="Open the fingerprint wall" className="absolute left-1/2 top-1/2 h-[min(58svh,150vw)] w-[min(43svh,86vw)] -translate-x-1/2 -translate-y-[54%] rounded-[50%]" />
        <div className={`transition duration-500 ${going ? "scale-95 opacity-0" : ""}`}><p className="label">The wall</p><h2 id="mark-title" className="h2 mt-2 [text-shadow:0_0_30px_var(--bg)]">Leave your fingerprint</h2>
          <div className="mt-6"><Cta href="/wall" onClick={enter}>Open the wall</Cta></div></div>
      </div></div>
    </section>
  );
}
