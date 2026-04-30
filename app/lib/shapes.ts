export const shapeNames = [
  "cube",
  "tetrahedron",
  "octahedron",
  "icosahedron",
  "dodecahedron",
  "torus",
  "torusKnot",
  "sphere",
  "cone",
  "cylinder"
] as const;

export type ShapeName = (typeof shapeNames)[number];

export function hashId(id: string) {
  return [...id].reduce((acc, char) => acc * 31 + char.charCodeAt(0), 7);
}

export function getShape(id: string): ShapeName {
  return shapeNames[hashId(id) % shapeNames.length];
}

export function getMotionSeed(id: string) {
  const hash = hashId(id);

  return {
    phase: (hash % 628) / 100,
    axis: [
      ((hash % 9) + 1) / 10,
      (((hash >> 2) % 9) + 1) / 10,
      (((hash >> 4) % 9) + 1) / 10
    ] as [number, number, number],
    speed: 0.018 + (hash % 12) * 0.002,
    floatX: 0.18 + (hash % 5) * 0.035,
    floatY: 0.16 + ((hash >> 3) % 5) * 0.035
  };
}
