import type {
  MapDescription,
  MapDescriptionObject,
} from "./map-description";

/**
 * Hand-authored demonstration map for the validation/render/export path.
 *
 * It is intentionally small and deterministic: a grass field, a pond, dirt
 * paths, two stone plazas and a handful of objects. It is *not* the user's
 * Ancient Academy map and never writes to it.
 */

const WIDTH = 40;
const HEIGHT = 30;

function isPond(col: number, row: number): boolean {
  if (row === 3) return col >= 27 && col <= 31;
  if (row === 4) return col >= 25 && col <= 33;
  if (row === 5 || row === 6 || row === 7) return col >= 24 && col <= 34;
  if (row === 8) return col >= 25 && col <= 33;
  if (row === 9) return col >= 27 && col <= 31;
  return false;
}

function isPondEdge(col: number, row: number): boolean {
  return (
    isPond(col, row) &&
    (!isPond(col - 1, row) ||
      !isPond(col + 1, row) ||
      !isPond(col, row - 1) ||
      !isPond(col, row + 1))
  );
}

function isPath(col: number, row: number): boolean {
  const vertical = col >= 12 && col <= 13;
  const horizontal = row >= 15 && row <= 16;
  return vertical || horizontal;
}

function isPlaza(col: number, row: number): boolean {
  const academyPlaza = col >= 4 && col <= 10 && row >= 6 && row <= 12;
  const castlePlaza = col >= 28 && col <= 36 && row >= 21 && row <= 26;
  return academyPlaza || castlePlaza;
}

function groundTile(col: number, row: number): string {
  if (isPond(col, row)) return isPondEdge(col, row) ? "water-deep-alt" : "water-deep";
  if (isPlaza(col, row)) return "stone-cobble";

  const pattern = (col * 7 + row * 13) % 17;
  if (pattern === 0) return "grass-dark";
  if (pattern === 1 || pattern === 2 || pattern === 3) return "grass-plain";
  return "grass-base";
}

const CORE_OBJECTS: MapDescriptionObject[] = [
  {
    id: "academy",
    name: "Ancient Academy",
    type: "structure",
    col: 5,
    row: 7,
    widthInTiles: 4,
    heightInTiles: 3,
    variant: 1,
    solid: true,
  },
  {
    id: "elemental-keep",
    name: "Elemental Keep",
    type: "structure",
    col: 30,
    row: 21,
    widthInTiles: 5,
    heightInTiles: 4,
    variant: 2,
    solid: true,
  },
  {
    id: "west-house",
    name: "West House",
    type: "structure",
    col: 5,
    row: 23,
    widthInTiles: 3,
    heightInTiles: 3,
    variant: 0,
    solid: true,
  },
  {
    id: "north-house",
    name: "North House",
    type: "structure",
    col: 16,
    row: 4,
    widthInTiles: 3,
    heightInTiles: 3,
    variant: 0,
    solid: true,
  },
  {
    id: "arrays-gate",
    name: "Arrays Gate",
    type: "kingdom-entrance",
    col: 19,
    row: 27,
    widthInTiles: 2,
    heightInTiles: 3,
    variant: 0,
    kingdomRef: "kingdom.arrays",
    checkpointRef: "cp-14",
    prompt: "Step through the Arrays Gate",
  },
  {
    id: "array-keeper",
    name: "Array Keeper",
    type: "npc",
    col: 13,
    row: 12,
    widthInTiles: 1,
    heightInTiles: 2,
    variant: 0,
    checkpointRef: "cp-14",
    prompt: "Speak with the Array Keeper",
  },
  {
    id: "archivist",
    name: "Archivist",
    type: "npc",
    col: 18,
    row: 20,
    widthInTiles: 1,
    heightInTiles: 2,
    variant: 0,
    prompt: "Ask the Archivist about the Academy",
  },
  {
    id: "player-spawn",
    name: "Adventurer Spawn",
    type: "player-spawn",
    col: 12,
    row: 24,
    widthInTiles: 1,
    heightInTiles: 2,
  },
  {
    id: "pet-spawn",
    name: "Companion Spawn",
    type: "pet-spawn",
    col: 13,
    row: 24,
    widthInTiles: 1,
    heightInTiles: 2,
  },
];

function intersectsCore(col: number, row: number, width: number, height: number): boolean {
  return CORE_OBJECTS.some((object) => {
    const objectWidth = object.widthInTiles ?? 1;
    const objectHeight = object.heightInTiles ?? 1;
    return (
      col < object.col + objectWidth &&
      col + width > object.col &&
      row < object.row + objectHeight &&
      row + height > object.row
    );
  });
}

const TREE_CANDIDATES: Array<[number, number]> = [
  [1, 2], [3, 1], [7, 2], [18, 2], [22, 3], [36, 2], [38, 5],
  [38, 10], [37, 14], [2, 13], [1, 17], [8, 19], [10, 20],
  [16, 18], [20, 22], [24, 25], [26, 27], [34, 28], [38, 19],
  [37, 26], [3, 27], [7, 28], [11, 28], [19, 26], [23, 10],
  [16, 10], [9, 4], [21, 8], [34, 17], [28, 17], [31, 12],
];

const FLOWER_CANDIDATES: Array<[number, number]> = [
  [11, 11], [15, 13], [17, 14], [21, 14], [26, 13], [27, 14],
  [10, 17], [15, 20], [22, 19], [25, 20], [33, 19], [35, 17],
  [2, 22], [9, 25], [17, 24], [21, 28], [33, 27], [36, 10],
];

function buildDecorations(): MapDescriptionObject[] {
  const decorations: MapDescriptionObject[] = [];
  const occupied = new Set<string>();

  TREE_CANDIDATES.forEach(([col, row], index) => {
    if (col < 1 || row < 1 || col + 1 >= WIDTH - 1 || row + 1 >= HEIGHT - 1) return;
    if (isPond(col, row) || isPath(col, row) || isPlaza(col, row)) return;
    if (intersectsCore(col, row, 2, 2)) return;

    const cells = [`${col},${row}`, `${col + 1},${row}`, `${col},${row + 1}`, `${col + 1},${row + 1}`];
    if (cells.some((cell) => occupied.has(cell))) return;
    cells.forEach((cell) => occupied.add(cell));

    decorations.push({
      id: `tree-${index + 1}`,
      name: "Forest Tree",
      type: "decoration",
      col,
      row,
      widthInTiles: 2,
      heightInTiles: 2,
      variant: 0,
      solid: true,
    });
  });

  FLOWER_CANDIDATES.forEach(([col, row], index) => {
    if (col < 0 || row < 0 || col >= WIDTH || row >= HEIGHT) return;
    if (isPond(col, row) || isPath(col, row) || isPlaza(col, row)) return;
    if (intersectsCore(col, row, 1, 1) || occupied.has(`${col},${row}`)) return;

    decorations.push({
      id: `flower-${index + 1}`,
      name: "Wildflowers",
      type: "decoration",
      col,
      row,
      widthInTiles: 1,
      heightInTiles: 1,
      variant: 1,
    });
  });

  return decorations;
}

function buildGroundLayer(): Array<Array<string | null>> {
  return Array.from({ length: HEIGHT }, (_, row) =>
    Array.from({ length: WIDTH }, (_, col) => groundTile(col, row)),
  );
}

function buildPathsLayer(): Array<Array<string | null>> {
  return Array.from({ length: HEIGHT }, (_, row) =>
    Array.from({ length: WIDTH }, (_, col) =>
      isPath(col, row) ? ((col + row) % 2 === 0 ? "dirt-path" : "dirt-path-alt") : null,
    ),
  );
}

export const ANCIENT_ACADEMY_PREVIEW_DESCRIPTION: MapDescription = {
  id: "ancient-academy-preview",
  name: "Ancient Academy Preview",
  description:
    "Generated, validated demonstration map rendered with the real Ancient Academy grass and water tilesets.",
  width: WIDTH,
  height: HEIGHT,
  tileWidth: 16,
  tileHeight: 16,
  layers: [
    { name: "Ground", tiles: buildGroundLayer() },
    { name: "Paths", tiles: buildPathsLayer() },
  ],
  objects: [...CORE_OBJECTS, ...buildDecorations()],
  kingdomReferences: [{ id: "kingdom.arrays", kingdomId: "arrays" }],
};
