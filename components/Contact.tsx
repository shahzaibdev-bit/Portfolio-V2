"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Check, Copy, Monitor, Moon, Sun } from "lucide-react";
import { me } from "@/lib/content";
import { ui } from "@/lib/sound";
import { setTheme, useStore } from "@/lib/store";
import { useInView } from "@/lib/hooks";
import { bubbles } from "./Fx";
import { Cta } from "./Cta";
import { Gap } from "./Section";

const cols: [string, [string, string][]][] = [["Work", [["BugChase", "#bugchase"], ["GMS Fans", "#gms"], ["CopperSync", "#coppersync"], ["Smaller builds", "#more"]]], ["Site", [["Stack", "#stack"], ["About", "#about"], ["Typing test", "/play"], ["Fingerprint wall", "/wall"]]], ["Social", [["LinkedIn", me.linkedin], ["GitHub", me.github], ["WhatsApp", me.whatsapp], ["Resume", "/Shahzaib_Ahmad_Resume.pdf"]]]];
const themes = [["light", "Light", Sun], ["system", "Same as my computer", Monitor], ["dark", "Dark", Moon]] as const;

export function Contact() {
  const foot = useRef<HTMLElement>(null);
  useGSAP(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; gsap.fromTo("[data-name]", { yPercent: 38 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: "[data-name]", start: "top bottom", end: "max", scrub: .4 } }); }, { scope: foot });
  const link = "relative inline-block transition-[color,transform] duration-300 ease-[cubic-bezier(.2,1.6,.4,1)] hover:translate-x-1.5 hover:text-fg";
  return (<>
    <section id="contact" aria-labelledby="contact-title" className="row"><div className="wrap hatch px-5 py-24 text-center md:py-36">
      <div data-rise="head"><h2 id="contact-title" className="h2 mx-auto max-w-[13em] !text-[clamp(2.7rem,5.6vw,5.1rem)]">Tell me what&apos;s slowing <span className="warm">your business down</span></h2></div>
      <p data-rise style={{ ["--i" as string]: 1 }} className="lead mx-auto mt-6 max-w-md text-muted">Describe the messy part. I&apos;ll reply with how I&apos;d fix it.</p>
      <div data-rise style={{ ["--i" as string]: 2 }} className="mt-9 flex flex-wrap items-center justify-center gap-4"><Cta href={`mailto:${me.email}`}>Email me</Cta><a href={me.whatsapp} target="_blank" rel="noreferrer" className="btn">WhatsApp</a></div>
    </div></section>
    <Gap />
    <footer ref={foot} className="row"><div className="wrap end overflow-hidden px-5 pt-14 md:px-9">
      <div className="flex flex-wrap justify-between gap-x-20 gap-y-10">
        <div className="flex flex-wrap gap-x-14 gap-y-10 md:gap-x-20">{cols.map(([t, l]) => <div key={t}><p className="label">{t}</p><ul className="mt-4 space-y-2.5 text-[.95rem] font-medium text-body">{l.map(([n, h]) => <li key={n}>{/^\/(wall|play)/.test(h) ? <Link href={h} data-snd="row" className={link}>{n}</Link> : <a href={h} data-snd="row" {...(/^http|pdf$/.test(h) ? { target: "_blank", rel: "noreferrer" } : {})} className={link}>{n}</a>}</li>)}</ul></div>)}</div>
        <div className="space-y-7 md:text-right"><Clock /><Email /></div>
      </div>
      <div className="mt-14 flex flex-wrap items-center justify-between gap-4 text-[.8rem] text-soft"><p>© 2026 Shahzaib Ahmad</p><p>Keyboard sounds from <a href="https://mechvibes.com" target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-4 hover:text-fg">Mechvibes</a>, trimmed, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-4 hover:text-fg">CC BY 4.0</a>. Badge physics from <a href="https://reactbits.dev" target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-4 hover:text-fg">React Bits</a>.</p><Themes /></div>
      <div data-name aria-hidden className="name relative mt-10 select-none md:-mx-4 md:mt-14">
        {(["dark", "light"] as const).map((t) => <Image key={t} src={`/img/name-serif-${t}.webp`} alt="" width={2960} height={580} sizes="1420px" className={`name-${t} h-auto w-full`} />)}
        <i className="soft" />
      </div>
    </div></footer>
  </>);
}

function Clock() {
  const ref = useRef<HTMLDivElement>(null), seen = useInView(ref), [t, set] = useState("");
  useEffect(() => { if (!seen) return; const f = () => set(new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit", timeZone: "Asia/Karachi" })); const a = setTimeout(f, 0), b = setInterval(f, 1000); return () => { clearTimeout(a); clearInterval(b); }; }, [seen]);
  return <div ref={ref}><p className="label">My local time</p><p className="mt-3 text-[.95rem] font-medium tabular-nums text-body">{t || "--:--"} <span className="text-soft">{me.place}</span></p></div>;
}
function Email() {
  const [ok, set] = useState(false);
  const copy = async (e: React.MouseEvent) => { const { clientX: x, clientY: y } = e; try { await navigator.clipboard.writeText(me.email); set(true); ui.win(false); if (x) bubbles(x, y, 9); setTimeout(() => set(false), 1800); } catch { location.href = "mailto:" + me.email; } };
  return <div><p className="label">Email</p><p className="mt-2 flex items-center gap-2.5 text-[.95rem] font-medium text-body md:justify-end"><a href={"mailto:" + me.email} className="break-all hover:text-fg max-sm:text-[.84rem]">{me.email}</a><button onClick={copy} data-snd="go" aria-label="Copy my email" className="go">{ok ? <Check size={15} /> : <Copy size={14} />}</button><span role="status" className="sr-only">{ok ? "Copied" : ""}</span></p></div>;
}
function Themes() {
  const theme = useStore((s) => s.theme), auto = useStore((s) => s.auto), on = auto ? "system" : theme;
  return <div role="group" aria-label="Theme" className="glass flex rounded-full p-1">{themes.map(([id, name, Icon]) => <button key={id} data-snd="tab" aria-pressed={on === id} aria-label={name} title={name} onClick={(e) => setTheme(id, e.clientX || innerWidth / 2, e.clientY || innerHeight)} className={`grid h-8 w-10 place-items-center rounded-full transition-colors ${on === id ? "text-fg [background:var(--bub)] [box-shadow:var(--bub-rim)]" : "hover:text-fg"}`}><Icon size={15} /></button>)}</div>;
}
