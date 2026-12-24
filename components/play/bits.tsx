import { memo } from "react";
import { Lock } from "lucide-react";
import type { CapSet } from "@/lib/rewards";

export const Word = memo(function Word({ w, t, at }: { w: string; t: string; at: boolean }) {
  return <span className="inline-block whitespace-pre">{w.split("").map((c, i) => <span key={i} data-now={at && i === t.length ? "" : undefined} className={i < t.length ? (t[i] === c ? "text-fg" : c === " " ? "rounded bg-[#ff3b5c]/40" : "text-[#ff5470] underline decoration-2 underline-offset-4") : "text-soft"}>{c}</span>)}</span>;
});

export function CapIcon({ s, locked, size = 44 }: { s: CapSet; locked?: boolean; size?: number }) {
  return <span className="relative grid shrink-0 place-items-center rounded-[22%]" style={{ width: size, height: size, background: `linear-gradient(${s.mod}, color-mix(in oklab, ${s.mod}, #000 28%))`, opacity: locked ? .32 : 1, boxShadow: "inset 0 -2px 3px #0004, 0 4px 10px -4px #0009" }}><span className="absolute inset-x-[13%] bottom-[24%] top-[7%] rounded-[24%]" style={{ background: `linear-gradient(160deg, color-mix(in oklab, ${s.alpha}, #fff 14%), ${s.alpha})` }} />{locked && <Lock size={size * .3} className="relative -mt-[18%]" style={{ color: s.ink }} />}</span>;
}
