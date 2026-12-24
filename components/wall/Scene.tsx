"use client";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { pattern } from "@/lib/print";
import { height, spot } from "@/lib/terrain";
import { FOV, screen, view } from "./view";

export type Slot = { key: string; seed: number; kind: 0 | 1 | 2 };
const TW = 144, TH = 192, GHOSTS = 18, LAYERS = 420;

const vert = `attribute vec4 aData;varying vec2 vUv;varying vec4 vData;varying vec3 vP;varying mat3 vB;uniform float uT;
void main(){vUv=uv;vData=aData;vec3 p=position;float r=length((uv-.5)*2.);float lift=aData.w;
p.z+=(1.-min(1.,r*r))*(.07+.05*lift);vec4 w=instanceMatrix*vec4(p*(1.+lift*.12),1.);w.z+=lift*.22+sin(uT*.7+w.x*.8+w.y*.6)*.02;
vec4 v=modelViewMatrix*w;vP=v.xyz;mat3 m=mat3(modelViewMatrix)*mat3(instanceMatrix);vec2 c=(uv-.5)*2.;
vec3 n=normalize(m*normalize(vec3(c*.32*(1.-r*.2),1.))),t=normalize(m[0]);t=normalize(t-n*dot(n,t));vB=mat3(t,cross(n,t),n);gl_Position=projectionMatrix*v;}`;
const frag = `precision highp sampler2DArray;uniform sampler2DArray uMap;uniform vec3 uLight,uInk,uGhost,uPlate,uMine,uRim;uniform float uDark,uGA,uFog;varying vec2 vUv;varying vec4 vData;varying vec3 vP;varying mat3 vB;
float H(vec2 u){return texture(uMap,vec3(u,vData.x)).r;}
vec3 hue(float t){return .5+.5*cos(6.2831*(t+vec3(0.,.33,.62)));}
void main(){vec2 e=vec2(1./${TW}.,1./${TH}.);vec2 c=(vUv-.5)*2.;float rr=length(c*vec2(1.,1.));float h=H(vUv);
float fog=smoothstep(uFog*1.75,uFog*.95,-vP.z);
if(vData.y<.5){vec3 gn=normalize(vB*vec3(0.,0.,1.)),gl=normalize(uLight-vP);float g=h*uGA*fog*(.45+1.5*pow(max(dot(gn,gl),0.),2.))*(1.+vData.w*2.5);if(g<.004)discard;gl_FragColor=vec4(uGhost,g);
#include <colorspace_fragment>
return;}
float shown=smoothstep(vData.z*1.5,vData.z*1.5-.3,rr);
float gx=H(vUv+vec2(e.x,0.))-H(vUv-vec2(e.x,0.)),gy=H(vUv+vec2(0.,e.y))-H(vUv-vec2(0.,e.y));
vec3 n=normalize(vB*normalize(vec3(-gx*1.15*shown,-gy*1.15*shown,1.))),L=normalize(uLight-vP),V=normalize(-vP),R=normalize(L+V);
float df=max(dot(n,L),0.),sp=pow(max(dot(n,R),0.),38.),fr=pow(1.-max(dot(n,V),0.),3.);
float plate=smoothstep(1.,.965,rr),ring=smoothstep(.93,.965,rr)*plate;
vec3 tint=mix(uInk,mix(uInk,hue(fract(vData.x*.618)),.42),step(vData.y,1.5));tint=mix(tint,uMine,step(1.5,vData.y));
float ink=h*shown;vec3 col=mix(uPlate*(.55+.75*df),tint*(.34+.82*df),ink);
col+=sp*mix(.12,.85,ink)*mix(vec3(1.),tint,.35)*mix(.55,1.,uDark);col+=fr*uRim*.35;col=mix(col,tint*(.5+.5*df),ring*.55);
col+=uMine*vData.w*.1;float a=plate*mix(.9,1.,ink)*fog;if(a<.01)discard;gl_FragColor=vec4(col,a);
#include <colorspace_fragment>
}`;

const gVert = `attribute float aS;uniform float uDpr,uFog,uT;varying float vA;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=uDpr*(1.5+aS*1.3)*clamp(15./-v.z,.7,2.6);vA=smoothstep(uFog*2.1,uFog*.7,-v.z)*(.35+aS*.65);}`;
const gFrag = `uniform vec3 uCol;uniform float uA;varying float vA;void main(){float s=smoothstep(.5,.2,length(gl_PointCoord-.5));gl_FragColor=vec4(uCol,s*vA*uA);
#include <colorspace_fragment>
}`;

/** One greyscale layer per print, drawn a few per frame so opening the page never stalls. */
function useLayers(slots: Slot[]) {
  const st = useMemo(() => { const t = new THREE.DataArrayTexture(new Uint8Array(TW * TH * LAYERS), TW, TH, LAYERS); t.format = THREE.RedFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return { t, at: new Map<number, number>(), todo: [] as [number, number][], first: true }; }, []);
  useEffect(() => () => st.t.dispose(), [st]);
  const layers = useMemo(() => { const at = new Map<number, number>(); let next = 0; for (const s of slots) if (s.kind) { if (!at.has(s.seed) && next < LAYERS - GHOSTS) at.set(s.seed, next++); } return { at, of: (s: Slot, i: number) => (s.kind ? at.get(s.seed) ?? i % (LAYERS - GHOSTS) : LAYERS - 1 - (i % GHOSTS)) }; }, [slots]);
  useEffect(() => { const want: [number, number][] = [...layers.at].map(([seed, l]) => [l, seed]); for (let g = 0; g < GHOSTS; g++) want.push([LAYERS - 1 - g, 9100 + g * 37]); st.todo = want.filter(([l, seed]) => st.at.get(l) !== seed); }, [layers, st]);
  useFrame(() => {
    const end = performance.now() + 5; let any = false;
    while (st.todo.length && performance.now() < end) {
      const [l, seed] = st.todo.shift()!, f = pattern(seed), d = st.t.image.data as Uint8Array, o = l * TW * TH; st.at.set(l, seed); any = true;
      for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) d[o + y * TW + x] = 255 * f(((x + .5) / TW) * 2 - 1, 1 - ((y + .5) / TH) * 2);
      if (!st.first) st.t.addLayerUpdate(l);
    }
    if (any) st.t.needsUpdate = true; st.first = false; // the first upload is the whole texture, later ones only changed layers
  });
  return { tex: st.t, of: layers.of };
}

function Prints({ slots, light, born, onFrame }: { slots: Slot[]; light: boolean; born: string | null; onFrame: () => void }) {
  const mesh = useRef<THREE.InstancedMesh>(null), mat = useRef<THREE.ShaderMaterial>(null), { tex, of } = useLayers(slots), spots = useMemo(() => slots.map((_, i) => spot(i)), [slots]);
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(.8, 1.06, 8, 10); g.setAttribute("aData", new THREE.InstancedBufferAttribute(new Float32Array(slots.length * 4), 4).setUsage(THREE.DynamicDrawUsage)); return g; }, [slots]);
  useEffect(() => () => geo.dispose(), [geo]);
  const data = useRef({ reveal: new Map<string, number>(), lift: new Float32Array(0), v: new THREE.Vector3() });
  useEffect(() => {
    const m = mesh.current; if (!m) return; const o = new THREE.Object3D(), up = new THREE.Vector3(0, 0, 1), n = new THREE.Vector3(), q = new THREE.Quaternion();
    spots.forEach((s, i) => { n.set(s.nx * .8, s.ny * .8, 1).normalize(); o.position.set(s.x, s.y, s.z + .04); o.quaternion.setFromUnitVectors(up, n).multiply(q.setFromAxisAngle(up, s.rot)); o.scale.setScalar(s.size); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.instanceMatrix.needsUpdate = true; data.current.lift = new Float32Array(spots.length); screen.list = new Float32Array(spots.length * 3);
  }, [spots, geo]);
  const uniforms = useMemo(() => ({ uMap: { value: tex }, uT: { value: 0 }, uLight: { value: new THREE.Vector3() }, uInk: { value: new THREE.Color() }, uGhost: { value: new THREE.Color() }, uPlate: { value: new THREE.Color() }, uMine: { value: new THREE.Color() }, uRim: { value: new THREE.Color() }, uDark: { value: 1 }, uGA: { value: .15 }, uFog: { value: 20 } }), [tex]);
  useFrame(({ camera, clock }, dt) => {
    const u = mat.current?.uniforms, at = geo.getAttribute("aData") as THREE.InstancedBufferAttribute, d = data.current; if (!u || !mesh.current || d.lift.length !== slots.length) return;
    u.uT.value = clock.elapsedTime; u.uFog.value = view.d + 9; u.uDark.value = light ? 0 : 1; u.uGA.value = light ? .17 : .13;
    u.uInk.value.set(light ? "#2a2a31" : "#d9dbe4"); u.uGhost.value.set(light ? "#18181b" : "#ffffff"); u.uPlate.value.set(light ? "#ffffff" : "#1b1c21"); u.uMine.value.set(light ? "#2563eb" : "#6d9bff"); u.uRim.value.set(light ? "#ffffff" : "#8fa6ff");
    d.v.set(view.x + view.px * view.d * .42, view.y + view.py * view.d * .3 + view.d * .12, 1.2 + view.d * .2).applyMatrix4(camera.matrixWorldInverse); u.uLight.value.lerp(d.v, .16);
    const k = 1 - Math.exp(-dt * 11), f = view.h / (2 * Math.tan((FOV * Math.PI) / 360));
    slots.forEach((s, i) => {
      let r = d.reveal.get(s.key) ?? (s.key === born ? 0 : 1); if (r < 1) r = Math.min(1, r + dt / 1.5); if (s.kind) d.reveal.set(s.key, r);
      d.lift[i] += ((view.hover === i ? 1 : 0) - d.lift[i]) * k; at.setXYZW(i, of(s, i), s.kind, r, d.lift[i]);
      const p = spots[i]; d.v.set(p.x, p.y, p.z + .1).applyMatrix4(camera.matrixWorldInverse); const depth = -d.v.z; d.v.applyMatrix4(camera.projectionMatrix);
      screen.list[i * 3] = (d.v.x * .5 + .5) * view.w; screen.list[i * 3 + 1] = (-d.v.y * .5 + .5) * view.h; screen.list[i * 3 + 2] = depth > .5 ? (f * .52 * p.size) / depth : 0;
    });
    at.needsUpdate = true; onFrame();
  });
  return <instancedMesh key={slots.length} ref={mesh} args={[geo, undefined, slots.length]} frustumCulled={false}><shaderMaterial ref={mat} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} transparent depthWrite={false} side={THREE.DoubleSide} /></instancedMesh>;
}

function Ground({ light }: { light: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null), geo = useMemo(() => {
    const n = 150, step = .32, p: number[] = [], s: number[] = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i - n / 2) * step, y = (j - n / 2) * step; if (x * x + y * y > 540) continue; p.push(x, y, height(x, y) - .16); s.push(i % 5 === 0 && j % 5 === 0 ? 1 : 0); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("aS", new THREE.Float32BufferAttribute(s, 1)); return g;
  }, []);
  const uniforms = useMemo(() => ({ uDpr: { value: 1 }, uFog: { value: 20 }, uT: { value: 0 }, uCol: { value: new THREE.Color() }, uA: { value: 1 } }), []);
  useFrame(({ gl }) => { const u = mat.current?.uniforms; if (!u) return; u.uDpr.value = gl.getPixelRatio(); u.uFog.value = view.d + 6; u.uCol.value.set(light ? "#18181b" : "#c9d2ff"); u.uA.value = light ? .5 : .62; });
  return <points geometry={geo} frustumCulled={false}><shaderMaterial ref={mat} vertexShader={gVert} fragmentShader={gFrag} uniforms={uniforms} transparent depthWrite={false} /></points>;
}

function Rig({ calm }: { calm: boolean }) {
  const camera = useThree((s) => s.camera), size = useThree((s) => s.size);
  useFrame(({ clock }, raw) => {
    const dt = Math.min(raw, .05), k = calm ? 1 : 1 - Math.exp(-dt * (view.held ? 26 : 6.5)), kz = calm ? 1 : 1 - Math.exp(-dt * 5);
    view.w = size.width; view.h = size.height;
    if (!view.held && (Math.abs(view.vx) > .001 || Math.abs(view.vy) > .001)) { view.tx += view.vx * dt; view.ty += view.vy * dt; const f = Math.exp(-dt * 3.4), r = view.reach; view.vx *= f; view.vy *= f; view.tx = Math.max(-r, Math.min(r, view.tx)); view.ty = Math.max(-r, Math.min(r, view.ty)); }
    view.x += (view.tx - view.x) * k; view.y += (view.ty - view.y) * k; view.d += (view.td - view.d) * kz;
    // Far out you look across the landscape; close up you face the print.
    const out = Math.min(1, Math.max(0, (view.d - 3) / 15)), a = .1 + out * .78, sway = calm ? 0 : Math.sin(clock.elapsedTime * .22) * .05 * out, z = height(view.x, view.y) * .7, b = sway + view.px * .05 * (calm ? 0 : 1);
    camera.position.set(view.x + Math.sin(b) * view.d, view.y - Math.sin(a) * view.d, z + Math.cos(a) * view.d); camera.up.set(0, 1, 0); camera.lookAt(view.x, view.y, z); camera.updateMatrixWorld();
  }, -1);
  return null;
}

export default function Scene({ slots, light, calm, born, onFrame }: { slots: Slot[]; light: boolean; calm: boolean; born: string | null; onFrame: () => void }) {
  return <Canvas flat dpr={[1, 1.75]} camera={{ fov: FOV, near: .3, far: 90, position: [0, -10, 26] }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}><Rig calm={calm} /><Ground light={light} /><Prints slots={slots} light={light} born={born} onFrame={onFrame} /></Canvas>;
}
