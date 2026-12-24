"use client";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { pattern, rng } from "@/lib/print";
import { sky } from "@/lib/sky";
import { useStore } from "@/lib/store";

const vert = `attribute vec3 aPrint;attribute vec2 aR;uniform float uT,uS,uP,uH,uD,uDpr,uK;varying float vA;varying float vW;
float ease(float t){t=clamp(t,0.,1.);return t*t*(3.-2.*t);}
void main(){vec3 p=position;p.z=mod(p.z+uS*9.+uT*.22,30.)-30.;
float f=ease(uP*1.7-aR.x*.7),r=length(aPrint.xy*vec2(1.,.75));
float wave=exp(-pow((r-fract(uT*.42)*3.4)*2.6,2.))*uH;
vec3 q=aPrint*uK*(1.+uH*.025)+vec3(0.,.45,-12.+wave*.55)+vec3(sin(uT+aR.x*40.),cos(uT*.8+aR.y*40.),0.)*.012;
q.z+=uD*uD*(9.+aR.x*7.);q.xy*=1.+uD*.35;p=mix(p,q,f);p.z+=uD*(1.-f)*10.;
vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
gl_PointSize=uDpr*mix((1.+aR.y*2.4)*9./max(1.,-v.z)*1.5,(2.1+aR.y*1.3+wave*1.6)*(1.+uD*3.),f);
vA=mix(smoothstep(-30.,-20.,p.z)*smoothstep(0.,-3.,p.z)*(.35+.65*abs(sin(uT*.7+aR.x*50.))),.82,f)*(1.-smoothstep(.72,1.,uD));vW=f*(uH*.55+wave);}`;
const frag = `uniform vec3 uCol,uHot;uniform float uA;varying float vA;varying float vW;void main(){float d=length(gl_PointCoord-.5);float s=smoothstep(.5,.12,d);gl_FragColor=vec4(mix(uCol,uHot,clamp(vW,0.,1.)),s*vA*uA);
#include <colorspace_fragment>
}`;

function Points({ count, calm, light }: { count: number; calm: boolean; light: boolean }) {
  const ref = useRef<THREE.ShaderMaterial>(null);
  const geo = useMemo(() => {
    const r = rng(77), g = new THREE.BufferGeometry(), a = new Float32Array(count * 3), p = new Float32Array(count * 3), q = new Float32Array(count * 2), f = pattern(20261);
    for (let i = 0; i < count; i++) {
      a.set([(r() - .5) * 34, (r() - .5) * 20, -r() * 30], i * 3);
      let x = 0, y = 0, n = 0; do { x = r() * 2 - 1; y = r() * 2 - 1; } while (f(x, y) < .55 && ++n < 60);
      p.set([x * 2.05, -y * 2.75, 0], i * 3); q.set([r(), Math.pow(r(), 3)], i * 2);
    }
    g.setAttribute("position", new THREE.BufferAttribute(a, 3)); g.setAttribute("aPrint", new THREE.BufferAttribute(p, 3)); g.setAttribute("aR", new THREE.BufferAttribute(q, 2)); return g;
  }, [count]);
  const uniforms = useMemo(() => ({ uT: { value: 0 }, uS: { value: 0 }, uP: { value: 0 }, uH: { value: 0 }, uD: { value: 0 }, uDpr: { value: 1 }, uK: { value: 1 }, uA: { value: 1 }, uCol: { value: new THREE.Color("#fff") }, uHot: { value: new THREE.Color("#5b8cff") } }), []);
  useFrame(({ gl, viewport, camera }, dt) => {
    const u = ref.current?.uniforms; if (!u) return; const k = 1 - Math.exp(-dt * 5), y = window.scrollY / window.innerHeight;
    if (!calm) u.uT.value += Math.min(dt, .05); u.uS.value += ((calm ? 0 : y * .38) - u.uS.value) * k; u.uP.value += (sky.print - u.uP.value) * k; u.uH.value += (sky.hover - u.uH.value) * k; u.uD.value = sky.dive ? Math.min(1, u.uD.value + dt * 1.2) : Math.max(0, u.uD.value - dt * 3);
    u.uDpr.value = gl.getPixelRatio(); const vw = viewport.getCurrentViewport(camera, [0, 0, -12]).width; u.uK.value = Math.min(1.12, vw / 6.2);
    u.uCol.value.set(light ? "#18181b" : "#ffffff"); u.uHot.value.set(light ? "#2563eb" : "#7aa2ff"); u.uA.value = light ? .45 : .7;
  });
  return <points geometry={geo} frustumCulled={false}><shaderMaterial ref={ref} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} transparent depthWrite={false} depthTest={false} /></points>;
}
export default function Stars({ calm }: { calm: boolean }) {
  const light = useStore((s) => s.theme) === "light", small = typeof window !== "undefined" && window.innerWidth < 768;
  return <Canvas dpr={[1, 1.5]} camera={{ fov: 45, position: [0, 0, 0], near: .1, far: 60 }} gl={{ antialias: false, alpha: true }} style={{ pointerEvents: "none" }}><Points count={small ? 4200 : 9000} calm={calm} light={light} /></Canvas>;
}
