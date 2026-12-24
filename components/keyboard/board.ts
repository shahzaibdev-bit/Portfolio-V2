/** Shared, mutable board state. The 3D scene reads it every frame, so key presses never wait on React. */
export type Tone = "ok" | "bad" | "ghost";
export const board = {
  /** The option button under the pointer or keyboard focus, and how far the board has been dragged round. */
  hot: null as string | null, spin: { x: 0, y: 0 },
  /** The opening, where the keys fly in, runs once per page load. */
  building: false, built: false,
  down: new Map<string, Tone>(), next: null as string | null, wave: -1, burst: 0, burstColors: ["#ffffff"],
  press(code: string, tone: Tone = "ok") { this.down.set(code, tone); },
  release(code: string) { this.down.delete(code); },
  /** Release after a moment, for taps and on-screen typing. */
  tap(code: string, tone: Tone = "ok", ms = 95) { this.press(code, tone); setTimeout(() => this.release(code), ms); },
  ripple() { this.wave = 0; },
  celebrate(colors: string[]) { this.burstColors = colors; this.burst++; this.wave = 0; },
};
