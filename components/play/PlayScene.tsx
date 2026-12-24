"use client";
import { Suspense, useCallback, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { Board } from "../keyboard/FullBoard";
import { Caps, type Cap, type Draw } from "../keyboard/Caps";
import { Lights } from "../keyboard/Lights";
import { board } from "../keyboard/board";
import { topRatio } from "../keyboard/draw";
import { sets, stock, type CapSet } from "@/lib/rewards";
import { cursor } from "@/lib/cursor";
import { useStore } from "@/lib/store";
import type { Group } from "./deck";

type Stage = "ready" | "run" | "done";
const widthOf = (g: Group) => g.items.reduce((n, i) => n + i.w, 0);
/** Eases towards a target at the same speed on every screen. */
const ease = (dt: number, speed: number) => 1 - Math.exp(-Math.min(dt, .05) * speed);

/** One tray of option buttons. The chosen button stays down and lit, like a latching key. */
function Tray({ g, set, onOption }: { g: Group; set: CapSet; onOption: (id: string) => void }) {
  const w = widthOf(g), held = useRef<string | null>(null), shape = g.items.map((i) => i.id + i.w).join();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the shape string stands for the parts of g that move keys
  const caps = useMemo<Cap[]>(() => { let x = -w / 2; return g.items.map((i) => { const c = { id: i.id, w: i.w, x: x + i.w / 2, z: 0, tilt: 0, lift: .1 }; x += i.w; return c; }); }, [shape]);
  const state = g.items.map((i) => `${i.on ? 1 : 0}${i.off ? 1 : 0}`).join();
  const draw = useCallback<Draw>((c, cap, s) => {
    const i = g.items.find((q) => q.id === cap.id); if (!i) return; const bg = i.on ? set.accent : set.mod;
    c.fillStyle = bg; c.fillRect(0, 0, s, s); c.translate(s / 2, s / 2); c.scale(s / 224 / topRatio(cap.w), s / 224); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = i.on ? set.accentInk : set.modInk; c.globalAlpha = i.off ? .35 : 1; c.font = `600 92px ${getComputedStyle(document.body).fontFamily}`; c.fillText(i.label, 0, 4);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- repaint only when a button changes state
  }, [set, state, shape]);
  const read = useCallback((id: string) => {
    const i = g.items.find((q) => q.id === id), hot = board.hot === id && !i?.off;
    return { press: held.current === id ? 1.25 : i?.on ? .62 : hot ? -.32 : 0, glow: hot && !i?.on ? .22 : 0, color: set.glow };
  }, [g, set]);
  return (
    <group>
      <RoundedBox args={[w + .44, .56, 1.44]} radius={.2} smoothness={5} position={[0, -.2, 0]} receiveShadow castShadow><meshStandardMaterial color={set.shell} roughness={.42} metalness={.25} /></RoundedBox>
      <Caps key={shape} caps={caps} draw={draw} version={state} shell={set.shell} read={read} onPress={(id) => { if (g.items.find((q) => q.id === id)?.off) return; held.current = id; onOption(id); }} onRelease={() => { held.current = null; }}
        onHover={(id) => { const off = g.items.find((q) => q.id === id)?.off; board.hot = off ? null : id; cursor.over = id && !off ? "hand" : null; }} />
    </group>
  );
}

function Stage3D({ groups, set, stage, calm, onOption, onPress, onRelease }: { groups: Group[]; set: CapSet; stage: Stage; calm: boolean; onOption: (id: string) => void; onPress: (c: string) => void; onRelease: (c: string) => void }) {
  const trays = useRef<(THREE.Group | null)[]>([]), kb = useRef<THREE.Group>(null), size = useThree((s) => s.size), first = useRef(true), spin = useRef({ x: 0, y: 0 });
  useFrame(({ viewport, pointer, clock }, dt) => {
    const W = size.width, H = size.height, px = viewport.height / H, wide = W >= 900, k = first.current ? 1 : ease(dt, 6), away = stage !== "ready", t = clock.elapsedTime, sway = calm ? 0 : 1; first.current = false;
    const total = groups.reduce((n, g) => n + widthOf(g) + .44, 0) + .5 * (groups.length - 1), u = Math.min(46, wide ? (W - 60) / total : (W * .95) / 8.6); let x = -total / 2;
    groups.forEach((g, i) => {
      const o = trays.current[i], w = widthOf(g) + .44, gx = wide ? (x + w / 2) * u : 0, gy = (wide ? 132 : 104 + i * u * 1.6) - (away ? 260 : 0); x += w + .5; if (!o) return;
      const kk = first.current ? 1 : ease(dt, 6 - i * .7); if (o.userData.new !== true) { o.userData.new = true; o.position.set(gx * px, (H / 2 - gy + 40) * px, 0); o.scale.setScalar(u * px); }
      o.position.x += (gx * px - o.position.x) * kk; o.position.y += ((H / 2 - gy) * px - o.position.y) * kk; o.scale.setScalar(o.scale.x + (u * px - o.scale.x) * kk);
      o.rotation.x += (1.34 - pointer.y * .1 * sway - o.rotation.x) * kk; o.rotation.y = 0; o.rotation.z += (-pointer.x * .012 * sway - o.rotation.z) * kk;
    });
    const o = kb.current; if (!o) return; const ku = Math.min(54, (W * .95) / 17, (H * .38) / 6.4), y = !wide && stage === "run" ? 396 : H - 38 - 3.2 * ku;
    o.position.y += ((H / 2 - y + Math.sin(t * .9) * 2.5 * sway) * px - o.position.y) * k; o.scale.setScalar(o.scale.x + (ku * px - o.scale.x) * k);
    const s = spin.current, q = ease(dt, 7); s.x += (board.spin.x - s.x) * q; s.y += (board.spin.y - s.y) * q;
    o.rotation.x += (1.07 + s.x - pointer.y * .07 * sway - o.rotation.x) * k; o.children[0].rotation.y += (s.y + pointer.x * .1 * sway - o.children[0].rotation.y) * k;
  });
  return (<>
    {groups.map((g, i) => <group key={i} ref={(m) => { trays.current[i] = m; }} rotation-x={1.34}><Tray g={g} set={set} onOption={onOption} /></group>)}
    <group ref={kb} rotation-x={.5}><group><Board set={set} calm={calm} onPress={onPress} onRelease={onRelease} /></group></group>
  </>);
}

export default function PlayScene(p: { active: boolean; calm: boolean; groups: Group[]; stage: Stage; onOption: (id: string) => void; onPress: (c: string) => void; onRelease: (c: string) => void }) {
  const theme = useStore((s) => s.theme), id = useStore((s) => s.caps), set = sets.find((s) => s.id === id) ?? stock[theme];
  useEffect(() => () => { board.hot = null; board.spin.x = board.spin.y = 0; }, []);
  return (
    <Canvas shadows="percentage" dpr={[1, 2]} frameloop={p.active ? "always" : "never"} camera={{ fov: 28, position: [0, 0, 34], near: 5, far: 80 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} style={{ touchAction: "none" }}>
      <Suspense fallback={null}><Stage3D groups={p.groups} set={set} stage={p.stage} calm={p.calm} onOption={p.onOption} onPress={p.onPress} onRelease={p.onRelease} /><Lights light={theme === "light"} /></Suspense>
    </Canvas>
  );
}
