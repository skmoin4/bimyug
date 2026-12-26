/**
 * Values shared between the DOM (scroll, pointer) and the 3D scene.
 * A plain mutable object: it changes every frame and must not trigger React renders.
 */
export const stage = {
  /** Story timeline: 0 hero, 1 architecture, 2 structure, 3 MEP, 4 coordination. */
  t: 0,
  px: 0,
  py: 0,
  reduced: false,
  /** DOM label that follows the clash marker; positioned by the scene each frame. */
  label: null as HTMLDivElement | null,
};

export const chapters = [
  { key: "hero", label: "Overview" },
  { key: "architecture", label: "Architecture" },
  { key: "structure", label: "Structure" },
  { key: "mep", label: "MEP" },
  { key: "coordination", label: "Coordination" },
] as const;
