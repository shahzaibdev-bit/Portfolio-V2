"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { skills } from "@/lib/content";
import { afterIntro } from "@/lib/intro";
import { key } from "@/lib/sound";
import { useCalm, useInView, useWebGL } from "@/lib/hooks";
import { Heading } from "./Section";

const Scene = dynamic(() => import("./keyboard/SkillScene"), { ssr: false });
export function Stack() {
  const ref = useRef<HTMLElement>(null), near = useInView(ref, "200px"), webgl = useWebGL(), calm = useCalm(), [name, setName] = useState("TypeScript"), was = useRef("TypeScript"), [warm, setWarm] = useState(false), [shown, setShown] = useState(false), s = skills.find((k) => k.name === name)!;
  const pick = useCallback((n: string, press: boolean) => { if (press) { key("KeyG"); setTimeout(() => key("KeyG", true), 80); } else if (was.current !== n) key("KeyJ", true, .8); was.current = n; setName(n); }, [setName]);
  // Draw a few frames early so the keyboard is ready before it scrolls into view.
  useEffect(() => { const a = afterIntro(() => setWarm(true), 1900), b = afterIntro(() => setWarm(false), 3400); return () => { a(); b(); }; }, []);
  if ((near || warm) && !shown) setShown(true);
  return (
    <section ref={ref} id="stack" aria-labelledby="stack-title">
      <Heading label="The stack" id="stack-title">Every key is something <span className="warm">I build with</span></Heading>
      <div className="row"><div className="wrap grid items-center lg:grid-cols-[1.35fr_1fr]">
        <div className="relative h-[360px] md:h-[580px]">{webgl && (near || warm || shown) && <Scene active={near || warm} calm={calm} current={name} onPick={pick} onLeave={() => {}} />}</div>
        <div data-rise className="rule-lg px-5 pb-10 md:px-9 lg:self-stretch lg:py-16">
          <div aria-live="polite" className="min-h-[11.5rem]">
            <p className="label !text-accent">{s.group}</p><h3 className="h2 mt-3">{s.name}</h3><p className="lead mt-3 max-w-sm">{s.note}</p>
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">{skills.map((k) => <button key={k.name} data-snd="none" aria-pressed={k.name === name} onPointerEnter={(e) => e.pointerType !== "touch" && pick(k.name, false)} onClick={() => pick(k.name, true)} className={`pill !py-1.5 hover:scale-110 active:scale-x-110 active:scale-y-90 ${k.name === name ? "!bg-fg !text-bg" : "hover:text-fg"}`}>{k.name}</button>)}</div>
        </div>
      </div></div>
    </section>
  );
}
