import { lines } from "./content";

export type Mode = "time" | "words" | "quote" | "zen";
export type Test = { mode: Mode; time: number; words: number; quote: "short" | "medium" | "long"; punct: boolean; nums: boolean; hard: boolean };
export const plain: Test = { mode: "time", time: 30, words: 25, quote: "short", punct: false, nums: false, hard: false };
export const modes: Mode[] = ["time", "words", "quote", "zen"], times = [15, 30, 60, 120], counts = [10, 25, 50, 100], sizes = ["short", "medium", "long"] as const;

/** Keeps only known values, because saved settings can be old or edited. */
export function cleanTest(v: unknown): Test {
  const t = (v && typeof v === "object" ? v : {}) as Partial<Test>;
  return { mode: modes.includes(t.mode!) ? t.mode! : plain.mode, time: times.includes(t.time!) ? t.time! : plain.time, words: counts.includes(t.words!) ? t.words! : plain.words, quote: sizes.includes(t.quote!) ? t.quote! : plain.quote, punct: t.punct === true, nums: t.nums === true, hard: t.hard === true };
}

const easy = "the and for you are with this that have from they will one all would there their what out about who get which when make can like time just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us home hand high small large next early young few public same able light night water write read play move live stand own page story point tree city head side long left right line far near open begin group walk paper music river car mile once book hear stop second later idea eat face watch really almost let above girl sometimes mountain cut talk soon list song being leave family body color stand sun question fish area mark horse birds problem complete room knew since ever piece told usually friends easy heard order red door sure become top ship across today during short better best however low hours black products happened whole measure remember waves reached listen wind rock space covered fast several hold himself toward five step morning passed true hundred against pattern table north slowly money map farm pulled draw voice cold notice south sing war ground fall king town unit figure certain field travel wood fire upon".split(" ");
const hard = "architecture bandwidth calibrate chrysalis conscience cryptography daughter deliberate dependency discrepancy elaborate embarrass equilibrium exaggerate extraordinary facilitate fluorescent fundamental guarantee handkerchief hierarchy hypothesis idiosyncrasy immediately independent infrastructure inevitable jeopardize juxtapose knowledge labyrinth liaison maintenance manoeuvre mechanism millennium miscellaneous mnemonic necessary negotiate nevertheless occasionally parallel perseverance phenomenon pneumatic possession privilege psychology questionnaire recommend reconcile rhythm schedule silhouette simultaneous sophisticated spontaneous subtle surveillance symmetrical synchronize temperament thoroughly threshold transparent ubiquitous unnecessary vacuum vulnerable whimsical worthwhile xylophone yesterday zeitgeist".split(" ");
const any = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];

function words(n: number, t: Test) {
  const pool = t.hard ? hard : easy, out: string[] = []; let start = true, last = "";
  for (let i = 0; i < n; i++) {
    let w = any(pool); while (w === last) w = any(pool); last = w;
    if (t.nums && Math.random() < .13) w = String(Math.floor(Math.random() * 10 ** (1 + Math.floor(Math.random() * 4))));
    if (t.punct) {
      if (start) w = w[0].toUpperCase() + w.slice(1); start = false; const r = Math.random();
      if (i === n - 1 || r < .1) { w += any([".", ".", ".", "?", "!"]); start = true; } else if (r < .19) w += ","; else if (r < .22) w += ";"; else if (r < .25) w = `"${w}"`; else if (r < .28) w += " -";
    }
    out.push(w);
  }
  return out.join(" ");
}
const shuffled = () => { const a = [...lines]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function makeText(t: Test) {
  if (t.mode === "zen") return "";
  if (t.mode === "quote") return shuffled().slice(0, { short: 1, medium: 3, long: 6 }[t.quote]).join(" ");
  return words(t.mode === "words" ? t.words : 420, t);
}
