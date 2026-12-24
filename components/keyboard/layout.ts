export type KeyDef = { code: string; label: string; top?: string; w: number; x: number; row: number; kind: "alpha" | "mod" | "accent"; char?: string };
const letters = (s: string) => s.split("").map((c): [string, string] => ["Key" + c, c]);
/** A 75% board, 16 keys wide. "Music" and "Theme" are extra keys that work when clicked. */
const raw: [string, string, number?, string?][][] = [
  [["Escape", "esc"], ...Array.from({ length: 12 }, (_, i): [string, string] => ["F" + (i + 1), "F" + (i + 1)]), ["Music", "music"], ["Delete", "del"], ["Theme", "theme"]],
  [["Backquote", "`", 1, "~"], ["Digit1", "1", 1, "!"], ["Digit2", "2", 1, "@"], ["Digit3", "3", 1, "#"], ["Digit4", "4", 1, "$"], ["Digit5", "5", 1, "%"], ["Digit6", "6", 1, "^"], ["Digit7", "7", 1, "&"], ["Digit8", "8", 1, "*"], ["Digit9", "9", 1, "("], ["Digit0", "0", 1, ")"], ["Minus", "-", 1, "_"], ["Equal", "=", 1, "+"], ["Backspace", "backspace", 2], ["PageUp", "pgup"]],
  [["Tab", "tab", 1.5], ...letters("QWERTYUIOP"), ["BracketLeft", "[", 1, "{"], ["BracketRight", "]", 1, "}"], ["Backslash", "\\", 1.5, "|"], ["PageDown", "pgdn"]],
  [["CapsLock", "caps lock", 1.75], ...letters("ASDFGHJKL"), ["Semicolon", ";", 1, ":"], ["Quote", "'", 1, '"'], ["Enter", "return", 2.25], ["Home", "home"]],
  [["ShiftLeft", "shift", 2.25], ...letters("ZXCVBNM"), ["Comma", ",", 1, "<"], ["Period", ".", 1, ">"], ["Slash", "/", 1, "?"], ["ShiftRight", "shift", 1.75], ["ArrowUp", "up"], ["End", "end"]],
  [["ControlLeft", "ctrl", 1.25], ["MetaLeft", "SA", 1.25], ["AltLeft", "alt", 1.25], ["Space", "", 6.25], ["AltRight", "alt"], ["ContextMenu", "fn"], ["ControlRight", "ctrl"], ["ArrowLeft", "left"], ["ArrowDown", "down"], ["ArrowRight", "right"]],
];
const types = /^(Key|Digit|Minus|Equal|Bracket|Backslash|Semicolon|Quote|Comma|Period|Slash|Backquote)/, pale = /^(Key|Digit|Minus|Equal|Bracket|Semicolon|Quote|Comma|Period|Slash|Backquote|Space|Arrow|F[1-4]$|F1[0-2]$)/;
export const rows = raw.length;
export const keys: KeyDef[] = raw.flatMap((r, row) => { let x = -8; return r.map(([code, label, w = 1, top]) => { const k: KeyDef = { code, label, top, w, x: x + w / 2, row, kind: code === "Escape" ? "accent" : pale.test(code) ? "alpha" : "mod", char: code === "Space" ? " " : types.test(code) ? label.toLowerCase() : undefined }; x += w; return k; }); });
const by = new Map<string, string>();
for (const k of keys) if (k.char) { by.set(k.char, k.code); if (k.top) by.set(k.top, k.code); }
export const codeFor = (ch: string) => by.get(ch.toLowerCase()) ?? null;
export const charFor = (code: string, shift = false) => { const k = keys.find((q) => q.code === code); return !k?.char ? null : shift ? k.top ?? k.char.toUpperCase() : k.char; };
