"use client";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";

export const MODEL = "/models/keyboard.glb";
export type Cap = { id: string; w: number; x: number; z: number; tilt: number; lift: number };
export type Draw = (g: CanvasRenderingContext2D, cap: Cap, size: number) => void;
/** Keys start scattered in the air, then fly to their places. */
export type Build = { onStart: () => void; onLand: (id: string, n: number) => void; onNear: () => void; onDone: () => void };
export type CapState = { press: number; glow: number; color: string };

const white = new THREE.Color("#fff"), hue = new THREE.Color();
/** Points each cap's top face at its own cell of one shared texture. */
function cellGeometry(src: THREE.BufferGeometry, i: number, n: number) {
  const g = src.clone(), uv = g.attributes.uv as THREE.BufferAttribute, a = new Float32Array(uv.count * 2), c = i % n, r = Math.floor(i / n);
  for (let k = 0; k < uv.count; k++) { const u = uv.getX(k), v = uv.getY(k), side = u < -.5; a[k * 2] = (c + (side ? .03 : .02 + u * .96)) / n; a[k * 2 + 1] = (r + (side ? .03 : .02 + v * .96)) / n; }
  g.setAttribute("uv", new THREE.BufferAttribute(a, 2)); return g;
}

type Air = { t: number; frames: number; landed: number; from: { x: number; y: number; z: number; rx: number; ry: number; rz: number; pop: number; go: number; down: boolean }[] };
const out = (p: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, p)), 3), rnd = (n: number) => (Math.random() - .5) * 2 * n;
/** Random places around the board, on a loose grid so keys spread evenly. They leave in a wave from the left. */
const scatter = (caps: Cap[]): Air => ({ t: 0, frames: 0, landed: 0, from: caps.map((k, i) => { const col = i % 13, row = Math.floor(i / 13); return { x: (col - 6) * 2.5 + rnd(1), y: 3 + Math.random() * 5, z: (((row * 5) % 7) - 3) * 2.1 + rnd(.9), rx: rnd(2.6), ry: rnd(3), rz: rnd(2.2), pop: .12 + Math.random() * .25, go: .5 + (k.x + 8) * .04 + Math.random() * .2, down: false }; }) });

export function Caps({ caps, draw, shell, caseName, read, onPress, onRelease, onHover, version, build }: {
  caps: Cap[]; draw: Draw; shell: string; build?: Build; caseName?: "case_60" | "case_75" | "case_skills"; version: string;
  read: (id: string, t: number) => CapState; onPress: (id: string) => void; onRelease: (id: string) => void; onHover?: (id: string | null) => void;
}) {
  const { nodes } = useGLTF(MODEL) as unknown as { nodes: Record<string, THREE.Mesh> };
  const n = Math.ceil(Math.sqrt(caps.length)), refs = useRef<(THREE.Mesh | null)[]>([]), sim = useRef(caps.map(() => ({ y: 0, g: 0 }))), shellRef = useRef<THREE.Mesh>(null), air = useRef<Air | null>(null), began = useRef(false);
  const atlas = useMemo(() => { const c = document.createElement("canvas"); c.width = c.height = n * 224; const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, [n]);
  const parts = useMemo(() => caps.map((k, i) => ({ geo: cellGeometry(nodes["cap_" + String(k.w).replace(".", "_")].geometry, i, n), mat: new THREE.MeshStandardMaterial({ map: atlas, roughness: .52, metalness: .02, emissiveMap: atlas, emissive: "#000", side: THREE.DoubleSide, shadowSide: THREE.BackSide }) })), [caps, nodes, atlas, n]);
  useEffect(() => () => parts.forEach((p) => { p.geo.dispose(); p.mat.dispose(); }), [parts]);
  useEffect(() => {
    let live = true;
    const paint = () => {
      if (!live) return; const c = atlas.image as HTMLCanvasElement, g = c.getContext("2d")!, s = 224;
      caps.forEach((k, i) => { g.save(); g.translate((i % n) * s, Math.floor(i / n) * s); g.beginPath(); g.rect(0, 0, s, s); g.clip(); draw(g, k, s); g.restore(); }); atlas.needsUpdate = true;
    };
    paint(); void document.fonts.ready.then(paint); return () => { live = false; };
  }, [atlas, caps, draw, n, version]);

  useFrame(({ clock }, dt) => {
    const d = Math.min(dt, .05), a = air.current;
    if (build && !began.current) { began.current = true; air.current = scatter(caps); build.onStart(); return; }
    // The first frames compile shaders and can take long, so the show's clock starts after them.
    if (a) { a.t += a.frames++ < 4 ? 0 : Math.min(dt, .034); if (shellRef.current) { const q = out(a.t / .5); shellRef.current.position.y = (1 - q) * -2.4; shellRef.current.scale.setScalar(.7 + q * .3); } }
    for (let i = 0; i < caps.length; i++) {
      const m = refs.current[i]; if (!m) continue; const s = read(caps[i].id, clock.elapsedTime), v = sim.current[i], mat = parts[i].mat;
      v.y += (-s.press * .2 - v.y) * (1 - Math.exp(-d * (s.press > .5 ? 60 : 24))); v.g += (s.glow - v.g) * (1 - Math.exp(-d * (s.glow > v.g ? 40 : 7)));
      m.position.y = caps[i].lift + v.y; hue.set(s.color); mat.color.copy(white).lerp(hue, Math.min(.86, v.g)); mat.emissive.copy(hue).multiplyScalar(v.g * .45);
      if (a) {
        const s0 = a.from[i], up = out((a.t - s0.pop) / .4), p = Math.max(0, Math.min(1, (a.t - s0.go) / .62)), e = p * p * (3 - 2 * p), far = 1 - e, bob = Math.sin(a.t * 2 + i) * .25;
        m.scale.setScalar(Math.max(.001, up)); m.position.set(caps[i].x + (s0.x - caps[i].x) * far, m.position.y + (s0.y + bob) * far + Math.sin(p * Math.PI) * 2.2, caps[i].z + (s0.z - caps[i].z) * far); m.rotation.set(caps[i].tilt + s0.rx * far, (s0.ry + a.t * .5) * far, s0.rz * far);
        if (p === 1 && !s0.down) { s0.down = true; v.y = -.3; v.g = .8; build?.onLand(caps[i].id, a.landed++); if (a.landed === Math.floor(caps.length * .62)) build?.onNear(); }
      }
    }
    if (a && a.landed === caps.length) { air.current = null; caps.forEach((k, i) => { const m = refs.current[i]; m?.scale.setScalar(1); m?.rotation.set(k.tilt, 0, 0); m?.position.set(k.x, m.position.y, k.z); }); if (shellRef.current) { shellRef.current.position.y = 0; shellRef.current.scale.setScalar(1); } build?.onDone(); }
  });
  const stop = (f: (id: string) => void, id: string) => (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); f(id); };
  return (
    <group>
      {caseName && <mesh ref={shellRef} geometry={nodes[caseName].geometry} receiveShadow castShadow><meshStandardMaterial color={shell} roughness={.42} metalness={.25} /></mesh>}
      {caps.map((k, i) => (
        <mesh key={k.id} ref={(m) => { refs.current[i] = m; }} geometry={parts[i].geo} material={parts[i].mat} position={[k.x, k.lift, k.z]} rotation-x={k.tilt} castShadow receiveShadow
          onPointerDown={stop(onPress, k.id)} onPointerUp={stop(onRelease, k.id)} onPointerOver={onHover && stop(onHover, k.id)}
          onPointerOut={() => { onRelease(k.id); onHover?.(null); }} />
      ))}
    </group>
  );
}
useGLTF.preload(MODEL);
