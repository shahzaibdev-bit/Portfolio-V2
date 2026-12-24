import { Check } from "lucide-react";
/** CopperSync is private, so this draws how its gate pass and ledger flow works, with made-up numbers. */
const people = [["Supervisor", "9:12 AM"], ["Administrator", "9:20 AM"], ["Accountant", "9:31 AM"]], entries = [["Stock in transit", "482,400", ""], ["Copper wire stock", "", "482,400"]], cost = [["Raw copper", 71, "#e0803f"], ["Varnish", 9, "#f3b562"], ["Overhead", 13, "#7d6bd6"], ["Packing", 7, "#5d8bd9"]] as const;
export function CopperMock() {
  return (
    <div className="grid h-full grid-cols-[auto_1fr] bg-[#fbfaf8] text-[#1c1a18] [font-size:1.18cqw] leading-[1.45]">
      <div className="flex w-[13em] flex-col gap-[.35em] border-r border-[#0000000f] bg-[#f4f1ec] p-[1.1em]"><b className="mb-[1em] flex items-center gap-[.6em] font-semibold"><i className="size-[1.6em] rounded-[.45em] bg-[linear-gradient(135deg,#f0a066,#b4531f)]" />CopperSync</b>{["Overview", "Gate passes", "Warehouse", "Costing", "Ledger", "People"].map((t) => <span key={t} className={`rounded-[.55em] px-[.8em] py-[.5em] ${t === "Gate passes" ? "bg-white font-semibold shadow-[0_0_0_1px_#0000000f]" : "text-[#7b746c]"}`}>{t}</span>)}</div>
      <div className="flex flex-col gap-[1.2em] p-[1.8em]">
        <div className="flex items-end justify-between"><div><p className="text-[#8c857c]">Gate pass GP-0412</p><p className="text-[1.9em] font-semibold leading-tight tracking-tight">120 kg copper wire, 0.42 mm</p></div><span className="rounded-full bg-[#e2f3e8] px-[1em] py-[.4em] font-semibold text-[#1d7a45]">Approved</span></div>
        <div className="grid grid-cols-3 gap-[.9em]">{people.map(([p, t]) => <div key={p} className="rounded-[.9em] bg-white p-[1.1em] shadow-[0_0_0_1px_#00000012]"><i className="grid size-[1.9em] place-items-center rounded-full bg-[#1d7a45] text-white"><Check strokeWidth={3} className="size-[1.1em]" /></i><b className="mt-[.7em] block font-semibold">{p}</b><span className="text-[#8c857c]">{t}</span></div>)}</div>
        <div className="grid flex-1 grid-cols-[1.25fr_1fr] gap-[.9em]">
          <div className="rounded-[.9em] bg-white p-[1.2em] shadow-[0_0_0_1px_#00000012]"><b className="font-semibold">Posted to the ledger</b><div className="mt-[.9em] grid grid-cols-[1fr_auto_auto] gap-x-[1.6em] gap-y-[.65em] tabular-nums"><span className="text-[#8c857c]">Account</span><span className="text-right text-[#8c857c]">Debit</span><span className="text-right text-[#8c857c]">Credit</span>{entries.map(([a, d, c]) => [<span key={a}>{a}</span>, <span key={a + 1} className="text-right">{d}</span>, <span key={a + 2} className="text-right">{c}</span>])}</div><p className="mt-[1.1em] border-t border-[#0000000f] pt-[.8em] text-[#1d7a45]">Stock and ledger match</p></div>
          <div className="rounded-[.9em] bg-white p-[1.2em] shadow-[0_0_0_1px_#00000012]"><b className="font-semibold">Cost per kg</b><div className="mt-[1em] flex h-[1.1em] overflow-hidden rounded-full">{cost.map(([n, v, c]) => <i key={n} style={{ width: v + "%", background: c }} />)}</div><ul className="mt-[1em] space-y-[.45em]">{cost.map(([n, v, c]) => <li key={n} className="flex items-center gap-[.6em]"><i className="size-[.7em] rounded-[.2em]" style={{ background: c }} />{n}<span className="ml-auto tabular-nums text-[#8c857c]">{v}%</span></li>)}</ul></div>
        </div>
      </div>
    </div>
  );
}
