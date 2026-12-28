"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* A night skyline of wireframe towers that rise when the footer scrolls into view.
   Drawn on a transparent canvas so the towers stand in front of the page's wordmark. */

const GROUND = "#05060a";
const PALETTE = ["#ff5a36", "#ff5a36", "#ff5a36", "#ff7a1a", "#ff5a36", "#38d6ff", "#ff5a36", "#ffc247", "#ff5a36", "#4ade80"];

/** Deterministic 0..1 value, so renders stay pure. */
const rnd = (i: number, salt: number) => {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

type Tower = { x: number; z: number; w: number; d: number; h: number; color: string; delay: number; bright: boolean };

function makeTowers(count: number): Tower[] {
  const list: Tower[] = [
    // The tall one in the middle carries the brand light.
    { x: 0, z: -5, w: 3.6, d: 3.6, h: 13.5, color: "#ffb347", delay: 0.15, bright: true },
  ];
  for (let i = 1; i < count; i++) {
    const x = (rnd(i, 1) - 0.5) * 60;
    const z = 5 - rnd(i, 2) * 24;
    // Keep the centre clear so the main tower reads.
    if (Math.abs(x) < 3.6 && z > -9) continue;
    const near = 1 - Math.min(1, Math.abs(x) / 32);
    list.push({
      x,
      z,
      w: 1.6 + rnd(i, 3) * 2.4,
      d: 1.6 + rnd(i, 4) * 2.4,
      // Low in front, taller behind, so the skyline steps up toward the wordmark without hiding it.
      h: (1.5 + Math.pow(rnd(i, 5), 1.7) * (3 + near * 4.5)) * (z < -8 ? 1.45 : 1),
      color: PALETTE[Math.floor(rnd(i, 6) * PALETTE.length)],
      delay: 0.25 + rnd(i, 7) * 1.3,
      bright: false,
    });
  }
  return list;
}

/** Floor rings, corner posts and facade mullions of one tower, standing on y = 0. */
function towerLines(w: number, h: number, d: number) {
  const pts: number[] = [];
  const x = w / 2;
  const z = d / 2;
  const seg = (a: number[], b: number[]) => pts.push(...a, ...b);
  const floors = Math.max(2, Math.round(h / 0.62));
  for (let i = 0; i <= floors; i++) {
    const y = (i / floors) * h;
    seg([-x, y, -z], [x, y, -z]);
    seg([x, y, -z], [x, y, z]);
    seg([x, y, z], [-x, y, z]);
    seg([-x, y, z], [-x, y, -z]);
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) seg([sx * x, 0, sz * z], [sx * x, h, sz * z]);
  const bays = Math.max(1, Math.round(w / 0.8));
  for (let i = 1; i < bays; i++) {
    const px = -x + (i / bays) * w;
    seg([px, 0, z], [px, h, z]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return g;
}

const pointer = { x: 0, y: 0 };

function City({ count, mobile, reduced }: { count: number; mobile: boolean; reduced: boolean }) {
  const towers = useMemo(() => makeTowers(count), [count]);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const pulses = useRef<THREE.Points>(null);
  const started = useRef<number | null>(null);

  const parts = useMemo(() => {
    const fill = new THREE.MeshBasicMaterial({ color: "#070910" });
    const lineMats = new Map<string, THREE.LineBasicMaterial>();
    for (const t of towers) {
      const key = t.color + (t.bright ? "!" : "");
      if (!lineMats.has(key)) {
        lineMats.set(key, new THREE.LineBasicMaterial({ color: t.color, transparent: true, opacity: t.bright ? 1 : 0.85, toneMapped: false }));
      }
    }
    return towers.map((t) => ({
      box: new THREE.BoxGeometry(t.w, t.h, t.d).translate(0, t.h / 2, 0),
      lines: towerLines(t.w, t.h, t.d),
      fill,
      line: lineMats.get(t.color + (t.bright ? "!" : ""))!,
    }));
  }, [towers]);

  // Points of light that climb the corners of the towers, like services rising through risers.
  const pulse = useMemo(() => {
    const n = Math.min(towers.length, mobile ? 26 : 56);
    const positions = new Float32Array(n * 3);
    const colors = new Float32Array(n * 3);
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      c.set(towers[i].color);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return { n, geometry: g };
  }, [towers, mobile]);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    if (started.current === null) started.current = time;
    const since = time - started.current;

    towers.forEach((t, i) => {
      const g = groups.current[i];
      if (!g) return;
      const k = reduced ? 1 : THREE.MathUtils.clamp((since - t.delay) / 1.4, 0, 1);
      g.scale.y = Math.max(0.001, 1 - Math.pow(1 - k, 4));
    });

    const attr = pulse.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < pulse.n; i++) {
      const t = towers[i];
      const grown = groups.current[i]?.scale.y ?? 1;
      const sx = i % 2 ? 1 : -1;
      const y = ((time * (0.6 + rnd(i, 9) * 1.2) + rnd(i, 10) * 20) % 1) * t.h * grown;
      attr.setXYZ(i, t.x + (sx * t.w) / 2, reduced ? t.h : y, t.z + t.d / 2);
    }
    attr.needsUpdate = true;

    const drift = reduced ? 0 : Math.sin(time * 0.12) * 2.2;
    const cam = state.camera;
    cam.position.x += (drift + pointer.x * 3 - cam.position.x) * 0.04;
    cam.position.y += ((mobile ? 5.4 : 4.6) - pointer.y * 1.1 - cam.position.y) * 0.04;
    cam.lookAt(0, mobile ? 5.6 : 6, -4);
  });

  return (
    <group>
      <gridHelper args={[140, 70, "#b23c1c", "#3a1c12"]} position={[0, 0, -6]} />
      {towers.map((t, i) => (
        <group
          key={i}
          position={[t.x, 0, t.z]}
          ref={(el) => {
            groups.current[i] = el;
          }}
        >
          <mesh geometry={parts[i].box} material={parts[i].fill} />
          <lineSegments geometry={parts[i].lines} material={parts[i].line} />
        </group>
      ))}
      <points ref={pulses} geometry={pulse.geometry}>
        <pointsMaterial vertexColors size={mobile ? 0.34 : 0.26} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </points>
    </group>
  );
}

export default function CityScene() {
  const wrap = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [active, setActive] = useState(false);
  // Client-only component (loaded with ssr: false), so window is available on first render.
  const [mobile] = useState(() => window.innerWidth < 900);
  const [reduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    // Mount the scene the first time the footer nears the screen, and pause it whenever it leaves.
    const io = new IntersectionObserver(
      ([entry]) => {
        setActive(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { rootMargin: "120px" },
    );
    if (wrap.current) io.observe(wrap.current);
    return () => {
      window.removeEventListener("pointermove", onMove);
      io.disconnect();
    };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden="true">
      {seen && (
        <Canvas
          flat
          dpr={[1, 1.5]}
          frameloop={active ? "always" : "never"}
          camera={{ position: [0, 4.6, mobile ? 36 : 27], fov: mobile ? 46 : 34, near: 0.1, far: 140 }}
          gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
          fallback={null}
        >
          <fog attach="fog" args={[GROUND, 24, 64]} />
          <City count={mobile ? 60 : 120} mobile={mobile} reduced={reduced} />
        </Canvas>
      )}
    </div>
  );
}
