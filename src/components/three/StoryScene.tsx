"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { stage } from "@/lib/stage";

/* ---------- dimensions ---------- */

const FH = 0.9; // storey height
const W = 4.4;
const D = 3;
const CLASH_FLOOR = 3;

const COLORS = {
  hvac: "#38d6ff",
  plumbing: "#4ade80",
  electrical: "#ffc247",
  fire: "#ff4a3d",
};

/* ---------- shared geometry and materials ----------
   Created once at module scope: this module only ever loads in the browser
   (dynamic import, ssr: false) and the scene mutates these every frame. */

function facadeLines(w: number, h: number, d: number, step: number) {
  const pts: number[] = [];
  const x = w / 2;
  const z = d / 2;
  const y0 = -h / 2;
  const y1 = h / 2;
  const seg = (a: number[], b: number[]) => pts.push(...a, ...b);
  for (const y of [y0, y1]) {
    seg([-x, y, -z], [x, y, -z]);
    seg([x, y, -z], [x, y, z]);
    seg([x, y, z], [-x, y, z]);
    seg([-x, y, z], [-x, y, -z]);
  }
  for (let i = 0; i <= Math.round(w / step); i++) {
    const px = -x + (i * w) / Math.round(w / step);
    seg([px, y0, -z], [px, y1, -z]);
    seg([px, y0, z], [px, y1, z]);
  }
  for (let i = 1; i < Math.round(d / step); i++) {
    const pz = -z + (i * d) / Math.round(d / step);
    seg([-x, y0, pz], [-x, y1, pz]);
    seg([x, y0, pz], [x, y1, pz]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return g;
}

const geo = {
  slab: new THREE.BoxGeometry(W, 0.1, D),
  slabEdges: new THREE.EdgesGeometry(new THREE.BoxGeometry(W, 0.1, D)),
  column: new THREE.BoxGeometry(0.15, FH - 0.1, 0.15),
  core: new THREE.BoxGeometry(0.9, FH - 0.1, 0.8),
  coreEdges: new THREE.EdgesGeometry(new THREE.BoxGeometry(0.9, FH - 0.1, 0.8)),
  glass: new THREE.BoxGeometry(W - 0.06, FH - 0.12, D - 0.06),
  facade: facadeLines(W - 0.04, FH - 0.12, D - 0.04, 0.55),
  duct: new THREE.BoxGeometry(W - 0.9, 0.17, 0.32),
  branch: new THREE.BoxGeometry(0.2, 0.12, 0.85),
  diffuser: new THREE.BoxGeometry(0.3, 0.04, 0.3),
  pipe: new THREE.CylinderGeometry(0.04, 0.04, W - 0.7, 10),
  riser: new THREE.CylinderGeometry(0.05, 0.05, FH, 10),
  tray: new THREE.BoxGeometry(0.2, 0.05, D - 0.6),
  trayCross: new THREE.BoxGeometry(W - 1.4, 0.05, 0.16),
  sprinklerPipe: new THREE.CylinderGeometry(0.025, 0.025, W - 0.8, 8),
  sprinkler: new THREE.SphereGeometry(0.05, 10, 10),
  clash: new THREE.SphereGeometry(0.16, 24, 24),
  ring: new THREE.TorusGeometry(0.26, 0.01, 8, 48),
};

const emissive = (color: string) =>
  new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1, transparent: true, toneMapped: false, roughness: 0.4 });

const mat = {
  slab: new THREE.MeshStandardMaterial({ color: "#191214", roughness: 0.55, metalness: 0.35, transparent: true }),
  slabEdge: new THREE.LineBasicMaterial({ color: "#ff5a3c", transparent: true, toneMapped: false }),
  column: new THREE.MeshStandardMaterial({ color: "#3b2d2f", emissive: "#ff6a2d", emissiveIntensity: 0, roughness: 0.5, transparent: true, toneMapped: false }),
  coreEdge: new THREE.LineBasicMaterial({ color: "#ffb08a", transparent: true, toneMapped: false }),
  glass: new THREE.MeshStandardMaterial({ color: "#ffc9b8", transparent: true, opacity: 0.1, depthWrite: false, roughness: 0.05, metalness: 0.7 }),
  facade: new THREE.LineBasicMaterial({ color: "#ffd9cc", transparent: true, toneMapped: false }),
  hvac: emissive(COLORS.hvac),
  plumbing: emissive(COLORS.plumbing),
  electrical: emissive(COLORS.electrical),
  fire: emissive(COLORS.fire),
  clash: new THREE.MeshBasicMaterial({ color: "#ff2d2d", transparent: true, toneMapped: false }),
  ghost: new THREE.LineBasicMaterial({ color: "#5a2a22", transparent: true, opacity: 0.55 }),
};
const mepMats = [mat.hvac, mat.plumbing, mat.electrical, mat.fire];
const tmp = {
  cam: new THREE.Vector3(),
  red: new THREE.Color("#ff2d2d"),
  green: new THREE.Color("#3dff9a"),
  edge: new THREE.Color("#ff5a3c"),
};

/* ---------- story keyframes (hero, architecture, structure, MEP, coordination) ---------- */

const K = {
  glass: [0.1, 0.5, 0, 0, 0.05],
  facade: [0.3, 0.95, 0, 0, 0.18],
  slab: [1, 1, 0.14, 0.92, 0.45],
  slabEdge: [0.9, 0.5, 1.8, 0.8, 0.7],
  structure: [0, 0, 1.15, 0.05, 0.12],
  mepGlow: [1.5, 0.1, 0.04, 2.3, 1.15],
  mepOpacity: [1, 0.25, 0.06, 1, 1],
  explode: [0, 0, 0.12, 1, 0],
  clash: [0, 0, 0, 0, 1],
  angle: [0, -0.55, 0.5, -0.95, -0.35],
  cam: [
    [11.5, 4.6, 13],
    [13, 1.4, 10],
    [10, 0.8, 14],
    [12.5, 11.5, 13.5],
    [10.5, 4.2, 12.5],
  ],
  target: [0.2, 0.3, 0.1, 0.2, 0.1],
};

const smooth = (a: number, b: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
/** Each chapter holds its look, then blends into the next over the last part of its span. */
function split(T: number) {
  const i = Math.max(0, Math.min(3, Math.floor(T)));
  return { i, f: smooth(0.5, 1, T - i) };
}
const at = (arr: number[], i: number, f: number) => THREE.MathUtils.lerp(arr[i], arr[i + 1], f);

/* ---------- building ---------- */

function Floor({ index, top }: { index: number; top: boolean }) {
  const flip = index % 2 === 0 ? 1 : -1;
  const columns = useMemo(() => {
    const pts: [number, number][] = [];
    for (const x of [-1, -0.34, 0.34, 1]) for (const z of [-1, 1]) pts.push([x * (W / 2 - 0.22), z * (D / 2 - 0.22)]);
    return pts;
  }, []);
  const y = FH - 0.2;

  return (
    <group>
      <mesh geometry={geo.slab} material={mat.slab} />
      <lineSegments geometry={geo.slabEdges} material={mat.slabEdge} />
      {top && (
        <group position={[0, FH, 0]}>
          <mesh geometry={geo.slab} material={mat.slab} />
          <lineSegments geometry={geo.slabEdges} material={mat.slabEdge} />
        </group>
      )}

      {columns.map(([x, z], i) => (
        <mesh key={i} geometry={geo.column} material={mat.column} position={[x, FH / 2, z]} />
      ))}
      <group position={[-1.1, FH / 2, 0]}>
        <mesh geometry={geo.core} material={mat.column} />
        <lineSegments geometry={geo.coreEdges} material={mat.coreEdge} />
      </group>

      <group position={[0, FH / 2, 0]}>
        <mesh geometry={geo.glass} material={mat.glass} />
        <lineSegments geometry={geo.facade} material={mat.facade} />
      </group>

      {/* HVAC: main duct, branches and diffusers */}
      <mesh geometry={geo.duct} material={mat.hvac} position={[0.3, y, 0.55 * flip]} />
      {[-0.7, 0.4, 1.4].map((x) => (
        <group key={x} position={[x, y, 0]}>
          <mesh geometry={geo.branch} material={mat.hvac} position={[0, 0, 0.05 * flip]} />
          <mesh geometry={geo.diffuser} material={mat.hvac} position={[0, -0.1, -0.42 * flip]} />
        </group>
      ))}

      {/* Plumbing */}
      <mesh geometry={geo.pipe} material={mat.plumbing} position={[0.2, y - 0.16, -0.95 * flip]} rotation={[0, 0, Math.PI / 2]} />
      <mesh geometry={geo.riser} material={mat.plumbing} position={[1.85, FH / 2, -0.95 * flip]} />

      {/* Electrical cable trays */}
      <mesh geometry={geo.tray} material={mat.electrical} position={[1.55 * flip, y - 0.05, 0]} />
      <mesh geometry={geo.trayCross} material={mat.electrical} position={[0.2, y - 0.05, 1.1 * -flip]} />

      {/* Fire sprinklers */}
      <mesh geometry={geo.sprinklerPipe} material={mat.fire} position={[0.2, y + 0.06, -0.15 * flip]} rotation={[0, 0, Math.PI / 2]} />
      {[-1.2, -0.3, 0.6, 1.5].map((x) => (
        <mesh key={x} geometry={geo.sprinkler} material={mat.fire} position={[x, y - 0.02, -0.15 * flip]} />
      ))}
    </group>
  );
}

/** Wireframe neighbours for a sense of site and depth. */
function Context() {
  const boxes = useMemo(() => {
    const list: { pos: [number, number, number]; geo: THREE.EdgesGeometry }[] = [];
    const spots = [
      [-9, -6, 3, 4, 3],
      [-12, 3, 4, 2.4, 4],
      [8, -9, 3.5, 6, 3],
      [12, 2, 3, 3.2, 5],
      [-5, -12, 5, 2, 3],
      [3, -14, 3, 5, 3],
      [-15, -8, 4, 7, 4],
      [15, -10, 4, 4.5, 4],
    ];
    for (const [x, z, w, h, d] of spots) {
      list.push({ pos: [x, h / 2, z], geo: new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)) });
    }
    return list;
  }, []);
  return (
    <group>
      {boxes.map((b, i) => (
        <lineSegments key={i} geometry={b.geo} material={mat.ghost} position={b.pos} />
      ))}
    </group>
  );
}

function Particles({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    // Deterministic scatter so renders stay pure.
    for (let i = 0; i < count; i++) {
      const a = Math.sin(i * 12.9898) * 43758.5453;
      const b = Math.sin(i * 78.233) * 12543.123;
      const c = Math.sin(i * 39.425) * 96321.77;
      pos[i * 3] = ((a - Math.floor(a)) - 0.5) * 30;
      pos[i * 3 + 1] = (b - Math.floor(b)) * 16 - 4;
      pos[i * 3 + 2] = ((c - Math.floor(c)) - 0.5) * 30;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count]);

  useFrame((_, delta) => {
    if (!ref.current || stage.reduced) return;
    ref.current.rotation.y += delta * 0.015;
    ref.current.position.y = (ref.current.position.y + delta * 0.12) % 2;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial color="#ffb38a" size={0.045} transparent opacity={0.75} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </points>
  );
}

function Building({ floors, mobile }: { floors: number; mobile: boolean }) {
  const root = useRef<THREE.Group>(null);
  const floorRefs = useRef<(THREE.Group | null)[]>([]);
  const clash = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const smoothT = useRef(0);
  const spin = useRef(0);
  const started = useRef<number | null>(null);
  const view = useRef({ w: 0, h: 0 });

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    if (started.current === null) started.current = time;
    const since = time - started.current;

    smoothT.current = THREE.MathUtils.damp(smoothT.current, stage.t, 4.5, delta);
    const T = smoothT.current;
    const { i, f } = split(T);

    // Materials follow the story
    mat.glass.opacity = at(K.glass, i, f);
    mat.facade.opacity = at(K.facade, i, f);
    mat.slab.opacity = at(K.slab, i, f);
    mat.slab.depthWrite = mat.slab.opacity > 0.6;
    mat.slabEdge.opacity = Math.min(1, at(K.slabEdge, i, f));
    mat.slabEdge.color.copy(tmp.edge).multiplyScalar(Math.max(1, at(K.slabEdge, i, f)));
    const structure = at(K.structure, i, f);
    mat.column.emissiveIntensity = structure;
    mat.coreEdge.opacity = 0.25 + Math.min(0.75, structure);
    const glow = at(K.mepGlow, i, f);
    const mepOpacity = at(K.mepOpacity, i, f);
    for (const m of mepMats) {
      m.emissiveIntensity = glow * (1 + (stage.reduced ? 0 : Math.sin(time * 2.2) * 0.08));
      m.opacity = mepOpacity;
      m.depthWrite = mepOpacity > 0.6;
    }

    // Floors: staggered assembly on load, then the exploded view
    const explode = at(K.explode, i, f);
    floorRefs.current.forEach((g, n) => {
      if (!g) return;
      const intro = stage.reduced ? 1 : 1 - Math.pow(1 - THREE.MathUtils.clamp((since - 1.3 - n * 0.14) / 1, 0, 1), 3);
      g.position.y = n * FH + explode * n * 0.78 + (1 - intro) * 9;
      g.scale.setScalar(0.5 + 0.5 * intro);
      g.visible = intro > 0.001;
    });

    if (root.current) {
      if (!stage.reduced) spin.current = (spin.current + delta * 0.14) % (Math.PI * 2);
      const heroSpin = spin.current > Math.PI ? spin.current - Math.PI * 2 : spin.current;
      const story = smooth(0.45, 1, T);
      const sway = stage.reduced ? 0 : Math.sin(time * 0.35) * 0.1;
      const target = THREE.MathUtils.lerp(heroSpin, at(K.angle, i, f) + sway, story) - 0.6 + stage.px * 0.18;
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, target, 4, delta);
      root.current.position.y = -((floors - 1) * FH) / 2 - explode * (floors - 1) * 0.39;
    }

    // Clash marker: pulses red, then resolves to green
    const clashW = at(K.clash, i, f);
    if (clash.current && ring.current) {
      clash.current.visible = clashW > 0.02;
      const resolved = smooth(4.45, 4.62, T);
      mat.clash.color.copy(tmp.red).lerp(tmp.green, resolved).multiplyScalar(2.2);
      mat.clash.opacity = clashW;
      const pulse = (time * 1.3) % 1;
      clash.current.scale.setScalar(clashW * (1 + Math.sin(time * 6) * 0.08 * (1 - resolved)));
      ring.current.scale.setScalar(1 + pulse * 2.2 * (1 - resolved * 0.6));
      (ring.current.material as THREE.MeshBasicMaterial).opacity = (1 - pulse) * clashW;
      ring.current.lookAt(state.camera.position);
      // The label is plain DOM, placed by projecting the marker into screen space.
      const el = stage.label;
      if (el) {
        clash.current.getWorldPosition(tmp.cam);
        tmp.cam.y += 0.6;
        tmp.cam.project(state.camera);
        const x = (tmp.cam.x * 0.5 + 0.5) * state.size.width;
        const y = (-tmp.cam.y * 0.5 + 0.5) * state.size.height;
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
        (el.children[0] as HTMLElement).style.opacity = String(clashW * (1 - resolved));
        (el.children[1] as HTMLElement).style.opacity = String(clashW * resolved);
      }
    }

    // Camera: story keyframes + pointer parallax; the frame is offset so the model sits beside the text
    const k = mobile ? 2.05 : 1;
    tmp.cam.set(
      THREE.MathUtils.lerp(K.cam[i][0], K.cam[i + 1][0], f) * k + (stage.reduced ? 0 : stage.px * 1.3),
      THREE.MathUtils.lerp(K.cam[i][1], K.cam[i + 1][1], f) * k + (stage.reduced ? 0 : -stage.py * 0.8),
      THREE.MathUtils.lerp(K.cam[i][2], K.cam[i + 1][2], f) * k,
    );
    state.camera.position.lerp(tmp.cam, 1 - Math.exp(-3.2 * delta));
    state.camera.lookAt(0, at(K.target, i, f), 0);

    const { width, height } = state.size;
    if (view.current.w !== width || view.current.h !== height) {
      view.current = { w: width, h: height };
      const cam = state.camera as THREE.PerspectiveCamera;
      if (mobile) cam.setViewOffset(width, height, 0, height * 0.21, width, height);
      else cam.setViewOffset(width, height, -width * 0.21, 0, width, height);
    }
  });

  return (
    <group ref={root} rotation={[0, -0.6, 0]}>
      <gridHelper args={[70, 70, "#8a2a1c", "#2a1512"]} position={[0, -0.07, 0]} />
      <Context />
      {Array.from({ length: floors }, (_, n) => (
        <group
          key={n}
          ref={(el) => {
            floorRefs.current[n] = el;
          }}
        >
          <Floor index={n} top={n === floors - 1} />
          {n === Math.min(CLASH_FLOOR, floors - 2) && (
            <group ref={clash} position={[0.4, FH - 0.17, 0.15]} visible={false}>
              <mesh geometry={geo.clash} material={mat.clash} />
              <mesh ref={ring} geometry={geo.ring}>
                <meshBasicMaterial color="#ffffff" transparent toneMapped={false} />
              </mesh>
            </group>
          )}
        </group>
      ))}
    </group>
  );
}

export default function StoryScene() {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);
  // Client-only component (loaded with ssr: false), so window is available on first render.
  const [mobile] = useState(() => window.innerWidth < 900);

  useEffect(() => {
    stage.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      stage.px = (e.clientX / window.innerWidth) * 2 - 1;
      stage.py = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    // Stop rendering once the story has scrolled out of view.
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting));
    if (wrap.current) io.observe(wrap.current);
    return () => {
      window.removeEventListener("pointermove", onMove);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden="true">
      <Canvas
        flat
        dpr={[1, mobile ? 1.5 : 1.75]}
        frameloop={active ? "always" : "never"}
        camera={{ position: [16, 8, 18], fov: 32, near: 0.1, far: 120 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        fallback={null}
      >
        <color attach="background" args={["#05060a"]} />
        <fog attach="fog" args={["#05060a", 22, 60]} />
        <ambientLight intensity={0.9} />
        <directionalLight position={[7, 12, 5]} intensity={2.2} color="#ffe1d6" />
        <pointLight position={[-7, 4, -5]} intensity={90} color="#ff3d2e" />
        <pointLight position={[6, -2, 7]} intensity={40} color="#ff8a3d" />
        <pointLight position={[9, 6, -8]} intensity={70} color="#2f7dff" />
        <Building floors={mobile ? 6 : 7} mobile={mobile} />
        <Particles count={mobile ? 220 : 520} />
        <EffectComposer multisampling={mobile ? 0 : 4}>
          <Bloom mipmapBlur luminanceThreshold={1} intensity={mobile ? 0.7 : 1.05} radius={0.75} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette eskil={false} offset={0.25} darkness={0.7} />
        </EffectComposer>
      </Canvas>
      <div
        ref={(el) => {
          stage.label = el;
        }}
        className="pointer-events-none absolute left-0 top-0 whitespace-nowrap will-change-transform"
      >
        <div style={{ opacity: 0 }} className="mono rounded-full bg-red-600 px-3 py-1 text-[11px] font-bold text-white shadow-[0_0_24px_rgba(255,45,45,.8)]">
          ● CLASH · DUCT × SPRINKLER
        </div>
        <div style={{ opacity: 0 }} className="mono absolute inset-0 rounded-full bg-emerald-400 px-3 py-1 text-center text-[11px] font-bold text-black shadow-[0_0_24px_rgba(61,255,154,.8)]">
          ✓ RESOLVED
        </div>
      </div>
    </div>
  );
}
