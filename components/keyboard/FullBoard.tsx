"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Caps, MODEL, type Build, type Cap } from "./Caps";
import { useDraw } from "./draw";
import { keys, rows } from "./layout";
import { board } from "./board";
import { cursor } from "@/lib/cursor";
import { setStage } from "@/lib/intro";
import { key as keySound } from "@/lib/sound";
import type { CapSet } from "@/lib/rewards";

const tilt = [.13, .09, .04, 0, -.05, -.05], lift = [.17, .12, .08, .05, .06, .08];
const caps: Cap[] = keys.map((k) => ({ id: k.code, w: k.w, x: k.x, z: k.row - (rows - 1) / 2, tilt: tilt[k.row], lift: lift[k.row] }));
const at = new Map(keys.map((k) => [k.code, k]));

function Burst() {
  const { nodes } = useGLTF(MODEL) as unknown as { nodes: Record<string, THREE.Mesh> };
  const ref = useRef<THREE.InstancedMesh>(null), seen = useRef(0), life = useRef(99), o = useMemo(() => new THREE.Object3D(), []), N = 46;
  const bits = useRef(Array.from({ length: 46 }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), s: 0 })));
  useFrame((_, dt) => {
    const m = ref.current; if (!m) return; const d = Math.min(dt, .04);
    if (board.burst !== seen.current) {
      seen.current = board.burst; life.current = 0; const c = new THREE.Color();
      bits.current.forEach((b, i) => { b.p.set((Math.random() - .5) * 11, .6, (Math.random() - .5) * 3); b.v.set((Math.random() - .5) * 7, 8 + Math.random() * 8, (Math.random() - .5) * 5); b.r.set(Math.random() * 6, Math.random() * 6, 0); b.s = .35 + Math.random() * .4; m.setColorAt(i, c.set(board.burstColors[i % board.burstColors.length])); });
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    life.current += d; m.visible = life.current < 3.2; if (!m.visible) return;
    bits.current.forEach((b, i) => { b.v.y -= 17 * d; b.p.addScaledVector(b.v, d); b.r.x += d * 4; b.r.y += d * 3; o.position.copy(b.p); o.rotation.copy(b.r); o.scale.setScalar(b.s * Math.max(0, 1 - Math.max(0, life.current - 2.2))); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[nodes.cap_1.geometry, undefined, N]} visible={false} frustumCulled={false}><meshStandardMaterial roughness={.5} side={THREE.DoubleSide} /></instancedMesh>;
}

/** The whole keyboard: case, keys, the light ripple and flying keycaps. */
export function Board({ set, calm, intro = false, onPress, onRelease }: { set: CapSet; intro?: boolean; calm: boolean; onPress: (c: string) => void; onRelease: (c: string) => void }) {
  const draw = useDraw(set), last = useRef(0);
  const [build] = useState<Build | undefined>(() => intro ? { onStart: () => { board.building = true; setStage("build"); }, onLand: (id, n) => { if (n % 4 === 0) keySound(id, false, .4); }, onNear: () => setStage("go"), onDone: () => { board.building = false; board.built = true; setStage("go"); keySound("Space", false, .8); board.ripple(); } } : undefined);
  useEffect(() => { if (!calm && !board.building && (!build || board.built)) { const t = setTimeout(() => board.ripple(), 500); return () => clearTimeout(t); } }, [calm, set, build]);
  useEffect(() => () => { cursor.over = null; }, []);
  const read = useCallback((code: string, t: number) => {
    const k = at.get(code)!, tone = board.down.get(code); let press = tone ? 1 : 0, glow = tone ? (tone === "ghost" ? .4 : .85) : 0, color = tone === "bad" ? "#ff2f52" : set.glow;
    if (code === "Escape") { if (board.wave >= 0) { board.wave += Math.min(.05, t - last.current) * 17; if (board.wave > 25) board.wave = -1; } last.current = t; }
    if (board.wave >= 0) { const q = board.wave - Math.hypot(k.x, (k.row - 2.5) * 1.4) * 1.25; if (q > 0 && q < 3) { const b = Math.sin((q / 3) * Math.PI); press = Math.max(press, b * .8); glow = Math.max(glow, b * .6); } }
    if (board.next === code && !tone) { glow = Math.max(glow, .3 + Math.sin(t * 5) * .1); color = set.glow; }
    return { press, glow, color };
  }, [set]);
  return <><Caps build={build} caps={caps} draw={draw} version={set.name} shell={set.shell} caseName="case_75" read={read} onPress={onPress} onRelease={onRelease} onHover={(c) => { cursor.over = c ? "hand" : null; }} /><Burst /></>;
}
