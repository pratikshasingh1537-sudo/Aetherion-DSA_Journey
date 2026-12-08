import {
  GAME_TILE_DEFINITIONS,
  type GameCollisionLayer,
  type GameMapFixture,
  type GameObject,
  type GameTileLayer,
  type GameTileType,
} from "./types";

/**
 * First orthogonal top-down prototype fixture.
 *
 * Hand-authored with temporary procedural-art metadata only. It contains no
 * player progress, rewards, prerequisites or new Kingdom definitions.
 */

const MAP_WIDTH = 48;
const MAP_HEIGHT = 32;
const TILE_SIZE = 16;
const FIRST_GID = 1;

const OBJECT_GID: Record<GameObject["type"], number> = {
  "kingdom-entrance": 20,
  npc: 21,
  structure: 22,
  decoration: 23,
  "player-spawn": 24,
  "pet-spawn": 25,
};

function gidFor(tile: GameTileType): number {
  return GAME_TILE_DEFINITIONS[tile].gid;
}

function buildTerrain(): { tileLayer: GameTileLayer; collision: GameCollisionLayer } {
  const tileData: number[][] = [];
  const collisionData: boolean[][] = [];

  for (let row = 0; row < MAP_HEIGHT; row += 1) {
    const tiles: number[] = [];
    const collisionRow: boolean[] = [];

    for (let col = 0; col < MAP_WIDTH; col += 1) {
      let tile: GameTileType = (col * 5 + row * 7) % 13 === 0 ? "grassAlt" : "grass";

      // River banks and water band.
      if (row === 11 || row === 15) tile = "soil";
      if (row >= 12 && row <= 14) tile = "water";

      // A two-tile bridge crossing the river.
      if (col >= 24 && col <= 25 && row >= 11 && row <= 15) tile = "bridge";

      // Main path: spawn -> bridge -> Kingdom gate.
      if (col === 24 && row >= 16 && row <= 27) tile = "path";
      if (col === 24 && row >= 8 && row <= 10) tile = "path";
      if (row === 8 && col >= 24 && col <= 35) tile = "path";
      if (col === 35 && row >= 8 && row <= 9) tile = "path";
      if (row === 7 && col >= 35 && col <= 44) tile = "path";

      // Settlement patches.
      if (row >= 20 && row <= 25 && col >= 4 && col <= 13) tile = "soil";
      if (row >= 3 && row <= 6 && col >= 37 && col <= 44) tile = "stone";

      tiles.push(gidFor(tile));
      collisionRow.push(tile === "water");
    }

    tileData.push(tiles);
    collisionData.push(collisionRow);
  }

  return {
    tileLayer: {
      id: "ground",
      name: "Ground",
      type: "tilelayer",
      visible: true,
      opacity: 1,
      width: MAP_WIDTH,
      height: MAP_HEIGHT,
      encoding: "gid",
      data: tileData,
    },
    collision: {
      id: "collision",
      name: "Collision",
      type: "tilelayer",
      visible: false,
      data: collisionData,
    },
  };
}

function object(
  id: string,
  name: string,
  type: GameObject["type"],
  col: number,
  row: number,
  width: number,
  height: number,
  variant: number,
  properties: GameObject["properties"] = {},
): GameObject {
  return {
    id,
    name,
    type,
    x: col * TILE_SIZE,
    y: row * TILE_SIZE,
    width: width * TILE_SIZE,
    height: height * TILE_SIZE,
    gid: OBJECT_GID[type],
    properties: { variant, ...properties },
  };
}

const TREE_CELLS: Array<[number, number]> = [
  [2, 2], [3, 5], [5, 3], [8, 4], [12, 2], [16, 4], [19, 2], [28, 3],
  [30, 5], [44, 9], [46, 12], [45, 18], [42, 25], [38, 28], [30, 29],
  [20, 28], [14, 29], [4, 28], [1, 20], [2, 15], [40, 18], [33, 14],
];

const FLOWER_CELLS: Array<[number, number]> = [
  [6, 10], [9, 12], [17, 18], [19, 24], [27, 20], [31, 18],
  [40, 15], [43, 22], [12, 27], [33, 27], [21, 6], [14, 12],
];

const ROCK_CELLS: Array<[number, number]> = [
  [7, 6], [18, 9], [29, 7], [42, 12], [11, 19], [34, 22], [5, 26], [26, 17],
];

const terrain = buildTerrain();

export const TOP_DOWN_PROTOTYPE_MAP: GameMapFixture = {
  metadata: {
    id: "top-down-verdant-crossing",
    name: "Verdant Crossing",
    description:
      "Technical prototype using temporary procedural pixel-art placeholders. Final world artwork will be supplied by the project owner.",
    orientation: "orthogonal",
    renderOrder: "right-down",
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    tileWidth: TILE_SIZE,
    tileHeight: TILE_SIZE,
    infinite: false,
  },
  tilesets: [
    {
      firstGid: FIRST_GID,
      name: "prototype-placeholder",
      tileWidth: TILE_SIZE,
      tileHeight: TILE_SIZE,
      tileCount: Object.keys(GAME_TILE_DEFINITIONS).length,
      columns: Object.keys(GAME_TILE_DEFINITIONS).length,
      tiles: GAME_TILE_DEFINITIONS,
    },
  ],
  tileLayers: [terrain.tileLayer],
  collision: terrain.collision,
  objectLayers: [
    {
      id: "objects",
      name: "Objects",
      type: "objectgroup",
      objects: [
        ...TREE_CELLS.map(([col, row], index) =>
          object(`tree-${index + 1}`, "Forest Tree", "decoration", col, row, 2, 2, 0, {
            solid: true,
          }),
        ),
        ...FLOWER_CELLS.map(([col, row], index) =>
          object(`flower-${index + 1}`, "Wildflowers", "decoration", col, row, 1, 1, 1),
        ),
        ...ROCK_CELLS.map(([col, row], index) =>
          object(`rock-${index + 1}`, "Mossy Rock", "decoration", col, row, 1, 1, 2, {
            solid: true,
          }),
        ),
        object("house-west", "Village House", "structure", 5, 18, 3, 3, 0, { solid: true }),
        object("academy-south", "Ancient Academy", "structure", 9, 24, 4, 3, 1, { solid: true }),
        object("house-east", "Gatehouse", "structure", 41, 10, 3, 3, 0, { solid: true }),
        object("castle-north", "Elemental Keep", "structure", 38, 3, 5, 4, 2, { solid: true }),
        object("entrance-arrays", "Arrays Gate", "kingdom-entrance", 35, 7, 2, 3, 0, {
          kingdomRef: "kingdom.arrays",
          checkpointRef: "cp-14",
          prompt: "Step through the Arrays Gate",
        }),
        object("npc-arrays-guide", "Array Keeper", "npc", 32, 9, 1, 2, 0, {
          checkpointRef: "cp-14",
          prompt: "Speak with the Array Keeper",
        }),
        object("player-spawn", "Adventurer Spawn", "player-spawn", 7, 27, 1, 2, 0),
        object("pet-spawn", "Companion Spawn", "pet-spawn", 8, 27, 1, 2, 0),
      ],
    },
  ],
  kingdomReferences: [{ id: "kingdom.arrays", kingdomId: "arrays" }],
};
