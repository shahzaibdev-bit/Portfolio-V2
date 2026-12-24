"use client";
import { Suspense, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Board } from "./FullBoard";
import { board } from "./board";
import { Lights } from "./Lights";
import { stage } from "@/lib/intro";
import { stock } from "@/lib/rewards";
import { useStore } from "@/lib/store";

function Rig({ children, calm }: { children: React.ReactNode; calm: boolean }) {
  const outer = useRef<THREE.Group>(null), inner = useRef<THREE.Group>(null), size = useThree((s) => s.size), first = useRef(true);
  useFrame(({ pointer, clock, viewport }, dt) => {
    const o = outer.current, i = inner.current; if (!o || !i) return;
    const wide = size.width >= 1024, W = Math.min(viewport.width, (1560 / size.height) * viewport.height), H = viewport.height, k = first.current ? 1 : 1 - Math.exp(-Math.min(dt, .05) * 3.6), t = clock.elapsedTime, sway = calm ? 0 : 1;
    // During the opening the board is built in the middle of the screen, then it glides to its place.
    const goal = !calm && stage() !== "go" ? { x: 0, y: -H * .02, s: Math.min(1, (W * (wide ? .62 : .94)) / 17.4), rx: .98, ry: -.1 } : wide ? { x: W * .243, y: H * .088, s: Math.min(.8, (W * .395) / 17), rx: .86, ry: -.38 } : { x: 0, y: -H * (size.width < 640 ? .148 : .175), s: Math.min((W * (size.width < 640 ? .88 : .94)) / 17.4, (H * .42) / 8.6), rx: .92, ry: -.24 };
    o.position.x += (goal.x - o.position.x) * k; o.position.y += (goal.y + Math.sin(t * .9) * .09 * sway - o.position.y) * k; o.scale.setScalar(o.scale.x + (goal.s - o.scale.x) * k);
    o.rotation.x += (goal.rx - pointer.y * .1 * sway - o.rotation.x) * k; i.rotation.y += (goal.ry + pointer.x * .17 * sway - i.rotation.y) * k; first.current = false;
  });
  return <group ref={outer}><group ref={inner}>{children}</group></group>;
}

/** Always in the default colours. Won keycaps only show on the typing page. */
export default function HeroScene({ active, calm, onPress, onRelease }: { active: boolean; calm: boolean; onPress: (c: string) => void; onRelease: (c: string) => void }) {
  const theme = useStore((s) => s.theme), set = stock[theme], [intro] = useState(() => !calm && !board.built);
  return (
    <Canvas shadows="percentage" dpr={[1, 1.75]} frameloop={active ? "always" : "never"} camera={{ fov: 28, position: [0, 0, 34], near: 5, far: 80 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} style={{ touchAction: "pan-y" }}>
      <Suspense fallback={null}><Rig calm={calm}><Board intro={intro} set={set} calm={calm} onPress={onPress} onRelease={onRelease} /></Rig><Lights light={theme === "light"} /></Suspense>
    </Canvas>
  );
}
