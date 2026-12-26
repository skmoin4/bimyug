/** Accent colour and isometric line illustration for each course discipline. */

export type GlyphKind = "architecture" | "structure" | "electrical" | "mechanical" | "plumbing" | "mep";

export function disciplineStyle(discipline: string): { kind: GlyphKind; accent: string } {
  const d = discipline.toLowerCase();
  if (d.includes("arch")) return { kind: "architecture", accent: "#ff7a59" };
  if (d.includes("struct") || d.includes("civil")) return { kind: "structure", accent: "#b89bff" };
  if (d.includes("elect")) return { kind: "electrical", accent: "#ffc247" };
  if (d.includes("mech") || d.includes("hvac")) return { kind: "mechanical", accent: "#38d6ff" };
  if (d.includes("plumb") || d.includes("fire")) return { kind: "plumbing", accent: "#4ade80" };
  return { kind: "mep", accent: "#ff5c93" };
}

// Isometric projection helpers: x runs down-right, y runs down-left, z runs up.
const C = 0.866;
const S = 0.5;
const P = (x: number, y: number, z: number) => `${(100 + (x - y) * C).toFixed(1)},${(118 + (x + y) * S - z).toFixed(1)}`;

/** Outline of an isometric box with its three visible faces. */
function box(x: number, y: number, z: number, w: number, d: number, h: number) {
  const top = `M${P(x, y, z + h)} L${P(x + w, y, z + h)} L${P(x + w, y + d, z + h)} L${P(x, y + d, z + h)} Z`;
  const left = `M${P(x, y + d, z + h)} L${P(x, y + d, z)} L${P(x + w, y + d, z)} L${P(x + w, y + d, z + h)}`;
  const right = `M${P(x + w, y + d, z)} L${P(x + w, y, z)} L${P(x + w, y, z + h)}`;
  return { top, left, right, all: `${top} ${left} ${right}` };
}

function Box({ b, fill = 0.1, accent }: { b: ReturnType<typeof box>; fill?: number; accent: string }) {
  return (
    <>
      <path d={b.top} fill={accent} fillOpacity={fill * 1.6} stroke="none" />
      <path d={`${b.left} Z`} fill={accent} fillOpacity={fill} stroke="none" />
      <path d={b.all} pathLength={1} className="draw" />
    </>
  );
}

export function Glyph({ kind, accent, className = "" }: { kind: GlyphKind; accent: string; className?: string }) {
  const line = (a: [number, number, number], b: [number, number, number], key?: string | number) => (
    <path key={key} d={`M${P(...a)} L${P(...b)}`} pathLength={1} className="draw" />
  );

  let body: React.ReactNode;

  if (kind === "architecture") {
    const tower = box(-10, -22, 0, 34, 30, 78);
    const wing = box(26, -6, 0, 30, 30, 34);
    body = (
      <>
        <Box b={wing} accent={accent} />
        <Box b={tower} accent={accent} fill={0.14} />
        {[14, 28, 42, 56, 68].map((z) => line([-10, 8, z], [24, 8, z], z))}
        {[0, 12].map((x) => line([x, 8, 0], [x, 8, 78], `v${x}`))}
        {[12, 24].map((z) => line([26, 24, z], [56, 24, z], `w${z}`))}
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
        <Box b={box(-30, -30, 0, 66, 66, 5)} accent={accent} fill={0.08} />
        {cols.map(([x, y]) => (
          <Box key={`${x}${y}`} b={box(x, y, 5, 7, 7, 34)} accent={accent} fill={0.2} />
        ))}
        <Box b={box(-30, -30, 39, 66, 66, 5)} accent={accent} fill={0.1} />
        {cols.map(([x, y]) => (
          <Box key={`u${x}${y}`} b={box(x, y, 44, 7, 7, 30)} accent={accent} fill={0.2} />
        ))}
        <Box b={box(-30, -30, 74, 66, 66, 5)} accent={accent} fill={0.16} />
      </>
    );
  } else if (kind === "electrical") {
    body = (
      <>
        <Box b={box(-28, -8, 6, 26, 14, 62)} accent={accent} fill={0.14} />
        {[20, 34, 48].map((z) => line([-28, 6, z], [-2, 6, z], z))}
        <path d={`M${P(-2, 0, 52)} L${P(26, 0, 52)} L${P(26, 0, 22)} L${P(44, 0, 22)}`} pathLength={1} className="draw" />
        <path d={`M${P(-2, 0, 36)} L${P(14, 0, 36)} L${P(14, 26, 36)} L${P(14, 26, 12)}`} pathLength={1} className="draw" />
        <path d={`M${P(-2, 0, 20)} L${P(34, 0, 20)} L${P(34, -20, 20)}`} pathLength={1} className="draw" strokeOpacity={0.5} />
        <circle cx={P(44, 0, 22).split(",")[0]} cy={P(44, 0, 22).split(",")[1]} r="5" fill={accent} stroke="none" />
        <circle cx={P(14, 26, 12).split(",")[0]} cy={P(14, 26, 12).split(",")[1]} r="5" fill={accent} stroke="none" />
        <path d="M104 22 L92 46 L102 46 L96 66 L114 38 L103 38 Z" fill={accent} fillOpacity={0.9} stroke="none" />
      </>
    );
  } else if (kind === "mechanical") {
    const [cx, cy] = P(34, 6, 30).split(",").map(Number);
    body = (
      <>
        <Box b={box(-40, -10, 40, 64, 16, 12)} accent={accent} fill={0.14} />
        <Box b={box(8, 6, 40, 14, 34, 12)} accent={accent} fill={0.1} />
        <Box b={box(-30, 6, 40, 14, 22, 12)} accent={accent} fill={0.1} />
        <Box b={box(24, -12, 0, 22, 22, 30)} accent={accent} fill={0.16} />
        <circle cx={cx - 9} cy={cy + 9} r="9" pathLength={1} className="draw" />
        <path d={`M${cx - 9} ${cy} v18 M${cx - 18} ${cy + 9} h18`} pathLength={1} className="draw" />
        {[-28, -8, 12].map((x) => (
          <path key={x} d={`M${P(x, -2, 40)} l0 12`} pathLength={1} className="draw" strokeDasharray="0.2 0.2" strokeOpacity={0.6} />
        ))}
      </>
    );
  } else if (kind === "plumbing") {
    body = (
      <>
        <path
          d={`M${P(-40, 0, 66)} L${P(0, 0, 66)} L${P(0, 0, 30)} L${P(0, 34, 30)} L${P(34, 34, 30)} L${P(34, 34, 4)}`}
          pathLength={1}
          className="draw"
          strokeWidth={7}
          strokeOpacity={0.28}
        />
        <path
          d={`M${P(-40, 0, 66)} L${P(0, 0, 66)} L${P(0, 0, 30)} L${P(0, 34, 30)} L${P(34, 34, 30)} L${P(34, 34, 4)}`}
          pathLength={1}
          className="draw"
        />
        {[
          [0, 0, 66],
          [0, 0, 30],
          [0, 34, 30],
          [34, 34, 30],
        ].map(([x, y, z]) => {
          const [px, py] = P(x, y, z).split(",");
          return <circle key={`${x}${y}${z}`} cx={px} cy={py} r="5.5" fill={accent} stroke="none" />;
        })}
        <Box b={box(22, 22, -10, 24, 24, 14)} accent={accent} fill={0.14} />
        <path d="M150 34 q-9 13 0 19 q9 -6 0 -19 Z" fill={accent} fillOpacity={0.9} stroke="none" />
      </>
    );
  } else {
    const layers = [
      { z: 0, a: 0.08 },
      { z: 22, a: 0.14 },
      { z: 44, a: 0.2 },
      { z: 66, a: 0.26 },
    ];
    body = (
      <>
        {layers.map(({ z, a }) => (
          <Box key={z} b={box(-32, -32, z, 64, 64, 6)} accent={accent} fill={a} />
        ))}
        {line([-20, 32, 6], [-20, 32, 66], "r1")}
        {line([10, 32, 6], [10, 32, 66], "r2")}
        {line([32, 0, 6], [32, 0, 66], "r3")}
      </>
    );
  }

  return (
    <svg
      viewBox="22 18 156 138"
      className={`glyph ${className}`}
      fill="none"
      stroke={accent}
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ filter: `drop-shadow(0 0 14px ${accent}66)` }}
      aria-hidden="true"
    >
      {body}
    </svg>
  );
}
