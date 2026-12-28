/**
 * Isometric line figures, one per course discipline. They are drawn like drafting
 * linework: one line weight, faces filled with the sheet colour so nearer solids hide
 * the ones behind, and a single accent for the part that names the discipline.
 */

export type GlyphKind = "architecture" | "structure" | "electrical" | "mechanical" | "plumbing" | "mep";

/** Figure, short drawing code and (for services only) the colour that discipline is coded with. */
export function disciplineStyle(discipline: string): { kind: GlyphKind; code: string; swatch: string | null } {
  const d = discipline.toLowerCase();
  if (d.includes("arch")) return { kind: "architecture", code: "A", swatch: null };
  if (d.includes("struct") || d.includes("civil")) return { kind: "structure", code: "S", swatch: null };
  if (d.includes("elect")) return { kind: "electrical", code: "E", swatch: "var(--elec)" };
  if (d.includes("mech") || d.includes("hvac")) return { kind: "mechanical", code: "M", swatch: "var(--hvac)" };
  if (d.includes("plumb") || d.includes("fire")) return { kind: "plumbing", code: "P", swatch: "var(--plumb)" };
  return { kind: "mep", code: "C", swatch: null };
}

// Isometric projection: x runs down-right, y runs down-left, z runs up.
const C = 0.866;
const S = 0.5;
const P = (x: number, y: number, z: number) => `${(100 + (x - y) * C).toFixed(1)},${(118 + (x + y) * S - z).toFixed(1)}`;
const XY = (x: number, y: number, z: number) => P(x, y, z).split(",").map(Number) as [number, number];

/** The three visible faces of an isometric box, each a closed outline. */
function Box({ x, y, z, w, d, h }: { x: number; y: number; z: number; w: number; d: number; h: number }) {
  const top = `M${P(x, y, z + h)} L${P(x + w, y, z + h)} L${P(x + w, y + d, z + h)} L${P(x, y + d, z + h)} Z`;
  const left = `M${P(x, y + d, z + h)} L${P(x, y + d, z)} L${P(x + w, y + d, z)} L${P(x + w, y + d, z + h)} Z`;
  const right = `M${P(x + w, y + d, z + h)} L${P(x + w, y + d, z)} L${P(x + w, y, z)} L${P(x + w, y, z + h)} Z`;
  return (
    <>
      <path d={left} fill="var(--fig-side)" pathLength={1} className="draw" />
      <path d={right} fill="var(--fig-right)" pathLength={1} className="draw" />
      <path d={top} fill="var(--fig-top)" pathLength={1} className="draw" />
    </>
  );
}

type V = [number, number, number];

function Line({ a, b, dashed }: { a: V; b: V; dashed?: boolean }) {
  return <path d={`M${P(...a)} L${P(...b)}`} pathLength={1} className={dashed ? undefined : "draw"} strokeDasharray={dashed ? "0.06 0.06" : undefined} />;
}

/** A run of pipe or cable through the given points, drawn as a hollow double line. */
function Run({ points, width = 6, color }: { points: V[]; width?: number; color?: string }) {
  const d = points.map((p, i) => `${i ? "L" : "M"}${P(...p)}`).join(" ");
  return (
    <>
      <path d={d} strokeWidth={width} stroke={color} pathLength={1} className="draw" />
      <path d={d} strokeWidth={width - 2.4} stroke="var(--fig-top)" />
    </>
  );
}

export function Glyph({ kind, className = "" }: { kind: GlyphKind; className?: string }) {
  let body: React.ReactNode;

  if (kind === "architecture") {
    body = (
      <>
        <Box x={26} y={-6} z={0} w={30} d={30} h={34} />
        <Box x={-10} y={-22} z={0} w={34} d={30} h={78} />
        {[14, 28, 42, 56, 68].map((z) => (
          <Line key={z} a={[-10, 8, z]} b={[24, 8, z]} />
        ))}
        {[0, 12].map((x) => (
          <Line key={x} a={[x, 8, 0]} b={[x, 8, 78]} />
        ))}
        {[12, 24].map((z) => (
          <Line key={`w${z}`} a={[26, 24, z]} b={[56, 24, z]} />
        ))}
        <path d={`M${P(24, -22, 78)} L${P(24, -22, 92)}`} stroke="var(--accent)" pathLength={1} className="draw" />
        <path d={`M${P(24, -22, 92)} l11 4 l-11 4 Z`} fill="var(--accent)" stroke="none" />
      </>
    );
  } else if (kind === "structure") {
    const cols: [number, number][] = [
      [-24, -24],
      [24, -24],
      [-24, 24],
      [24, 24],
    ];
    body = (
      <>
        <Box x={-30} y={-30} z={0} w={66} d={66} h={5} />
        {cols.map(([x, y]) => (
          <Box key={`${x}${y}`} x={x} y={y} z={5} w={7} d={7} h={34} />
        ))}
        <Box x={-30} y={-30} z={39} w={66} d={66} h={5} />
        {cols.map(([x, y]) => (
          <Box key={`u${x}${y}`} x={x} y={y} z={44} w={7} d={7} h={30} />
        ))}
        <Box x={-30} y={-30} z={74} w={66} d={66} h={5} />
        <g stroke="var(--accent)">
          <Line a={[-20, 36, 79]} b={[26, 36, 79]} />
          <Line a={[-20, 36, 76]} b={[-20, 36, 82]} />
          <Line a={[26, 36, 76]} b={[26, 36, 82]} />
        </g>
      </>
    );
  } else if (kind === "electrical") {
    const [ax, ay] = XY(44, 0, 22);
    const [bx, by] = XY(14, 26, 12);
    body = (
      <>
        <Box x={-28} y={-8} z={6} w={26} d={14} h={62} />
        {[20, 34, 48].map((z) => (
          <Line key={z} a={[-28, 6, z]} b={[-2, 6, z]} />
        ))}
        <path d={`M${P(-2, 0, 52)} L${P(26, 0, 52)} L${P(26, 0, 22)} L${P(44, 0, 22)}`} pathLength={1} className="draw" stroke="var(--elec)" />
        <path d={`M${P(-2, 0, 36)} L${P(14, 0, 36)} L${P(14, 26, 36)} L${P(14, 26, 12)}`} pathLength={1} className="draw" stroke="var(--elec)" />
        <path d={`M${P(-2, 0, 20)} L${P(34, 0, 20)} L${P(34, -20, 20)}`} pathLength={1} className="draw" />
        <circle cx={ax} cy={ay} r="5" fill="var(--fig-top)" />
        <path d={`M${ax - 3.5} ${ay - 3.5} l7 7 M${ax + 3.5} ${ay - 3.5} l-7 7`} />
        <circle cx={bx} cy={by} r="5" fill="var(--fig-top)" />
        <path d={`M${bx - 3.5} ${by - 3.5} l7 7 M${bx + 3.5} ${by - 3.5} l-7 7`} />
      </>
    );
  } else if (kind === "mechanical") {
    const [cx, cy] = XY(34, 6, 30);
    body = (
      <>
        <Box x={24} y={-12} z={0} w={22} d={22} h={30} />
        <g stroke="var(--hvac)">
          <Box x={-40} y={-10} z={40} w={64} d={16} h={12} />
          <Box x={-30} y={6} z={40} w={14} d={22} h={12} />
          <Box x={8} y={6} z={40} w={14} d={34} h={12} />
        </g>
        <circle cx={cx - 9} cy={cy + 9} r="9" pathLength={1} className="draw" fill="var(--fig-top)" />
        <path d={`M${cx - 9} ${cy} v18 M${cx - 18} ${cy + 9} h18`} pathLength={1} className="draw" />
        {[-28, -8].map((x) => (
          <path key={x} d={`M${P(x, 6, 40)} l0 14 m-3 -5 l3 5 l3 -5`} stroke="var(--hvac)" />
        ))}
      </>
    );
  } else if (kind === "plumbing") {
    const run: V[] = [
      [-40, 0, 66],
      [0, 0, 66],
      [0, 0, 30],
      [0, 34, 30],
      [34, 34, 30],
      [34, 34, 6],
    ];
    body = (
      <>
        <Box x={22} y={22} z={-10} w={24} d={24} h={14} />
        <Run points={run} color="var(--plumb)" />
        {run.slice(1, 5).map((p) => {
          const [px, py] = XY(...p);
          return <circle key={p.join()} cx={px} cy={py} r="5.2" fill="var(--fig-top)" stroke="var(--plumb)" />;
        })}
        <Line a={[-40, 0, 76]} b={[-22, 0, 76]} />
        <path d={`M${P(-22, 0, 76)} l-6 -1 l2 5 Z`} fill="currentColor" stroke="none" />
      </>
    );
  } else {
    body = (
      <>
        {[0, 22, 44, 66].map((z) => (
          <Box key={z} x={-32} y={-32} z={z} w={64} d={64} h={6} />
        ))}
        <g stroke="var(--hvac)">
          <Line a={[-20, 32, 6]} b={[-20, 32, 66]} />
        </g>
        <g stroke="var(--plumb)">
          <Line a={[10, 32, 6]} b={[10, 32, 66]} />
        </g>
        <g stroke="var(--elec)">
          <Line a={[32, 0, 6]} b={[32, 0, 66]} />
        </g>
        <circle cx={XY(10, 32, 36)[0]} cy={XY(10, 32, 36)[1]} r="7" stroke="var(--accent)" />
      </>
    );
  }

  return (
    <svg
      viewBox="22 14 156 142"
      className={`glyph ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.15}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {body}
    </svg>
  );
}
