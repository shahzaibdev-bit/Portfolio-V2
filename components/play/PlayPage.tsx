"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Keyboard, Moon, RotateCcw, Share2, Sun, Volume2, VolumeX } from "lucide-react";
import { board, type Tone } from "../keyboard/board";
import { charFor, codeFor, keys } from "../keyboard/layout";
import { bubbles } from "../Fx";
import { Logo } from "../Logo";
import { CapIcon, Word } from "./bits";
import { Share } from "./Share";
import { deck } from "./deck";
import { earned, nextSet, sets, type CapSet } from "@/lib/rewards";
import { key as keySound, loadKeys, ui, type SwitchKind } from "@/lib/sound";
import { get, set as store, toggleTheme, useStore } from "@/lib/store";
import { makeText, plain, type Test } from "@/lib/typing";
import { useCalm, usePhone, useWebGL } from "@/lib/hooks";

const Scene = dynamic(() => import("./PlayScene"), { ssr: false });
const known = new Set(keys.map((k) => k.code)), switches: SwitchKind[] = ["creamy", "thocky", "clicky"];
type Phase = "ready" | "run" | "done";
type Result = { wpm: number; acc: number; secs: number; best: boolean; prize: CapSet | null; fresh: boolean; counts: boolean };
const editable = (t: EventTarget | null, own: Element | null) => t instanceof HTMLElement && t !== own && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
/** Phone keyboards like to swap in curly quotes and long dashes. */
const straight = (c: string) => ({ "\u2018": "'", "\u2019": "'", "\u201c": '"', "\u201d": '"', "\u2013": "-", "\u2014": "-", "\u00a0": " " })[c] ?? c;
const right = (typed: string, text: string) => { let n = 0; for (let i = 0; i < typed.length; i++) if (typed[i] === text[i]) n++; return n; };

export function PlayPage() {
  const box = useRef<HTMLTextAreaElement>(null), again = useRef<HTMLButtonElement>(null), router = useRouter(), calm = useCalm(), phone = usePhone(), caps = useStore((s) => sets.find((k) => k.id === s.caps)), webgl = useWebGL() && !phone, root = useRef<HTMLElement>(null), test = useStore((s) => s.test);
  const [phase, setPhase] = useState<Phase>("ready"), [text, setText] = useState(""), [typed, setTyped] = useState(""), [clock, setClock] = useState(0), [result, setResult] = useState<Result | null>(null), [away, setAway] = useState(false), [leaving, setLeaving] = useState(false), [open, setOpen] = useState(false);
  const live = useRef({ phase: "ready" as Phase, test: plain, text: "", typed: "", hits: 0, miss: 0, start: 0, buf: "", marks: [] as number[] });
  const groups = useMemo(() => deck(test), [test]), zen = test.mode === "zen";
  const go = useCallback((p: Phase) => { live.current.phase = p; setPhase(p); }, []);
  const hint = useCallback(() => { const l = live.current; board.next = l.phase === "done" || l.test.mode === "zen" ? null : codeFor(l.text[l.typed.length] ?? ""); }, []);

  const begin = useCallback((focus = true) => {
    const l = live.current; Object.assign(l, { test: get().test, text: makeText(get().test), typed: "", hits: 0, miss: 0, start: 0, buf: "", marks: [] }); if (box.current) box.current.value = "";
    setText(l.text); setTyped(""); setClock(0); setResult(null); go("ready"); hint(); if (focus) box.current?.focus({ preventScroll: true });
  }, [go, hint]);
  const finish = useCallback(() => {
    const l = live.current; if (l.phase !== "run") return; const secs = l.test.mode === "time" ? l.test.time : Math.max(.5, (performance.now() - l.start) / 1000), free = l.test.mode === "zen", ok = free ? l.typed.length : right(l.typed, l.text);
    const wpm = Math.round(ok / 5 / (secs / 60)), acc = Math.round((l.hits / Math.max(1, l.hits + l.miss)) * 100), counts = !free && acc >= 60, { best, runs } = get(), prize = counts ? earned(wpm) : null, fresh = !!prize && prize.min > (earned(best)?.min ?? 0), top = counts && wpm > best;
    setResult({ wpm, acc, secs, best: top, prize, fresh, counts }); store({ runs: runs + 1, ...(counts ? { last: wpm, best: Math.max(best, wpm) } : {}), ...(fresh ? { caps: prize!.id } : {}) }); go("done"); board.next = null; board.down.clear(); box.current?.blur();
    if (top && prize) { board.celebrate([prize.alpha, prize.mod, prize.accent, prize.glow]); ui.win(true); bubbles(innerWidth / 2, innerHeight * .45, 16, 260); } else { board.ripple(); ui.win(false); }
  }, [go]);
  const type = useCallback((ch: string): Tone => {
    const l = live.current; if (l.phase === "ready") { l.start = performance.now(); go("run"); } if (l.phase !== "run") return "ok";
    if (l.test.mode === "zen") { l.typed += ch; l.text = l.typed; l.hits++; setText(l.text); setTyped(l.typed); return "ok"; }
    const at = l.typed.length, want = l.text[at], c = l.test.punct ? ch : ch.toLowerCase(), ok = c === want; if (ok) l.hits++; else { l.miss++; ui.wrong(); if (phone) navigator.vibrate?.(18); }
    // Words stay lined up after a slip: extra letters wait at the space, and an early space jumps to the next word.
    if (ok || (c !== " " && want !== " ")) l.typed += c; else if (c === " " && at > 0 && l.text[at - 1] !== " ") { const end = l.text.indexOf(" ", at); if (end > 0) l.typed += "\0".repeat(end - at) + " "; }
    setTyped(l.typed); hint(); if (l.typed.length >= l.text.length) finish(); return ok ? "ok" : "bad";
  }, [go, hint, finish, phone]);
  const back = useCallback(() => { const l = live.current; l.typed = l.typed.slice(0, -1); if (l.test.mode === "zen") { l.text = l.typed; setText(l.text); } setTyped(l.typed); hint(); }, [hint]);
  const leave = useCallback(() => { ui.leave(); setLeaving(true); setTimeout(() => router.push("/"), calm ? 0 : 300); }, [router, calm]);
  const option = useCallback((id: string) => {
    const o = deck(get().test).flatMap((g) => g.items).find((i) => i.id === id); if (!o || o.off) return; keySound("Enter"); setTimeout(() => keySound("Enter", true), 90); if (!o.on || o.toggle) ui.plop(); store({ test: { ...get().test, ...o.set } as Test }); begin(!phone);
  }, [begin, phone]);

  useEffect(() => { const id = requestAnimationFrame(() => { setLeaving(false); begin(!phone); }); router.prefetch("/"); return () => { cancelAnimationFrame(id); board.next = null; board.down.clear(); }; }, [begin, router, phone]);
  useEffect(() => { if (phase !== "run") return; const t = setInterval(() => { const l = live.current, s = (performance.now() - l.start) / 1000; setClock(s); if (l.test.mode === "time" && s >= l.test.time) finish(); }, 100); return () => clearInterval(t); }, [phase, finish]);
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const l = live.current, on = l.phase !== "done"; if (editable(e.target, box.current) || document.querySelector('[role="dialog"][aria-modal]')) return; const button = e.target instanceof HTMLElement && !!e.target.closest("a,button"), mod = e.ctrlKey || e.metaKey || e.altKey;
      if (e.key === "Escape") { keySound("Escape"); board.tap("Escape"); if (l.phase === "run") begin(); else leave(); return; }
      if (e.repeat) { if (on && e.key === "Backspace") { e.preventDefault(); back(); } else if (on && e.key.length === 1 && !mod) e.preventDefault(); return; }
      let tone: Tone = "ok";
      if (on && e.key === "Tab" && !e.shiftKey && !button) { e.preventDefault(); again.current?.focus(); }
      else if (on && e.key === "Enter" && e.shiftKey && l.test.mode === "zen") { e.preventDefault(); finish(); }
      else if (on && !mod) { if (e.key === "Backspace") { e.preventDefault(); back(); } else if (e.key.length === 1 && !(button && e.key === " ")) { e.preventDefault(); tone = type(e.key); if (button) box.current?.focus({ preventScroll: true }); } }
      else if (!on && e.key === "Enter" && !button) { e.preventDefault(); begin(); }
      if (known.has(e.code)) { board.press(e.code, tone); keySound(e.code); }
      else if (phone && (e.key.length === 1 || e.key === "Backspace")) keySound(codeFor(e.key) ?? "KeyF");
    };
    const up = (e: KeyboardEvent) => { if (board.down.has(e.code)) { board.release(e.code); keySound(e.code, true); } }, blur = () => { board.down.clear(); setAway(true); }, focus = () => setAway(false);
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", blur); window.addEventListener("focus", focus);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", blur); window.removeEventListener("focus", focus); };
  }, [back, begin, finish, leave, type, phone]);

  // On phones the page is exactly as tall as the space above the device's keyboard.
  useEffect(() => {
    const v = window.visualViewport, el = root.current; if (!phone || !v || !el) return;
    const fit = () => { el.style.setProperty("--vh", v.height + "px"); el.style.setProperty("--vt", v.offsetTop + "px"); }; fit(); v.addEventListener("resize", fit); v.addEventListener("scroll", fit);
    return () => { v.removeEventListener("resize", fit); v.removeEventListener("scroll", fit); el.style.removeProperty("--vh"); el.style.removeProperty("--vt"); };
  }, [phone]);
  /** Phone keyboards send text, not keys, and may rewrite a whole word, so compare the hidden box with what it held before.
      marks[i] is how much had been typed before character i of the box, so taking letters back is always exact. */
  const onInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const v = e.currentTarget.value, l = live.current; if (l.phase === "done") return; let same = 0; while (same < v.length && same < l.buf.length && v[same] === l.buf[same]) same++;
    if (same < l.buf.length) { l.typed = l.typed.slice(0, l.marks[same]); l.marks.length = same; if (l.test.mode === "zen") { l.text = l.typed; setText(l.text); } setTyped(l.typed); hint(); board.tap("Backspace"); keySound("Backspace"); }
    for (const raw of v.slice(same).split("")) { l.marks.push(l.typed.length); if (raw === "\n") continue; const c = straight(raw), code = codeFor(c), tone = type(c); if (code) { board.tap(code, tone); keySound(code); } }
    l.buf = v;
  };
  const press = useCallback((code: string) => {
    const l = live.current, c = charFor(code, board.down.has("ShiftLeft") || board.down.has("ShiftRight")); let tone: Tone = "ok";
    if (code === "Theme") toggleTheme(); else if (code === "Music") store({ music: !get().music }); else if (code === "Escape") begin(); else if (l.phase !== "done") { if (code === "Backspace") back(); else if (c) tone = type(c); }
    board.press(code, tone); keySound(code);
  }, [back, begin, type]);
  const release = useCallback((code: string) => { if (board.down.has(code)) { board.release(code); keySound(code, true); } }, []);
  const drag = useRef<{ x: number; y: number } | null>(null);

  const n = zen ? typed.length : right(typed, text), secs = Math.max(1, clock), left = zen ? `${Math.floor(clock)}` : test.mode === "time" ? `${Math.max(0, Math.ceil(test.time - clock))}` : `${typed ? typed.split(" ").length - (typed.endsWith(" ") ? 1 : 0) : 0}/${text ? text.split(" ").length : 0}`;
  const acc = zen || !typed ? 100 : Math.round((n / typed.length) * 100);
  return (
    <main ref={root} style={phone && caps ? { ["--hot" as string]: caps.accent, ["--hot-ink" as string]: caps.accentInk, ["--tray-k" as string]: caps.mod, ["--tray-ki" as string]: caps.modInk, ["--tray" as string]: caps.shell } : undefined} data-phone={phone ? "" : undefined} data-open={open ? "" : undefined} onMouseDown={(e) => { if (phone && open && !(e.target instanceof HTMLTextAreaElement)) e.preventDefault(); }} className={`play fixed inset-0 select-none overflow-hidden bg-bg text-fg transition duration-300 ${leaving ? "scale-95 opacity-0" : "animate-[page_.5s_ease-out]"}`}>
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_55%_at_50%_78%,color-mix(in_oklab,var(--accent)_13%,transparent),transparent)]" />
      <div className="absolute inset-0" onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; }} onPointerMove={(e) => { const d = drag.current; if (!d || !e.buttons) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.hypot(dx, dy) > 8) { board.spin.y = Math.max(-1.1, Math.min(1.1, dx * .004)); board.spin.x = Math.max(-.55, Math.min(.45, dy * .003)); } }}
        onPointerUp={() => { if (board.spin.x || board.spin.y) ui.boing(); drag.current = null; board.spin.x = board.spin.y = 0; if (phase !== "done" && !phone) box.current?.focus({ preventScroll: true }); }} onPointerLeave={() => { drag.current = null; board.spin.x = board.spin.y = 0; }}>
        {webgl && <Scene active calm={calm} groups={groups} stage={phase} onOption={option} onPress={press} onRelease={release} />}
      </div>
      <textarea ref={box} aria-label="Type the text shown here" onInput={onInput} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} inputMode="text" enterKeyHint="done" data-gramm="false" autoCapitalize="off" autoComplete="off" autoCorrect="off" spellCheck={false} className="pointer-events-none absolute left-1/2 top-1/3 size-px resize-none text-base opacity-0" />

      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 mx-auto flex max-w-[1200px] items-start justify-between p-4 md:p-5 [&>*]:pointer-events-auto">
        <button data-snd="none" onClick={leave} className="key3d"><ArrowLeft size={16} /> Leave</button>
        <Side />
      </header>
      <Link href="/" onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); leave(); } }} data-snd="none" aria-label="Back to Shahzaib Ahmad's site" className="absolute left-1/2 top-7 z-20 -translate-x-1/2 text-[var(--logo)] transition-colors hover:text-fg max-[380px]:hidden"><Logo className="h-6" /></Link>

      {phase !== "done" && <>
        <div className={phone ? "trays bare" : webgl ? "[&:not(:focus-within)]:sr-only absolute inset-x-0 top-[170px] z-20 flex flex-wrap justify-center gap-2 px-4" : "absolute inset-x-0 top-20 z-20 flex flex-wrap justify-center gap-2 px-4"}>
          {groups.map((g) => <div key={g.id} role="group" aria-label={g.name} className={phone ? "tray" : "flex gap-1.5"}>{g.items.map((i) => <button key={i.id} data-snd="none" disabled={i.off} aria-pressed={i.on} onFocus={() => { board.hot = i.id; }} onBlur={() => { board.hot = null; }} onClick={() => option(i.id)} className={`key3d !h-10 !px-3 !text-xs ${i.on ? "hot" : ""}`}>{i.label}</button>)}</div>)}
        </div>
        <div onClick={() => { if (phone) box.current?.focus({ preventScroll: true }); }} className="play-text pointer-events-none absolute inset-x-0 z-10 mx-auto flex w-[min(1040px,100%-2.2rem)] flex-col justify-center" data-run={phase === "run" ? "" : undefined}>
          <div className={`flex items-baseline gap-6 transition duration-300 ${phase === "run" ? "" : "translate-y-2 opacity-0"}`}><span role="timer" className="font-serif text-[2.7rem] leading-none text-accent tabular-nums">{left}</span><span className="font-mono text-sm text-muted">{Math.round(n / 5 / (secs / 60))} wpm</span>{!zen && <span className="font-mono text-sm text-muted">{acc}%</span>}</div>
          <div className="relative mt-3"><Lines text={text} typed={typed} zen={zen} dim={away || (phone && !open && phase === "run")} />{(away || (phone && !open && phase === "run")) && <p className="absolute inset-0 grid place-items-center font-medium">{phone ? "Tap" : "Click"} here to keep typing</p>}</div>
          <div className="mt-4 flex items-center justify-center gap-4 text-[.82rem] text-soft"><button ref={again} data-snd="none" onClick={() => { keySound("Enter"); bubbles(innerWidth / 2, again.current!.getBoundingClientRect().top + 20, 5); begin(!phone || open); }} aria-label="Restart with new words" title="Restart" className="group key3d pointer-events-auto !h-11 !min-w-11 !px-0"><RotateCcw size={16} className="transition-transform duration-500 group-hover:-rotate-180" /></button>{phone && !open && <button data-snd="none" onClick={() => { keySound("Space"); box.current?.focus({ preventScroll: true }); }} className="key3d hot pointer-events-auto !h-[3.4rem] !px-6 !text-base"><Keyboard size={18} /> {phase === "run" ? "Keep typing" : "Tap to start typing"}</button>}<span className={phone ? "hidden" : ""}>{zen ? <><kbd className="rounded bg-chip px-1.5 py-1 font-mono text-muted">shift</kbd> + <kbd className="rounded bg-chip px-1.5 py-1 font-mono text-muted">enter</kbd> to finish</> : <><kbd className="rounded bg-chip px-1.5 py-1 font-mono text-muted">tab</kbd> + <kbd className="rounded bg-chip px-1.5 py-1 font-mono text-muted">enter</kbd> to restart</>}</span>{zen && phase === "run" && <button data-snd="none" onClick={finish} className="key3d hot pointer-events-auto !h-11">Finish</button>}</div>
        </div>
      </>}
      {phase === "done" && result && <Score r={result} phone={phone} onAgain={() => { keySound("Enter"); begin(); }} onLeave={leave} />}
    </main>
  );
}

function Side() {
  const theme = useStore((s) => s.theme), sfx = useStore((s) => s.sfx), sw = useStore((s) => s.switch);
  const next = () => { const k = switches[(switches.indexOf(sw) + 1) % 3]; store({ switch: k, sfx: true }); void loadKeys(k).then(() => ["KeyS", "KeyH", "KeyA", "Space"].forEach((c, i) => setTimeout(() => { board.tap(c); keySound(c); setTimeout(() => keySound(c, true), 78); }, i * 125))); };
  return (
    <div className="flex gap-2">
      <button data-snd="none" onClick={next} aria-label={`Keyboard sound: ${sw}. Change it.`} title="Change the keyboard sound" className="key3d capitalize max-sm:hidden">{sw}</button>
      <button data-snd="none" onClick={() => { store({ sfx: !sfx }); keySound("Enter"); }} aria-label={sfx ? "Turn sounds off" : "Turn sounds on"} className="key3d !px-0">{sfx ? <Volume2 size={17} /> : <VolumeX size={17} />}</button>
      <button data-snd="none" onClick={(e) => { keySound("Enter"); toggleTheme(e.clientX || undefined, e.clientY || undefined); }} aria-label={theme === "dark" ? "Use the light theme" : "Use the dark theme"} className="key3d hot !px-0">{theme === "dark" ? <Sun size={17} /> : <Moon size={16} />}</button>
    </div>
  );
}

function Lines({ text, typed, zen, dim }: { text: string; typed: string; zen: boolean; dim: boolean }) {
  const area = useRef<HTMLDivElement>(null), caret = useRef<HTMLSpanElement>(null), { words, starts } = useMemo(() => { const w: string[] = text.match(/\S+\s?|\s/g) ?? [], s: number[] = []; let n = 0; for (const x of w) { s.push(n); n += x.length; } return { words: w, starts: s }; }, [text]);
  useLayoutEffect(() => {
    const place = () => { const a = area.current, now = a?.querySelector<HTMLElement>("[data-now]"); if (!a || !now || !caret.current) return; const row = parseFloat(getComputedStyle(a).lineHeight), line = Math.floor((now.offsetTop + now.offsetHeight / 2) / row), y = line * row; a.style.transform = `translateY(${-Math.max(0, line - 1) * row}px)`; caret.current.style.transform = `translate(${now.offsetLeft - 2}px, ${y + row * .16}px)`; caret.current.style.height = row * .68 + "px"; };
    place(); window.addEventListener("resize", place); void document.fonts.ready.then(place); return () => window.removeEventListener("resize", place);
  }, [typed, text]);
  return (
    <div className={`play-lines overflow-hidden font-mono transition duration-300 ${dim ? "opacity-40 blur-[5px]" : ""}`}>
      <div ref={area} className="relative transition-transform duration-200"><span ref={caret} className="absolute left-0 top-0 w-[3px] rounded-full bg-accent transition-transform duration-75" />
        {words.map((w, i) => { const s = starts[i], at = typed.length >= s && typed.length < s + w.length; return typed.length + 420 < s ? null : <Word key={i} w={w} t={typed.slice(s, s + w.length)} at={at} />; })}{zen && <span data-now="">{typed ? "\u200b" : <span className="text-soft">Type anything. There&apos;s no clock and no score to beat.</span>}</span>}
      </div>
    </div>
  );
}

function Score({ r, phone, onAgain, onLeave }: { r: Result; phone: boolean; onAgain: () => void; onLeave: () => void }) {
  const best = useStore((s) => s.best), caps = useStore((s) => s.caps), next = nextSet(best), [n, setN] = useState(0), [share, setShare] = useState(false), calm = useCalm(), close = useCallback(() => setShare(false), [setShare]);
  useEffect(() => { const t0 = performance.now(); let id = 0; const f = (t: number) => { const p = calm ? 1 : Math.min(1, (t - t0) / 900); setN(Math.round(r.wpm * (1 - Math.pow(1 - p, 4)))); if (p < 1) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id); }, [r.wpm, calm]);
  const line = !r.wpm ? "No words landed this time. Have another go." : !r.counts ? (r.acc < 60 ? "Scores count from 60% accuracy. Slow down a little and try again." : "Zen runs are just for fun, so this one doesn't count towards your best.") : r.fresh ? `You won the ${r.prize!.name} keycaps. They're on ${phone ? "your keys" : "the keyboard"} now.` : r.best ? "That's your new best score." : next ? `${next.min - best} more wpm on your best wins the ${next.name} keycaps.` : "You've won every keycap set.";
  return (<>
    {share && r.prize && <Share card={{ wpm: r.wpm, acc: r.acc, secs: r.secs, set: r.prize }} phone={phone} onClose={close} />}
    <div role="dialog" aria-label="Your typing score" className="play-score absolute inset-x-0 z-10 mx-auto flex w-[min(860px,100%-2rem)] animate-[rise_.6s_cubic-bezier(.2,1,.3,1)] flex-col items-center justify-center text-center">
      <p className="font-serif text-[clamp(5rem,15svh,8rem)] leading-[.9] tracking-tight">{n}<span className="ml-3 text-3xl text-muted">wpm</span></p>
      <p className="mt-2 text-muted">{r.best && <b className="mr-3 font-semibold text-accent max-sm:mb-1 max-sm:mr-0 max-sm:block">New high score</b>}{r.acc}% accuracy <span className="mx-2 text-soft">/</span> {Math.round(r.secs)} seconds{!r.best && <><span className="mx-2 text-soft">/</span>best {best} wpm</>}</p>
      <p className="mt-3 text-balance font-serif text-2xl md:text-[1.75rem]" aria-live="polite">{line}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-0.5 sm:gap-2" role="group" aria-label="Your keycap sets">
        {sets.map((s) => { const locked = best < s.min; return <button key={s.id} data-snd="chip" disabled={locked} aria-pressed={caps === s.id} onClick={() => { keySound("Space"); board.ripple(); store({ caps: caps === s.id ? "stock" : s.id }); }} title={locked ? `${s.name}: reach ${s.min} wpm` : s.name} aria-label={locked ? `${s.name}, locked until ${s.min} words per minute` : `Use ${s.name} keycaps`} className={`rounded-2xl p-1 sm:p-1.5 disabled:cursor-not-allowed ${caps === s.id ? "bg-chip shadow-[inset_0_0_0_1px_var(--accent)]" : ""}`}><CapIcon s={s} locked={locked} /></button>; })}
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-x-2.5 gap-y-3.5">{r.best && r.prize && <button data-snd="none" onClick={() => { keySound("Enter"); ui.whoop(); setShare(true); }} className="key3d hot"><Share2 size={15} /> Share my high score</button>}<button data-snd="none" onClick={onAgain} className={`key3d ${r.best ? "" : "hot"}`}><RotateCcw size={15} /> Play again</button>{r.wpm > 0 && <Link href="/wall" data-snd="none" onClick={() => keySound("Enter")} className="key3d">Sign the wall with {r.wpm} wpm</Link>}<button data-snd="none" onClick={onLeave} className="key3d">Leave</button></div>
    </div>
  </>);
}
