import { counts, sizes, times, type Mode, type Test } from "@/lib/typing";
/** One option button. `set` is what pressing it changes. */
export type Option = { id: string; label: string; w: number; on: boolean; off?: boolean; toggle?: boolean; set: Partial<Test> };
export type Group = { id: string; name: string; items: Option[] };

export function deck(t: Test): Group[] {
  const fixed = t.mode === "quote" || t.mode === "zen", mode = (m: Mode, w: number): Option => ({ id: m, label: m, w, on: t.mode === m, set: { mode: m } });
  const size: Option[] = t.mode === "time" ? times.map((n) => ({ id: "t" + n, label: String(n), w: 1.25, on: t.time === n, set: { time: n } })) : t.mode === "words" ? counts.map((n) => ({ id: "w" + n, label: String(n), w: 1.25, on: t.words === n, set: { words: n } })) : t.mode === "quote" ? sizes.map((n) => ({ id: "q" + n, label: n, w: n === "medium" ? 2 : 1.5, on: t.quote === n, set: { quote: n } })) : [{ id: "free", label: "free flow", w: 2.25, on: true, set: {} }];
  return [
    { id: "text", name: "Text", items: [{ id: "punct", label: "punctuation", w: 2.75, on: t.punct && !fixed, off: fixed, toggle: true, set: { punct: !t.punct } }, { id: "nums", label: "numbers", w: 2.25, on: t.nums && !fixed, off: fixed, toggle: true, set: { nums: !t.nums } }, { id: "easy", label: "easy", w: 1.5, on: !t.hard && !fixed, off: fixed, set: { hard: false } }, { id: "hard", label: "hard", w: 1.5, on: t.hard && !fixed, off: fixed, set: { hard: true } }] },
    { id: "mode", name: "Test type", items: [mode("time", 1.75), mode("words", 1.75), mode("quote", 1.75), mode("zen", 1.5)] },
    { id: "size-" + t.mode, name: "Length", items: size },
  ];
}
