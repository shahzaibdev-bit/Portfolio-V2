import { clips } from "./clips";
export type SwitchKind = "creamy" | "clicky" | "thocky";

let ctx: AudioContext | null = null, out: GainNode | null = null;
let sfxOn = true, kind: SwitchKind = "creamy";

/* Keyboard: real switch recordings, one press and one release per key. */
const decoded = new Map<SwitchKind, AudioBuffer>(), pending = new Map<SwitchKind, Promise<void>>();
/** Fetch and decode ahead of time, so the first key press is never silent or late. */
export function loadKeys(k: SwitchKind = kind) {
  let p = pending.get(k);
  if (!p) {
    p = fetch(`/snd/${k}.flac`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then((b) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(b)).then((b) => { decoded.set(k, b); }).catch(() => { pending.delete(k); });
    pending.set(k, p);
  }
  return p;
}

/** A tiny, soft room so nothing sounds like it plays inside your head. */
function room(c: AudioContext) {
  const n = Math.floor(c.sampleRate * .16), b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let l = 0; for (let i = 0; i < n; i++) { l += (Math.random() * 2 - 1 - l) * .34; d[i] = l * Math.pow(1 - i / n, 3.2); } }
  const v = c.createConvolver(); v.buffer = b; return v;
}
/** Browsers only allow audio after a click or key press. */
export function unlock() {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: "interactive" }); ctx.onstatechange = playMusic;
    const comp = ctx.createDynamicsCompressor(), wet = ctx.createGain(), r = room(ctx); comp.threshold.value = -10; comp.ratio.value = 2.5; comp.attack.value = .006; comp.release.value = .12;
    out = ctx.createGain(); out.gain.value = .9; wet.gain.value = .16; out.connect(comp); out.connect(r).connect(wet).connect(comp); comp.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
}
const ready = () => sfxOn && ctx && out && ctx.state === "running";

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function clipFor(code: string) {
  const set = clips[kind]; if (set[code]) return set[code];
  if (/Shift|Caps|Control|Alt|Meta/.test(code)) return set.ShiftLeft;
  if (code.startsWith("Digit")) return set.Digit5;
  let h = 0; for (const c of code) h = (h * 31 + c.charCodeAt(0)) >>> 0; return set["Key" + letters[h % 26]];
}
const rows = ["1234567890", "QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
function pan(code: string) { const c = code.replace(/Key|Digit/, ""); for (const r of rows) { const i = r.indexOf(c); if (c.length === 1 && i >= 0) return (i / 9 - .5) * .45; } return 0; }
export function key(code: string, up = false, vol = 1) {
  unlock(); const b = decoded.get(kind); if (!sfxOn || !ctx || !out) return; if (!b) { void loadKeys(); return; }
  const c = clipFor(code), at = up ? c[2] : c[0], len = up ? c[3] : c[1], s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner();
  s.buffer = b; s.playbackRate.value = .985 + Math.random() * .03; g.gain.value = vol * (.9 + Math.random() * .14); p.pan.value = pan(code);
  s.connect(g).connect(p).connect(out); s.start(0, at, len);
}

/* Interface: a bubble is a short sine whose pitch rises as it rings out. */
type Bubble = { to: number; dur: number; vol: number; at?: number };
function bubble(hz: number, { to, dur, vol, at = 0 }: Bubble) {
  if (!ready()) return;
  const t = ctx!.currentTime + at, s = ctx!.createOscillator(), h = ctx!.createOscillator(), g = ctx!.createGain(), hg = ctx!.createGain();
  for (const [o, m] of [[s, 1], [h, 2.02]] as const) { o.frequency.setValueAtTime(hz * m, t); o.frequency.exponentialRampToValueAtTime(to * m, t + dur * .72); }
  hg.gain.setValueAtTime(.16, t); hg.gain.exponentialRampToValueAtTime(.004, t + dur * .4);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .0035); g.gain.setTargetAtTime(0, t + .006, dur * .26);
  s.connect(g); h.connect(hg).connect(g); g.connect(out!); s.start(t); h.start(t); s.stop(t + dur * 1.7); h.stop(t + dur * 1.7);
}
let hiss: AudioBuffer | null = null;
function noise(c: AudioContext) { if (!hiss) { hiss = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(); s.buffer = hiss; return s; }
/** The soft contact noise at the start of a press. */
function tap(hz: number, vol: number, dur = .012) {
  if (!ready()) return; const c = ctx!, s = noise(c), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; f.type = "bandpass"; f.frequency.value = hz; f.Q.value = .9;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur * 2.4); s.connect(f).connect(g).connect(out!); s.start(t, Math.random() * .6, dur * 3);
}
/** Moving air: noise through a narrow filter that slides between the given pitches. */
function air(path: number[], dur: number, vol: number, q = 1.6, at = 0) {
  if (!ready()) return; const c = ctx!, s = noise(c), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + at; f.type = "bandpass"; f.Q.value = q;
  f.frequency.setValueAtTime(path[0], t); path.slice(1).forEach((hz, i) => f.frequency.exponentialRampToValueAtTime(hz, t + (dur * (i + 1)) / (path.length - 1)));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .38); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(f).connect(g).connect(out!); s.start(t, Math.random() * .4, dur + .02);
}
/** One voice that bends through several pitches. */
function bend(path: number[], dur: number, vol: number, at = 0, type: OscillatorType = "sine") {
  if (!ready()) return; const c = ctx!, s = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; s.type = type;
  s.frequency.setValueAtTime(path[0], t); path.slice(1).forEach((hz, i) => s.frequency.exponentialRampToValueAtTime(hz, t + (dur * (i + 1)) / (path.length - 1)));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.012, dur * .2)); g.gain.setValueAtTime(vol, t + dur * .45); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(g).connect(out!); s.start(t); s.stop(t + dur + .02);
}
export function tone(hz: number, o: { to?: number; dur?: number; vol?: number; type?: OscillatorType; at?: number } = {}) {
  if (!ready()) return;
  const { to = hz, dur = .12, vol = .08, type = "sine", at = 0 } = o, t = ctx!.currentTime + at, s = ctx!.createOscillator(), g = ctx!.createGain();
  s.type = type; s.frequency.setValueAtTime(hz, t); s.frequency.exponentialRampToValueAtTime(to, t + dur * .7);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(g).connect(out!); s.start(t); s.stop(t + dur + .02);
}
const scale = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880];
export const note = (i: number) => scale[((i % scale.length) + scale.length) % scale.length];
let step = 0, lastHover = 0;
const steps = [1, 1.122, 1.26, 1.122, 1.498, 1.26];
const often = (ms: number) => { const now = performance.now(); if (now - lastHover < ms) return true; if (now - lastHover > 900) step = 0; lastHover = now; return false; };
/** Each kind of thing on the page has its own voice, and only things that visibly move make a sound. */
export const ui = {
  /** Menu: neighbouring items play neighbouring notes while the bubble slides along. */
  hover: () => { if (often(38)) return; const k = steps[step++ % steps.length]; bubble(430 * k, { to: 690 * k, dur: .062, vol: .085 }); },
  /** Big cards: a rounded whoop as they lift towards you. */
  whoop: (i = 0) => { if (often(90)) return; const k = 1 + (i % 5) * .09; bend([150 * k, 210 * k, 560 * k], .19, .13); air([320, 900 * k, 2100 * k], .24, .1, 1.1); },
  /** Rows and links that slide sideways. */
  swish: () => { if (often(60)) return; air([900, 3200, 1500], .15, .085, 1.4); },
  /** Buttons: wet and rubbery, in as the drop goes flat, out as it springs back. */
  squish: () => { if (often(60)) return; air([420, 1500, 520], .1, .3, 5); bend([310, 170, 250], .11, .12); air([600, 1900], .07, .13, 6, .09); },
  /** Small round things: a dry cork pop. */
  pip: (i = 0) => { if (often(30)) return; const k = 1 + (i % 7) * .07; bend([320 * k, 1050 * k], .035, .15); tap(2600, .06, .005); },
  down: () => { tap(1100, .14, .009); bend([240, 130], .06, .2); },
  pop: () => { tap(2200, .13, .006); bend([260, 1250], .042, .3); bubble(720, { to: 1480, dur: .06, vol: .08, at: .05 }); bubble(980, { to: 1900, dur: .05, vol: .05, at: .1 }); },
  /** Switches and tabs. */
  plop: () => { bend([620, 210, 330], .085, .2); },
  click: () => { tap(1900, .16, .006); bend([190, 120], .035, .12); },
  /** Something elastic let go. */
  boing: () => { bend([150, 330, 190, 290, 210, 250, 225], .42, .15); },
  leave: () => { air([2400, 900, 260], .34, .16, 1.1); bend([520, 150], .26, .13); },
  enter: () => { air([240, 900, 2800], .42, .18, 1.1); bend([110, 180, 640], .34, .17); },
  card: (i: number) => { const f = note(i); bubble(f * .96, { to: f * 1.32, dur: .1, vol: .1 }); bubble(f * 1.5, { to: f * 1.98, dur: .075, vol: .045, at: .05 }); },
  open: () => [0, 1, 2, 3].forEach((i) => bubble(note(i + 1), { to: note(i + 1) * 1.45, dur: .085, vol: .09, at: i * .055 })),
  shut: () => { bubble(520, { to: 260, dur: .1, vol: .12 }); },
  wrong: () => bubble(190, { to: 118, dur: .11, vol: .16 }),
  tick: () => bubble(1250, { to: 1650, dur: .022, vol: .028 }),
  win: (best: boolean) => (best ? [0, 2, 3, 5, 7, 8] : [0, 2, 3, 5]).forEach((n, i) => { tone(note(n) * 1.5, { at: i * .085, dur: .5, vol: .075, type: "triangle" }); bubble(note(n) * 2, { to: note(n) * 3, at: i * .085, dur: .09, vol: .07 }); }),
  dive: () => { bubble(120, { to: 520, dur: .75, vol: .2 }); [0, 2, 4, 5, 7].forEach((n, i) => bubble(note(n), { to: note(n) * 1.6, dur: .1, vol: .06, at: .12 + i * .08 })); },
  stamp: () => { tone(125, { to: 46, dur: .22, vol: .4 }); tap(900, .3, .02); [5, 7, 8].forEach((n, i) => bubble(note(n), { to: note(n) * 1.3, dur: .14, vol: .09, at: .1 + i * .07 })); },
};

/* Background music: slow chords and the odd bell, generated live. */
let music: { gain: GainNode; timer: number } | null = null;
const chords = [[110, 164.8, 261.6, 329.6], [87.3, 174.6, 220, 329.6], [130.8, 196, 246.9, 329.6], [98, 146.8, 246.9, 293.7]];
function startMusic() {
  unlock(); const c = ctx!; const gain = c.createGain(), lp = c.createBiquadFilter(), d = c.createDelay(1.5), fb = c.createGain();
  gain.gain.value = 0; lp.type = "lowpass"; lp.frequency.value = 760; d.delayTime.value = .62; fb.gain.value = .42;
  lp.connect(gain); lp.connect(d); d.connect(fb).connect(d); d.connect(gain); gain.connect(c.destination); gain.gain.setTargetAtTime(.5, c.currentTime, .9);
  let i = 0;
  const go = () => {
    if (c.state !== "running") return;
    const t = c.currentTime + .05;
    for (const hz of chords[i++ % chords.length]) for (const cents of [-6, 5]) {
      const s = c.createOscillator(), g = c.createGain(); s.type = "triangle"; s.frequency.value = hz; s.detune.value = cents;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.075, t + 3); g.gain.linearRampToValueAtTime(0, t + 10.5); s.connect(g).connect(lp); s.start(t); s.stop(t + 11);
    }
    for (let b = 0; b < 3; b++) if (Math.random() < .7) {
      const at = t + 1 + Math.random() * 6.5, s = c.createOscillator(), g = c.createGain(); s.frequency.value = note(Math.floor(Math.random() * 10)) * 2;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.03, at + .02); g.gain.exponentialRampToValueAtTime(.0001, at + 2.6); s.connect(g).connect(d); s.start(at); s.stop(at + 2.7);
    }
  };
  go(); music = { gain, timer: window.setInterval(go, 8000) };
}
let wantMusic = false;
/** Starts as soon as the browser lets sound out: at once if it allows that, otherwise on the first tap, click or key. */
function playMusic() { if (wantMusic && !music && ctx?.state === "running") startMusic(); }
export function setMusic(on: boolean) {
  wantMusic = on;
  if (on) playMusic();
  else if (music) { const m = music; music = null; clearInterval(m.timer); m.gain.gain.setTargetAtTime(0, ctx!.currentTime, .4); setTimeout(() => m.gain.disconnect(), 3000); }
}
export const setSfx = (on: boolean) => { sfxOn = on; };
export const setSwitch = (k: SwitchKind) => { kind = k; if (typeof window !== "undefined") void loadKeys(k); };
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume()); });
