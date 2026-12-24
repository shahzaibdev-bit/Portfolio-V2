/** The opening: "wait" while the 3D loads, "build" while keys fly in, "go" once the page may appear. A script in the layout sets "wait" before the first paint. */
export type Stage = "wait" | "build" | "go";
export const stage = () => (document.documentElement.dataset.intro ?? "go") as Stage;
const waiting = new Set<() => void>();
export function setStage(s: Stage) { const now = stage(); if (now === "go" || s === now) return; document.documentElement.dataset.intro = s; if (s === "go") { waiting.forEach((f) => f()); waiting.clear(); } }
/** The opening has the graphics card to itself: slow preparation for the rest of the page waits until ms after it. */
export function afterIntro(f: () => void, ms: number) { let t = 0; const off = onGo(() => { t = window.setTimeout(f, ms); }); return () => { off(); clearTimeout(t); }; }
/** Runs f when the page may appear, or straight away if it already has. */
export function onGo(f: () => void) {
  if (stage() === "go") { f(); return () => {}; }
  // The layout's own time limit can also flip the stage, so watch the attribute as well.
  const run = () => { if (stage() !== "go") return; stop(); f(); }, m = new MutationObserver(run), stop = () => { waiting.delete(run); m.disconnect(); };
  waiting.add(run); m.observe(document.documentElement, { attributeFilter: ["data-intro"] }); return stop;
}
