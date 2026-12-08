import type { MapDescription, MapDescriptionObject } from "./map-description";

/**
 * Generated Ancient Academy map (complete layout).
 *
 * Uses only verified, fully opaque catalog tiles for terrain. The original
 * `public/assets/maps/ancient-academy.tmj` is never read or written here.
 *
 * Structures use the renderer's existing procedural building art. The supplied
 * `buildingsheet.png` was inspected and is a parts atlas (roofs, walls, frames)
 * with no complete prefab academy/house, so cropping a "building" out of it
 * would be guesswork.
 */

const WIDTH = 60;
const HEIGHT = 40;

function inside(
  col: number,
  row: number,
  x: number,
  y: number,
  width: number,
  height: number,
): boolean {
  return col >= x && col < x + width && row >= y && row < y + height;
}

/** Western garden pond: a soft oval. */
function isPond(col: number, row: number): boolean {
  if (row >= 20 && row <= 24 && col >= 4 && col <= 14) return true;
  if ((row === 19 || row === 25) && col >= 6 && col <= 12) return true;
  return false;
}

function isPondBank(col: number, row: number): boolean {
  if (isPond(col, row)) return false;
  return (
    isPond(col - 1, row) ||
    isPond(col + 1, row) ||
    isPond(col, row - 1) ||
    isPond(col, row + 1)
  );
}

/** Small central fountain in the courtyard. */
function isFountain(col: number, row: number): boolean {
  return inside(col, row, 21, 15, 3, 3);
}

function isWater(col: number, row: number): boolean {
  return isPond(col, row) || isFountain(col, row);
}

function isWaterEdge(col: number, row: number): boolean {
  if (!isWater(col, row)) return false;
  return (
    !isWater(col - 1, row) ||
    !isWater(col + 1, row) ||
    !isWater(col, row - 1) ||
    !isWater(col, row + 1)
  );
}

/** Paved surfaces: courtyard plaza, academy terrace, training yard, south plaza. */
function isStone(col: number, row: number): boolean {
  return (
    inside(col, row, 18, 13, 14, 7) || // central courtyard / plaza
    inside(col, row, 21, 1, 8, 5) || // keep foundation + academy terrace
    inside(col, row, 42, 19, 12, 8) || // eastern training yard
    inside(col, row, 22, 34, 6, 2) // southern entrance plaza
  );
}

function isPath(col: number, row: number): boolean {
  return (
    // Main north-south road: academy -> south gate.
    (col >= 24 && col <= 25 && row >= 13 && row <= 38) ||
    // Courtyard cross-road to the west and east wings.
    (row >= 14 && row <= 15 && col >= 10 && col <= 41) ||
    // Walkways flanking the academy, up to the keep terrace.
    (col >= 19 && col <= 20 && row >= 5 && row <= 13) ||
    (col >= 29 && col <= 30 && row >= 5 && row <= 13) ||
    // West garden spine.
    (col >= 16 && col <= 17 && row >= 14 && row <= 31) ||
    // Garden paths around the pond.
    (row >= 17 && row <= 18 && col >= 4 && col <= 17) ||
    (row === 27 && col >= 4 && col <= 17) ||
    // East training spine.
    (col >= 40 && col <= 41 && row >= 14 && row <= 31) ||
    // Training paths around the yard.
    (row >= 17 && row <= 18 && col >= 40 && col <= 54) ||
    (row === 27 && col >= 40 && col <= 54) ||
    // Connect the garden/training spines back to the main road.
    (row >= 21 && row <= 22 && col >= 17 && col <= 24) ||
    (row >= 21 && row <= 22 && col >= 25 && col <= 41)
  );
}

/** Deterministic 0..1 noise so the generated map is stable across builds. */
function noise(col: number, row: number): number {
  let hash = Math.imul(col + 101, 374761393) + Math.imul(row + 197, 668265263);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967295;
}

function groundTile(col: number, row: number): string {
  if (isWater(col, row)) {
    return isWaterEdge(col, row) ? "water-deep" : "water-deep-alt";
  }
  if (isStone(col, row)) {
    return noise(col, row) > 0.5 ? "stone-cobble" : "stone-cobble-alt";
  }

  const value = noise(col, row);
  if (value > 0.88) return "grass-dark";
  if (value > 0.68) return "grass-plain";
  return "grass-base";
}

/** Trees, flowers and rocks placed by the generator, never by hand. */
function buildDecorations(): MapDescriptionObject[] {
  const decorations: MapDescriptionObject[] = [];
  const occupied = new Set<string>();

  const intersectsCore = (col: number, row: number, width: number, height: number) =>
    CORE_OBJECTS.some((object) => {
      const margin = 1;
      const objectWidth = object.widthInTiles ?? 1;
      const objectHeight = object.heightInTiles ?? 1;
      return (
        col < object.col + objectWidth + margin &&
        col + width > object.col - margin &&
        row < object.row + objectHeight + margin &&
        row + height > object.row - margin
      );
    });

  const mark = (col: number, row: number, width: number, height: number) => {
    for (let y = row; y < row + height; y += 1) {
      for (let x = col; x < col + width; x += 1) occupied.add(`${x},${y}`);
    }
  };

  const isFree = (col: number, row: number, width: number, height: number) => {
    if (col < 1 || row < 1 || col + width >= WIDTH - 1 || row + height >= HEIGHT - 1) {
      return false;
    }
    if (intersectsCore(col, row, width, height)) return false;
    for (let y = row; y < row + height; y += 1) {
      for (let x = col; x < col + width; x += 1) {
        if (occupied.has(`${x},${y}`)) return false;
        if (isWater(x, y) || isPondBank(x, y) || isStone(x, y) || isPath(x, y)) {
          return false;
        }
      }
    }
    return true;
  };

  const treeCandidates: Array<[number, number]> = [];
  for (let col = 1; col <= 56; col += 4) {
    treeCandidates.push([col, 1], [col, 36]);
  }
  for (let row = 3; row <= 34; row += 4) {
    treeCandidates.push([1, row], [56, row]);
  }
  treeCandidates.push(
    [2, 17], [2, 26], [15, 19], [15, 25], [4, 27], [9, 17],
    [37, 17], [55, 18], [55, 24], [37, 29], [54, 33], [38, 33],
    [15, 3], [32, 3], [14, 11], [35, 11], [19, 32], [33, 32],
    [21, 29], [30, 29], [20, 36], [31, 36],
  );

  treeCandidates.forEach(([col, row], index) => {
    if (!isFree(col, row, 2, 2)) return;
    mark(col, row, 2, 2);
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

  const flowerCandidates: Array<[number, number]> = [
    [17, 19], [19, 17], [29, 17], [31, 19], [19, 15], [29, 15],
    [17, 14], [32, 14], [18, 18], [31, 18], [22, 14], [27, 18],
    [11, 18], [13, 20], [10, 24], [13, 26], [5, 17], [5, 27],
    [16, 20], [16, 25], [18, 21], [18, 24], [19, 27], [21, 27],
    [38, 20], [38, 24], [39, 27], [55, 21], [55, 26], [43, 27],
    [48, 27], [53, 27], [41, 16], [47, 16], [52, 16],
    [21, 36], [27, 36], [23, 32], [28, 32], [20, 33], [31, 33],
    [23, 13], [26, 13], [22, 12], [27, 12],
  ];

  flowerCandidates.forEach(([col, row], index) => {
    if (!isFree(col, row, 1, 1)) return;
    mark(col, row, 1, 1);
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

  const rockCandidates: Array<[number, number]> = [
    [3, 18], [3, 27], [15, 21], [15, 24], [5, 26], [12, 17],
    [37, 19], [37, 27], [55, 19], [55, 28], [43, 28], [52, 18],
    [17, 5], [32, 5], [19, 10], [30, 10], [20, 31], [33, 31],
    [23, 37], [28, 37], [18, 35], [33, 35],
  ];

  rockCandidates.forEach(([col, row], index) => {
    if (!isFree(col, row, 1, 1)) return;
    mark(col, row, 1, 1);
    decorations.push({
      id: `rock-${index + 1}`,
      name: "Mossy Rock",
      type: "decoration",
      col,
      row,
      widthInTiles: 1,
      heightInTiles: 1,
      variant: 2,
      solid: true,
    });
  });

  return decorations;
}

const CORE_OBJECTS: MapDescriptionObject[] = [
  // Northern academy complex: keep, terrace, main hall and two wings.
  {
    id: "elemental-keep",
    name: "Elemental Keep",
    type: "structure",
    col: 22,
    row: 1,
    widthInTiles: 6,
    heightInTiles: 4,
    variant: 2,
    solid: true,
  },
  {
    id: "ancient-academy",
    name: "Ancient Academy",
    type: "structure",
    col: 21,
    row: 6,
    widthInTiles: 8,
    heightInTiles: 7,
    variant: 1,
    solid: true,
  },
  {
    id: "west-wing",
    name: "West Wing",
    type: "structure",
    col: 16,
    row: 7,
    widthInTiles: 3,
    heightInTiles: 3,
    variant: 0,
    solid: true,
  },
  {
    id: "east-wing",
    name: "East Wing",
    type: "structure",
    col: 31,
    row: 7,
    widthInTiles: 3,
    heightInTiles: 3,
    variant: 0,
    solid: true,
  },

  // Garden and training side buildings.
  {
    id: "garden-house",
    name: "Garden House",
    type: "structure",
    col: 6,
    row: 28,
    widthInTiles: 3,
    heightInTiles: 3,
    variant: 0,
    solid: true,
  },
  {
    id: "training-house",
    name: "Training House",
    type: "structure",
    col: 50,
    row: 28,
    widthInTiles: 3,
    heightInTiles: 3,
    variant: 0,
    solid: true,
  },

  // Interactables.
  {
    id: "arrays-gate",
    name: "Arrays Gate",
    type: "kingdom-entrance",
    col: 24,
    row: 32,
    widthInTiles: 2,
    heightInTiles: 3,
    kingdomRef: "kingdom.arrays",
    checkpointRef: "cp-14",
    prompt: "Step through the Arrays Gate",
  },
  {
    id: "array-keeper",
    name: "Array Keeper",
    type: "npc",
    col: 26,
    row: 15,
    widthInTiles: 1,
    heightInTiles: 2,
    checkpointRef: "cp-14",
    prompt: "Speak with the Array Keeper",
  },
  {
    id: "groundskeeper",
    name: "Groundskeeper",
    type: "npc",
    col: 12,
    row: 27,
    widthInTiles: 1,
    heightInTiles: 2,
    prompt: "Ask the Groundskeeper about the pond garden",
  },
  {
    id: "training-master",
    name: "Training Master",
    type: "npc",
    col: 44,
    row: 22,
    widthInTiles: 1,
    heightInTiles: 2,
    prompt: "Train in the eastern grounds",
  },

  // Southern entrance spawns.
  {
    id: "player-spawn",
    name: "Adventurer Spawn",
    type: "player-spawn",
    col: 24,
    row: 37,
    widthInTiles: 1,
    heightInTiles: 2,
  },
  {
    id: "pet-spawn",
    name: "Companion Spawn",
    type: "pet-spawn",
    col: 25,
    row: 37,
    widthInTiles: 1,
    heightInTiles: 2,
  },
];

function buildGroundLayer(): Array<Array<string | null>> {
  return Array.from({ length: HEIGHT }, (_, row) =>
    Array.from({ length: WIDTH }, (_, col) => groundTile(col, row)),
  );
}

function buildPathsLayer(): Array<Array<string | null>> {
  return Array.from({ length: HEIGHT }, (_, row) =>
    Array.from({ length: WIDTH }, (_, col) => {
      // Paved surfaces stay clean; water gets a dirt bank only around the pond.
      if (isStone(col, row)) return null;
      if (isPondBank(col, row)) return "dirt-path-alt";
      if (!isPath(col, row)) return null;
      return (col + row) % 2 === 0 ? "dirt-path" : "dirt-path-alt";
    }),
  );
}

export const GENERATED_ANCIENT_ACADEMY: MapDescription = {
  id: "ancient-academy-generated",
  name: "Ancient Academy (Generated)",
  description:
    "Complete generated Ancient Academy: northern academy complex, central courtyard and fountain, western pond garden, eastern training grounds, southern gate and spawn. Terrain uses verified grass/water/stone tiles; structures use the renderer's procedural placeholder art because the supplied buildingsheet is a parts atlas with no complete building.",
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
