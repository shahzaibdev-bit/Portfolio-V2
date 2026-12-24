"use client";
import { Suspense, useCallback, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Caps, type Cap, type Draw } from "./Caps";
import { Lights } from "./Lights";
import { skills } from "@/lib/content";
import { icons } from "@/lib/icons";
import { stock } from "@/lib/rewards";
import { useStore } from "@/lib/store";
import { cursor } from "@/lib/cursor";

const caps: Cap[] = skills.map((s, i) => ({ id: s.name, w: 1, x: (i % 6) - 2.5, z: Math.floor(i / 6) - 1.5, tilt: 0, lift: .07 }));
const lum = (h: string) => { const n = parseInt(h.slice(1), 16); return (.2126 * (n >> 16) + .7152 * ((n >> 8) & 255) + .0722 * (n & 255)) / 255; };
/** Brand colours are deepened a little so they stay clear on a white cap. */
const inkFor = (hex: string) => { const l = lum(hex); return l > .72 ? "#26262a" : "#" + new THREE.Color(hex).multiplyScalar(l > .35 ? .42 : .62).getHexString(); };

function Rig({ children, calm }: { children: React.ReactNode; calm: boolean }) {
  const o = useRef<THREE.Group>(null), i = useRef<THREE.Group>(null);
  useFrame(({ pointer, clock, viewport }, dt) => {
    if (!o.current || !i.current) return; const k = 1 - Math.exp(-Math.min(dt, .05) * 4), a = calm ? 0 : 1;
    o.current.scale.setScalar(Math.min(1.5, viewport.width / 8.3, viewport.height / 7)); o.current.rotation.x += (.86 - pointer.y * .12 * a - o.current.rotation.x) * k;
    i.current.rotation.y += (-.5 + pointer.x * .22 * a - i.current.rotation.y) * k; o.current.position.y = Math.sin(clock.elapsedTime * .8) * .06 * a;
  });
  return <group ref={o} rotation-x={.86}><group ref={i} rotation-y={-.5}>{children}</group></group>;
}

export default function SkillScene({ active, calm, current, onPick, onLeave }: { active: boolean; calm: boolean; current: string; onPick: (n: string, press: boolean) => void; onLeave: () => void }) {
  const theme = useStore((s) => s.theme), light = theme === "light", set = stock[theme], held = useRef<string | null>(null);
  const draw: Draw = useCallback((g, cap, s) => {
    g.fillStyle = set.alpha; g.fillRect(0, 0, s, s); const ic = icons[skills.find((k) => k.name === cap.id)!.icon]; if (!ic) return;
    g.translate(s * .24, s * .24); g.scale((s * .52) / 24, (s * .52) / 24); g.fillStyle = inkFor(ic.hex); g.fill(new Path2D(ic.path));
  }, [set]);
  const read = useCallback((id: string) => {
    const on = id === current;
    return { press: held.current === id ? 1 : on ? .45 : 0, glow: on ? .62 : 0, color: set.glow };
  }, [current, set]);
  return (
    <Canvas shadows="percentage" dpr={[1, 1.75]} frameloop={active ? "always" : "never"} camera={{ fov: 28, position: [0, 0, 20], near: 5, far: 50 }} gl={{ antialias: true, alpha: true }} style={{ touchAction: "pan-y" }}>
      <Suspense fallback={null}>
        <Rig calm={calm}><Caps caps={caps} draw={draw} version={theme} shell={set.shell} caseName="case_skills" read={read}
          onPress={(id) => { held.current = id; onPick(id, true); }} onRelease={() => { held.current = null; }} onHover={(id) => { cursor.over = id ? "hand" : null; if (id) onPick(id, false); else onLeave(); }} /></Rig>
        <Lights light={light} />
      </Suspense>
    </Canvas>
  );
}
