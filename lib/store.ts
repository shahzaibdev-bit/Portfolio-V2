import { useSyncExternalStore } from "react";
import * as sound from "./sound";
import { cleanTest, plain, type Test } from "./typing";

export type Theme = "dark" | "light";
type State = { theme: Theme; sfx: boolean; music: boolean; switch: sound.SwitchKind; auto: boolean; test: Test; best: number; runs: number; last: number; caps: string };
const initial: State = { theme: "light", sfx: true, music: true, switch: "creamy", auto: false, test: plain, best: 0, runs: 0, last: 0, caps: "stock" };
let state = initial;
const subs = new Set<() => void>(), saved = ["theme", "auto", "test", "sfx", "music", "switch", "best", "runs", "caps"] as const;

export const get = () => state;
export function set(p: Partial<State>) {
  state = { ...state, ...p };
  if ("sfx" in p) sound.setSfx(state.sfx);
  if ("switch" in p) sound.setSwitch(state.switch);
  if ("music" in p) sound.setMusic(state.music);
  if ("theme" in p) { document.documentElement.dataset.theme = state.theme; document.querySelector('meta[name="theme-color"]')?.setAttribute("content", state.theme === "dark" ? "#0d0d0f" : "#f5f5f6"); }
  try { localStorage.setItem("sa", JSON.stringify({ v: 2, ...Object.fromEntries(saved.map((k) => [k, state[k]])) })); } catch {}
  subs.forEach((f) => f());
}
/** Called once after the page is interactive, so the server and first client render match.
    Version 1 saved "dark" for everyone, chosen or not, so its theme is dropped. Scores and keycaps stay. */
export function restore() { try { const { v, ...s } = JSON.parse(localStorage.getItem("sa") ?? "{}") ?? {}, auto = v === 2 && s.auto === true; set({ ...s, auto, test: cleanTest(s.test), theme: auto ? system() : v === 2 && s.theme === "dark" ? "dark" : "light", music: s.music !== false }); } catch { set({ music: true }); } }
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export function useStore<T>(pick: (s: State) => T) { return useSyncExternalStore(sub, () => pick(state), () => pick(initial)); }

const system = (): Theme => (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
/** Follow the computer's own light or dark setting while "system" is chosen. */
export function watchSystem() { const m = matchMedia("(prefers-color-scheme: light)"), f = () => { if (state.auto) set({ theme: system() }); }; m.addEventListener("change", f); return () => m.removeEventListener("change", f); }
export function setTheme(to: Theme | "system", x: number, y: number) {
  const auto = to === "system", theme = auto ? system() : to; if (theme === state.theme) { set({ auto }); return; } const go = () => set({ theme, auto });
  const r = document.documentElement; r.style.setProperty("--tx", x + "px"); r.style.setProperty("--ty", y + "px");
  if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(go); else go();
}
export const toggleTheme = (x = innerWidth / 2, y = innerHeight / 2) => setTheme(state.theme === "dark" ? "light" : "dark", x, y);
