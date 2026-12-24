"use client";
import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Bug, Factory, Fan, Sparkle } from "lucide-react";
import { more, work } from "@/lib/content";
import { icons } from "@/lib/icons";
import { ui } from "@/lib/sound";
import { Heading } from "./Section";
import { CopperMock } from "./Mock";
gsap.registerPlugin(ScrollTrigger, useGSAP);

const looks = {
  bugchase: { icon: Bug, line: ["Bugs reported, triaged,", "fixed and paid for"], bg: "radial-gradient(90% 70% at 50% 0%, #3b4a7a 0%, #161b33 48%, #0b0d18 100%)", chip: "linear-gradient(#ffffff, #cfd6ea)", ink: "#11162b", hue: "#7f9bff" },
  gms: { icon: Fan, line: ["One system from raw copper", "to a paid invoice"], bg: "radial-gradient(90% 70% at 50% 0%, #a3172b 0%, #560a18 50%, #24050b 100%)", chip: "linear-gradient(#ff5c6f, #c4122b)", ink: "#fff", hue: "#ff5c6f" },
  coppersync: { icon: Factory, line: ["Three approvals,", "one balanced ledger"], bg: "radial-gradient(90% 70% at 50% 0%, #a65a24 0%, #4b2410 50%, #1d0e07 100%)", chip: "linear-gradient(#ffb979, #cf6a2a)", ink: "#2a1206", hue: "#ff9d57" },
} as const;

export function Work() {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.utils.toArray<HTMLElement>("[data-shot]").forEach((el) => { gsap.fromTo(el, { yPercent: 16 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top 96%", end: "top 22%", scrub: .5 } }); });
    gsap.utils.toArray<HTMLElement>("[data-float]").forEach((el) => { gsap.fromTo(el, { y: 90, rotate: 5 }, { y: -26, rotate: -2, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: .8 } }); });
  }, { scope: ref });
  return (
    <section ref={ref} id="work" aria-labelledby="work-title">
      <Heading label="Case studies" id="work-title">Systems people <span className="warm">rely on</span></Heading>
      {work.map((w, n) => { const k = looks[w.id as keyof typeof looks], Icon = k.icon; return (
        <article key={w.id} id={w.id} className="row"><div className="wrap grid lg:grid-cols-[1.5fr_1fr]">
          <div className="hatch p-3 md:py-14">
            <div data-rise data-tip={w.url ? "Open " + w.name : "Private system"} className="lean group relative rounded-[26px] p-2 shadow-[0_40px_70px_-40px_#000,0_0_0_1px_var(--line)]" style={{ background: "var(--bezel)" }} data-snd="card" data-note={n * 2}>
              {w.url && <a href={w.url} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden data-snd="none" onClick={() => ui.pop()} className="absolute inset-0 z-20 rounded-[26px]" />}
              <div className="relative flex aspect-[4/3.55] flex-col items-center overflow-hidden rounded-[19px] text-center text-white sm:aspect-[16/11]" style={{ background: k.bg, boxShadow: "inset 0 1px 0 #ffffff24, inset 0 0 0 1px #ffffff10" }}>
                <span className="mt-[7%] grid size-14 place-items-center rounded-2xl transition-transform duration-700 ease-[cubic-bezier(.2,1.5,.4,1)] group-hover:-translate-y-1 group-hover:-rotate-6 md:size-[4.5rem]" style={{ background: k.chip, color: k.ink, boxShadow: "inset 0 1px 0 #ffffff80, 0 16px 30px -12px #000c" }}><Icon className="size-1/2" strokeWidth={1.7} /></span>
                <p className="mt-4 text-base font-medium leading-snug tracking-tight md:text-lg">{k.line[0]}<br />{k.line[1]}</p>
                <div className="relative mt-[5%] w-[90%] flex-1">
                  <div data-shot className="@container absolute inset-x-0 top-0 aspect-[16/10] overflow-hidden rounded-t-xl shadow-[0_-10px_50px_-10px_#0009,0_0_0_1px_#ffffff1f] will-change-transform">
                    {w.id === "coppersync" ? <div role="img" aria-label={w.alt} className="h-full text-left transition-transform duration-1000 ease-[cubic-bezier(.2,.9,.2,1)] origin-top group-hover:scale-[1.03]"><CopperMock /></div> : <Image src={w.image!} alt={w.alt} fill sizes="(max-width: 1024px) 92vw, 760px" className="object-cover object-top transition-transform duration-1000 ease-[cubic-bezier(.2,.9,.2,1)] origin-top group-hover:scale-[1.03]" />}
                  </div>
                  {w.second && <div data-float className="absolute -right-[3%] top-[24%] w-[46%] overflow-hidden rounded-lg shadow-[0_24px_50px_-14px_#000d,0_0_0_1px_#ffffff2e]"><Image src={w.second} alt={w.secondAlt!} width={900} height={562} className="w-full" /></div>}
                </div>
                {w.caption && <p className="absolute bottom-3 left-3 rounded-full bg-black/70 px-3 py-1 text-[.7rem]">{w.caption}</p>}
              </div>
            </div>
          </div>
          <div className="rule-lg">
            <div className="px-5 pb-12 pt-4 md:px-9 lg:sticky lg:top-24 lg:py-14">
              <div data-rise className="flex items-baseline gap-3"><h3 className="h3">{w.name}</h3><span className="label">{w.role}, {w.when}</span></div>
              <ul data-rise style={{ ["--i" as string]: 1 }} className="mt-4 flex flex-wrap gap-1.5">{w.tech.map((t) => <li key={t} data-snd="chip" className="pill hover:-translate-y-0.5 hover:scale-110 hover:text-fg">{t}</li>)}</ul>
              <p data-rise style={{ ["--i" as string]: 2 }} className="lead mt-6">{w.what}</p>
              <ul data-rise style={{ ["--i" as string]: 3 }} className="mt-6 space-y-3.5 text-[.94rem] leading-[1.45] text-muted">{w.points.map((p) => <li key={p} className="flex gap-3.5"><Sparkle size={14} fill="currentColor" className="mt-1 shrink-0" style={{ color: k.hue }} />{p}</li>)}</ul>
              <dl data-rise style={{ ["--i" as string]: 4 }} className="mt-8 grid grid-cols-3 gap-4 border-t border-line pt-6">{w.stats.map(([v, l]) => <div key={l} className="flex flex-col-reverse justify-end"><dt className="mt-1 text-[.8rem] leading-tight text-soft">{l}</dt><dd className="h3">{v}</dd></div>)}</dl>
              {w.url && <a href={w.url} target="_blank" rel="noreferrer" data-snd="go" className="group mt-8 inline-flex items-center gap-3 font-medium text-body hover:text-fg">{w.urlLabel}<span className="go !size-8"><ArrowUpRight size={15} /></span></a>}
            </div>
          </div>
        </div></article>); })}
    </section>
  );
}

const covers: { a: string; b: string; bg: string; marks: string[] }[] = [
  { a: "Salon", b: "bookings", bg: "linear-gradient(135deg, #0f9d7a, #0b5d6b)", marks: ["expo", "firebase"] }, { a: "Real-time", b: "chat", bg: "linear-gradient(135deg, #e8703a, #a7352a)", marks: ["react", "mongodb"] }, { a: "Gemini-style", b: "chatbot", bg: "linear-gradient(135deg, #5a63ee, #2f2a9c)", marks: ["googlegemini", "react"] },
  { a: "Live crypto", b: "dashboard", bg: "linear-gradient(135deg, #1a78d6, #123c8a)", marks: ["react", "javascript"] }, { a: "LinkedIn", b: "autopilot", bg: "linear-gradient(135deg, #c0357f, #6a1c63)", marks: ["n8n", "whatsapp"] }, { a: "Email", b: "assistant", bg: "linear-gradient(135deg, #7a8c1f, #37520f)", marks: ["n8n", "whatsapp"] },
];
export function More() {
  const row = useRef<HTMLUListElement>(null), drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  return (
    <section id="more" aria-labelledby="more-title">
      <Heading label="Smaller builds" id="more-title" left aside={<p className="label pb-2 max-md:hidden">Drag to see more</p>}>Built, shipped <span className="warm">and learned from</span></Heading>
      <div className="row calm"><div className="wrap hatch overflow-hidden">
        <ul ref={row} data-lenis-prevent-touch data-cur="grab" className="bare flex cursor-grab gap-3 overflow-x-auto p-3 active:cursor-grabbing"
          onPointerDown={(e) => { if (e.pointerType === "mouse" && row.current) drag.current = { x: e.clientX, left: row.current.scrollLeft, moved: false }; }}
          onPointerMove={(e) => { const d = drag.current; if (!d || !row.current) return; if (Math.abs(e.clientX - d.x) > 5) d.moved = true; if (d.moved) row.current.scrollLeft = d.left - (e.clientX - d.x); }}
          onPointerUp={() => { setTimeout(() => { drag.current = null; }, 0); }} onPointerLeave={() => { drag.current = null; }} onClickCapture={(e) => { if (drag.current?.moved) { e.preventDefault(); e.stopPropagation(); } }} onDragStart={(e) => e.preventDefault()}>
          {more.map((p, i) => { const c = covers[i], body = (<>
            <div className="relative m-2 aspect-[16/9.4] overflow-hidden rounded-[15px] text-white" style={{ background: c.bg, boxShadow: "inset 0 1px 0 #ffffff40, inset 0 0 0 1px #ffffff1a" }}>
              <p className="absolute left-5 top-5 z-10 text-[1.75rem] font-semibold leading-[1.02] tracking-[-.04em]">{c.a}<br /><span className="opacity-70">{c.b}</span></p>
              {p.image ? <div className="absolute -bottom-3 -right-4 w-[56%] rotate-[-6deg] overflow-hidden rounded-xl shadow-[0_20px_40px_-12px_#000a,0_0_0_1px_#ffffff40] transition-transform duration-700 ease-[cubic-bezier(.2,1.2,.3,1)] group-hover:-translate-y-2 group-hover:rotate-[-2deg]"><Image src={p.image} alt="" width={440} height={260} className="aspect-[16/10] w-full object-cover" /></div>
                : <div className="absolute bottom-5 right-5 flex gap-2.5 transition-transform duration-700 ease-[cubic-bezier(.2,1.2,.3,1)] group-hover:-translate-y-1.5">{c.marks.map((m, j) => <span key={m} className={`grid size-16 place-items-center rounded-2xl bg-white/15 shadow-[inset_0_1px_0_#ffffff59,0_16px_30px_-12px_#0009] ${j ? "rotate-6" : "-rotate-6"}`}><svg viewBox="0 0 24 24" className="size-8" fill="#fff"><path d={icons[m].path} /></svg></span>)}</div>}
            </div>
            <div className="flex min-h-[8.4rem] flex-col px-5 pb-5 pt-2"><p className="label">{p.tech}</p><p className="title mt-2">{p.name}</p><p className="mt-1 pr-10 text-[.9rem] leading-snug text-muted">{p.what}</p></div>
            {p.url && <span className="go absolute bottom-4 right-4"><ArrowUpRight size={15} /></span>}</>), cls = "card group h-full"; return (
            <li key={p.name} data-rise style={{ ["--i" as string]: Math.min(i, 3) }} className="w-[min(396px,82vw)] shrink-0">{p.url ? <a href={p.url} target="_blank" rel="noreferrer" draggable={false} className={cls} data-snd="card" data-note={i + 1} data-tip="Open site">{body}</a> : <div className={cls} data-snd="card" data-note={i + 1} data-tip="Drag">{body}</div>}</li>); })}
        </ul>
      </div></div>
    </section>
  );
}
