export type CapSet = { id: string; name: string; min: number; alpha: string; mod: string; accent: string; ink: string; modInk: string; accentInk: string; shell: string; glow: string };
/** Keycap sets, unlocked by typing speed. "stock" changes with the site theme. */
export const stock: Record<"dark" | "light", CapSet> = {
  dark: { id: "stock", name: "Classic", min: 0, alpha: "#f3f2f3", mod: "#69676b", accent: "#ff7440", ink: "#1e1c21", modInk: "#f6f5f7", accentInk: "#2e0c00", shell: "#474147", glow: "#ff7440" },
  light: { id: "stock", name: "Classic light", min: 0, alpha: "#ffffff", mod: "#97939a", accent: "#ff7440", ink: "#242227", modInk: "#ffffff", accentInk: "#2e0c00", shell: "#cfc9cd", glow: "#ff6a33" },
};
export const sets: CapSet[] = [
  { id: "clay", name: "Clay", min: 1, alpha: "#e9d9c8", mod: "#b9653f", accent: "#7c3a20", ink: "#5a2c1a", modInk: "#ffeede", accentInk: "#ffeede", shell: "#54301f", glow: "#ff9a62" },
  { id: "jade", name: "Jade", min: 25, alpha: "#dfeee4", mod: "#2f8f6b", accent: "#0f5a43", ink: "#12503c", modInk: "#eafff5", accentInk: "#eafff5", shell: "#123c30", glow: "#3ee6a5" },
  { id: "cobalt", name: "Cobalt", min: 40, alpha: "#e8eefc", mod: "#2450d6", accent: "#ffb11f", ink: "#1b3aa3", modInk: "#eaf0ff", accentInk: "#3a2600", shell: "#122a75", glow: "#6d9bff" },
  { id: "amber", name: "Amber", min: 55, alpha: "#2a2622", mod: "#f2930d", accent: "#fff1d6", ink: "#ffb84a", modInk: "#2c1a00", accentInk: "#5a3500", shell: "#171411", glow: "#ffae3b" },
  { id: "rose", name: "Rose", min: 70, alpha: "#fde8ee", mod: "#e5487a", accent: "#4b1030", ink: "#a51d4f", modInk: "#fff0f5", accentInk: "#ffd9e6", shell: "#5d1737", glow: "#ff6d9c" },
  { id: "aurora", name: "Aurora", min: 90, alpha: "#141322", mod: "#5b35e8", accent: "#1fe0c0", ink: "#a8f7e6", modInk: "#efeaff", accentInk: "#04322a", shell: "#0b0a16", glow: "#7af7dc" },
];
export const earned = (wpm: number) => [...sets].reverse().find((s) => wpm >= s.min) ?? null;
export const nextSet = (best: number) => sets.find((s) => s.min > best) ?? null;
