"use client";
import { useState } from "react";
import { Moon, Music, Sun, Volume2, VolumeX } from "lucide-react";
import { set, toggleTheme, useStore } from "@/lib/store";
import { key, loadKeys, type SwitchKind } from "@/lib/sound";

const kinds: [SwitchKind, string][] = [["creamy", "Creamy"], ["thocky", "Thocky"], ["clicky", "Clicky"]];
const sample = () => ["KeyS", "KeyH", "KeyA", "Space"].forEach((c, i) => setTimeout(() => { key(c); setTimeout(() => key(c, true), 78); }, i * 125));
export function Controls() {
  const theme = useStore((s) => s.theme), sfx = useStore((s) => s.sfx), music = useStore((s) => s.music), sw = useStore((s) => s.switch), [open, setOpen] = useState(false);
  const icon = "relative grid size-10 place-items-center rounded-full transition-colors hover:text-fg";
  return (
    <div className="relative">
      <div className="glass flex rounded-full p-0.5 text-muted">
        <button data-snd="go" className={icon} aria-pressed={music} aria-label={music ? "Turn music off" : "Turn music on"} title="Background music" onClick={() => set({ music: !music })}><Music size={16} className={music ? "text-accent" : ""} /></button>
        <button data-snd="go" className={icon} aria-expanded={open} aria-label="Sound settings" title="Sounds" onClick={() => setOpen(!open)}>{sfx ? <Volume2 size={17} /> : <VolumeX size={17} />}</button>
        <button data-snd="go" className={icon} aria-label={theme === "dark" ? "Use the light theme" : "Use the dark theme"} title="Theme" onClick={(e) => toggleTheme(e.clientX, e.clientY)}>{theme === "dark" ? <Sun size={17} /> : <Moon size={16} />}</button>
      </div>
      {open && (
        <div className="glass absolute right-0 mt-2 w-64 animate-[rise_.35s_cubic-bezier(.2,1,.3,1)] rounded-[22px] p-4 text-sm">
          <label className="flex items-center justify-between pb-4">Sound effects<input type="checkbox" className="size-4 accent-[var(--accent)]" checked={sfx} onChange={(e) => set({ sfx: e.target.checked })} /></label>
          <p className="label pb-2">Keyboard switches</p>
          <div className="grid grid-cols-3 gap-1">{kinds.map(([k, t]) => <button key={k} data-snd="none" aria-pressed={sw === k} onClick={() => { set({ switch: k }); void loadKeys(k).then(sample); }} className={`btn !min-h-9 !px-0 !text-[.82rem] ${sw === k ? "pale" : ""}`}>{t}</button>)}</div>
        </div>
      )}
    </div>
  );
}
