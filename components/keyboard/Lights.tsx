"use client";
import { Environment, Lightformer } from "@react-three/drei";
export function Lights({ light }: { light: boolean }) {
  return (<>
    <ambientLight intensity={light ? 1.1 : .6} />
    <directionalLight position={[-6, 13, 7]} intensity={light ? 2.1 : 3} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-.0004} shadow-normalBias={.03} />
    <Environment frames={1} resolution={128}>
      <Lightformer intensity={light ? 2.2 : 2.4} position={[0, 8, -4]} scale={[16, 5, 1]} rotation-x={Math.PI / 2} />
      <Lightformer intensity={light ? 1.4 : 1.1} color={light ? "#fff" : "#a9c1ff"} position={[-10, 3, 2]} scale={[6, 6, 1]} rotation-y={Math.PI / 2} />
      <Lightformer intensity={light ? 1.2 : .7} position={[10, 3, 3]} scale={[5, 6, 1]} rotation-y={-Math.PI / 2} />
    </Environment>
  </>);
}
