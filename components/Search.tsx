"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AtSign, CornerDownLeft, FileText, Fingerprint, House, Keyboard, Layers, Link2, Mail, Moon, Search as Glass, Sun, User, Volume2, VolumeX, type LucideIcon } from "lucide-react";
import { me, more, work } from "@/lib/content";
import { set, toggleTheme, useStore } from "@/lib/store";
import { key, ui } from "@/lib/sound";
import { useClient } from "@/lib/hooks";

type Item = { id: string; group: string; name: string; type: string; text: string; go: string; hue: [string, string]; icon?: LucideIcon; image?: string; rows: [string, string][]; act: string };
const pages: [string, string, LucideIcon, [string, string], string][] = [
  ["Home", "/#top", House, ["#6aa5ff", "#2f63ea"], "The start of the page, with a keyboard you can press."], ["Stack", "/#stack", Layers, ["#4fd8c0", "#12957f"], "Twenty-four tools as keycaps. Point at one to see where I used it."], ["Work", "/#work", FileText, ["#a98bff", "#6a3fe0"], "BugChase, GMS Fans and CopperSync, with screens and numbers."], ["About", "/#about", User, ["#ffb35c", "#ee7420"], "Who I am, plus a badge you can throw around."],
  ["Typing test", "/play", Keyboard, ["#ff9a6b", "#e8501f"], "Type on a full 3D keyboard and win new keycaps."], ["Fingerprint wall", "/wall", Fingerprint, ["#ff7fb0", "#d62a72"], "A 3D map of everyone who stopped by. Leave your print."], ["Contact", "/#contact", Mail, ["#6fdc7c", "#1f9e47"], "Tell me what's slowing your business down."],
];
const cover: Record<string, string> = { bugchase: "/img/bugchase.webp", gms: "/img/erp-dashboard.webp" };
const items: Item[] = [
  ...work.map((w): Item => ({ id: w.id, group: "Projects", name: w.name, type: "Case study", text: w.what, go: "/#" + w.id, hue: w.id === "coppersync" ? ["#c9793a", "#5a2b10"] : ["#5b6fb8", "#161b33"], image: cover[w.id], rows: [["Role", w.role], ["When", w.when], ["Built with", w.tech.slice(0, 3).join(", ")]], act: "Open" })),
  ...pages.map(([name, go, icon, hue, text]): Item => ({ id: name, group: "Pages", name, type: "Page", text, go, hue, icon, rows: [["Type", "Page"]], act: "Go there" })),
  ...more.map((m, i): Item => ({ id: m.name, group: "Smaller builds", name: m.name, type: m.url ? "Live" : "Project", text: m.what, go: m.url ?? "/#more", hue: [["#0f9d7a", "#0b5d6b"], ["#e8703a", "#a7352a"], ["#5a63ee", "#2f2a9c"], ["#1a78d6", "#123c8a"], ["#c0357f", "#6a1c63"], ["#7a8c1f", "#37520f"]][i] as [string, string], image: m.image, rows: [["Built with", m.tech]], act: m.url ? "Open site" : "Show" })),
  { id: "copy", group: "Elsewhere", name: "Copy my email", type: "Action", text: me.email, go: "copy", icon: AtSign, hue: ["#8d8d98", "#4a4a54"], rows: [["Type", "Action"]], act: "Copy" },
  ...([["Resume", "/Shahzaib_Ahmad_Resume.pdf", "My resume as a PDF."], ["LinkedIn", me.linkedin, "Connect with me on LinkedIn."], ["GitHub", me.github, "My code on GitHub."], ["WhatsApp", me.whatsapp, "Send me a message."]] as const).map(([name, go, text]): Item => ({ id: name, group: "Elsewhere", name, type: name === "Resume" ? "PDF" : "Link", text, go, icon: name === "Resume" ? FileText : Link2, hue: ["#8d8d98", "#4a4a54"], rows: [["Type", name === "Resume" ? "PDF" : "Link"]], act: "Open" })),
];

export function Search() {
  const [open, setOpen] = useState(false), trigger = useRef<HTMLButtonElement>(null), mac = useClient() && /Mac/.test(navigator.platform);
  const show = useCallback(() => { ui.open(); setOpen(true); }, []), hide = useCallback(() => { ui.shut(); setOpen(false); trigger.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { const f = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (open) hide(); else show(); } }; window.addEventListener("keydown", f); return () => window.removeEventListener("keydown", f); }, [open, show, hide]);
  useEffect(() => { if (!open) return; const l = window.__lenis; l?.stop(); return () => l?.start(); }, [open]);
  return (<>
    <button ref={trigger} onClick={show} data-snd="go" aria-label="Search" aria-haspopup="dialog" title={`Search (${mac ? "⌘" : "Ctrl"} K)`} className="glass grid size-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:text-fg"><Glass size={17} /></button>
    {open && createPortal(<Palette onClose={hide} />, document.body)}
  </>);
}

function Palette({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState(""), [n, setN] = useState(0), [copied, setCopied] = useState(false), router = useRouter(), list = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null), dark = useStore((s) => s.theme) === "dark", sfx = useStore((s) => s.sfx);
  const found = useMemo(() => { const w = q.toLowerCase().split(/\s+/).filter(Boolean); return items.filter((i) => { const t = `${i.name} ${i.type} ${i.group} ${i.text} ${i.rows.flat().join(" ")}`.toLowerCase(); return w.every((x) => t.includes(x)); }); }, [q]), it = found[Math.min(n, found.length - 1)];
  const go = async (i: Item) => {
    if (i.go === "copy") { try { await navigator.clipboard.writeText(me.email); setCopied(true); ui.pop(); setTimeout(() => setCopied(false), 1600); } catch { location.assign("mailto:" + me.email); } return; }
    onClose(); if (/^https?:|\.pdf$/.test(i.go)) window.open(i.go, "_blank", "noopener"); else if (i.go.startsWith("/#")) { const el = document.querySelector<HTMLElement>(i.go.slice(1)); if (window.__lenis && el) requestAnimationFrame(() => window.__lenis?.scrollTo(el, { duration: 1.4 })); else el?.scrollIntoView(); } else router.push(i.go);
  };
  const step = (d: number) => { if (!found.length) return; const k = (Math.min(n, found.length - 1) + d + found.length) % found.length; setN(k); ui.pip(k); requestAnimationFrame(() => list.current?.querySelector(`[data-n="${k}"]`)?.scrollIntoView({ block: "nearest" })); };
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); onClose(); } else if (e.key === "ArrowDown") { e.preventDefault(); step(1); } else if (e.key === "ArrowUp") { e.preventDefault(); step(-1); }
    else if (e.key === "Enter" && it && !(e.target as HTMLElement).closest("button")) { e.preventDefault(); void go(it); }
    else if (e.key === "Tab") { const f = [...box.current!.querySelectorAll<HTMLElement>("input,button")], a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  };
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center p-3 md:p-6" onKeyDown={keys} data-lenis-prevent>
      <div className="absolute inset-0 animate-[page_.3s] bg-black/45 backdrop-blur-[3px] [[data-theme=light]_&]:bg-white/45" onClick={onClose} />
      <div ref={box} role="dialog" aria-modal="true" aria-label="Search the site" className="glass relative flex h-[min(600px,86svh)] w-full max-w-[890px] animate-[palette_.5s_cubic-bezier(.2,1.5,.4,1)] flex-col overflow-hidden rounded-[26px]">
        <label className="flex h-[62px] shrink-0 items-center gap-3 px-5 text-muted"><Glass size={19} /><input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setN(0); key("KeyD", false, .35); }} role="combobox" aria-expanded aria-controls="found" aria-activedescendant={it ? "f-" + it.id : undefined} aria-label="Search projects, pages and links" placeholder="Search projects, pages, links..." className="h-full flex-1 bg-transparent text-[1.15rem] tracking-tight text-fg outline-none placeholder:text-soft" /></label>
        <div className="grid min-h-0 flex-1 md:grid-cols-[1fr_1.02fr]">
          <div ref={list} id="found" role="listbox" aria-label="Results" className="overflow-y-auto px-3 pb-20 [scrollbar-width:thin]">
            {found.map((i, k) => <div key={i.id}>
              {found[k - 1]?.group !== i.group && <p className="px-2 pb-1 pt-3 text-[.82rem] text-soft">{i.group}</p>}
              <div id={"f-" + i.id} data-n={k} role="option" aria-selected={i === it} data-snd="none" onPointerMove={() => { if (k !== n) { setN(k); ui.pip(k); } }} onClick={() => void go(i)} className={`flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors ${i === it ? "bg-[#ffffff17] [[data-theme=light]_&]:bg-[#0000000f]" : ""}`}>
                <span className="grid h-7 w-8 shrink-0 place-items-center overflow-hidden rounded-[8px] text-white transition-transform duration-300 ease-[cubic-bezier(.2,1.9,.4,1)]" style={{ background: `linear-gradient(${i.hue[0]}, ${i.hue[1]})`, boxShadow: "inset 0 1px 0 #ffffff66, 0 2px 5px -1px #0006", transform: i === it ? "scale(1.16) rotate(-4deg)" : "none" }}>{i.icon ? <i.icon size={15} /> : i.image ? <Image src={i.image} alt="" width={64} height={48} className="h-full w-full object-cover object-top" /> : <b className="text-xs">{i.name[0]}</b>}</span>
                <span className="min-w-0 flex-1 truncate font-medium text-body">{i.name}</span><span className="text-[.84rem] text-soft">{i.id === "copy" && copied ? "Copied" : i.type}</span>
              </div>
            </div>)}
            {!found.length && <p className="px-2 py-8 text-muted">Nothing matches &quot;{q}&quot;. Try a project name or a tool.</p>}
          </div>
          {it && <div className="hidden min-h-0 overflow-hidden px-4 pt-2 md:block"><div key={it.id} className="animate-[rise_.35s_cubic-bezier(.2,1,.3,1)]">
            <div className="relative grid aspect-[16/8.6] place-items-center overflow-hidden rounded-2xl text-white" style={{ background: `linear-gradient(140deg, ${it.hue[0]}, ${it.hue[1]})`, boxShadow: "inset 0 1px 0 #ffffff55, 0 14px 30px -16px #000a" }}>{it.image ? <Image src={it.image} alt="" fill sizes="430px" className="object-cover object-top" /> : it.icon ? <it.icon size={76} strokeWidth={1.2} className="drop-shadow-[0_10px_14px_#0006]" /> : <span className="px-6 text-center font-serif text-5xl">{it.name}</span>}</div>
            <p className="mt-4 text-[1.12rem] font-semibold tracking-tight">{it.name}</p><p className="mt-1 line-clamp-3 break-words text-[.93rem] text-muted">{it.text}</p>
            <dl className="mt-3 text-[.88rem]">{it.rows.map(([a, b]) => <div key={a} className="flex justify-between gap-6 border-t border-line py-2.5"><dt className="text-soft">{a}</dt><dd className="truncate font-medium text-body">{b}</dd></div>)}</dl>
          </div></div>}
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-solid to-transparent p-3 pt-8 [&>*]:pointer-events-auto">
          <div className="flex gap-2"><button data-snd="go" className="btn !min-h-10 !w-10 !p-0" aria-label={dark ? "Use the light theme" : "Use the dark theme"} onClick={(e) => toggleTheme(e.clientX || undefined, e.clientY || undefined)}>{dark ? <Moon size={16} /> : <Sun size={16} />}</button><button data-snd="go" className="btn !min-h-10 !w-10 !p-0" aria-label={sfx ? "Turn sounds off" : "Turn sounds on"} onClick={() => set({ sfx: !sfx })}>{sfx ? <Volume2 size={16} /> : <VolumeX size={16} />}</button></div>
          <div className="flex gap-2">{it && <button className="btn !min-h-10 !px-4 !text-[.88rem]" onClick={() => void go(it)}>{it.id === "copy" && copied ? "Copied" : it.act} <CornerDownLeft size={14} /></button>}<button className="btn !min-h-10 !px-4 !text-[.88rem]" onClick={onClose}>Close <kbd className="font-sans text-[.7rem] text-soft">esc</kbd></button></div>
        </div>
      </div>
    </div>
  );
}
