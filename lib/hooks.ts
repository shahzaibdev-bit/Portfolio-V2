import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
const q = "(prefers-reduced-motion: reduce)";
export const useCalm = () => useSyncExternalStore((f) => { const m = matchMedia(q); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, () => matchMedia(q).matches, () => false);
export const useClient = () => useSyncExternalStore(() => () => {}, () => true, () => false);
let gl: boolean | null = null;
/** False on devices without WebGL, where the page works without the 3D scenes. */
export const hasWebGL = () => { if (gl === null) { try { gl = !!document.createElement("canvas").getContext("webgl2"); } catch { gl = false; } } return gl; };
export const useWebGL = () => useSyncExternalStore(() => () => {}, hasWebGL, () => false);
const small = "(max-width: 767px), (hover: none) and (pointer: coarse)";
/** Phones and tablets, where people type on the device's own keyboard. */
export const usePhone = () => useSyncExternalStore((f) => { const m = matchMedia(small); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, () => matchMedia(small).matches, () => false);
export function useInView(ref: RefObject<Element | null>, margin = "0px") {
  const [v, set] = useState(false);
  useEffect(() => { if (!ref.current) return; const o = new IntersectionObserver(([e]) => set(e.isIntersecting), { rootMargin: margin }); o.observe(ref.current); return () => o.disconnect(); }, [ref, margin]);
  return v;
}
