/**
 * @deprecated SUPERSEDED by `lib/game/prototype-map.ts` in Checkpoint 3.2.
 * This isometric fixture is retained for reference only and is not rendered.
 */
import type {
  WorldDecoration,
  WorldInteractiveObject,
  WorldMapFixture,
  WorldTileType,
} from "./types";

const MAP_WIDTH = 16;
const MAP_HEIGHT = 12;

const TILE_CODES: Record<string, WorldTileType> = {
  g: "grass",
  a: "grassAlt",
  b: "bank",
  w: "water",
  p: "path",
  k: "bridge",
};

function tileRow(row: string): WorldTileType[] {
  const tiles = Array.from(row, (code) => {
    const tile = TILE_CODES[code];
    if (!tile) throw new Error(`Unknown prototype tile code: ${code}`);
    return tile;
  });

  if (tiles.length !== MAP_WIDTH) {
    throw new Error(`Prototype tile row must contain ${MAP_WIDTH} tiles.`);
  }

  return tiles;
}

/**
 * Hand-authored fixture for the first technical prototype only.
 * No player progress, rewards, prerequisites or new Kingdoms are stored here.
 */
export const PROTOTYPE_WORLD_MAP: WorldMapFixture = {
  metadata: {
    id: "prototype-isometric-world",
    name: "Prototype Isolated Isle",
    description:
      "Technical preview using temporary vector shapes. Final hand-painted artwork will be supplied separately.",
    orientation: "isometric",
    renderOrder: "right-down",
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    tileWidth: 64,
    tileHeight: 32,
    infinite: false,
  },
  tileset: {
    grass: { gid: 1, fill: 0x4b8b5f, outline: 0x2f5d42 },
    grassAlt: { gid: 2, fill: 0x568f66, outline: 0x2f5d42 },
    bank: { gid: 3, fill: 0xa89a6b, outline: 0x6f6a4c },
    water: { gid: 4, fill: 0x2f7fa3, outline: 0x1d5573 },
    path: { gid: 5, fill: 0xa98f63, outline: 0x6e5a3c },
    bridge: { gid: 6, fill: 0x8a5f3b, outline: 0x4f3322 },
  },
  terrain: {
    layers: [
      {
        id: "ground",
        name: "Ground",
        type: "tilelayer",
        visible: true,
        opacity: 1,
        data: [
          tileRow("ggggggggpggggggg"),
          tileRow("gagagggapggagaga"),
          tileRow("gggggppppggggggg"),
          tileRow("gagagggapggagaga"),
          tileRow("bbbbbbbbkbbbbbbb"),
          tileRow("wwwwwwwwkwwwwwww"),
          tileRow("wwwwwwwwkwwwwwww"),
          tileRow("bbbbbbbbkbbbbbbb"),
          tileRow("ggggggggpggggggg"),
          tileRow("gagagpppppggagag"),
          tileRow("gggggggggggggggg"),
          tileRow("agagagagagagagag"),
        ],
      },
    ],
  },
  decorations: [
    { id: "tree-north-1", name: "North tree", kind: "tree", col: 2, row: 1, variant: 0 },
    { id: "tree-north-2", name: "North tree", kind: "tree", col: 6, row: 2, variant: 1 },
    { id: "tree-north-3", name: "North tree", kind: "tree", col: 10, row: 2, variant: 2 },
    { id: "tree-east-1", name: "East tree", kind: "tree", col: 12, row: 2, variant: 1 },
    { id: "tree-east-2", name: "East tree", kind: "tree", col: 14, row: 3, variant: 0 },
    { id: "tree-west-1", name: "West tree", kind: "tree", col: 1, row: 8, variant: 2 },
    { id: "tree-south-1", name: "South tree", kind: "tree", col: 3, row: 10, variant: 0 },
    { id: "tree-south-2", name: "South tree", kind: "tree", col: 6, row: 11, variant: 1 },
    { id: "tree-south-3", name: "South tree", kind: "tree", col: 12, row: 10, variant: 2 },
    { id: "tree-east-3", name: "East tree", kind: "tree", col: 14, row: 9, variant: 0 },
    { id: "rock-north", name: "Mossy rock", kind: "rock", col: 5, row: 2, variant: 0 },
    { id: "rock-east", name: "Mossy rock", kind: "rock", col: 13, row: 8, variant: 1 },
    { id: "rock-south", name: "Mossy rock", kind: "rock", col: 2, row: 11, variant: 0 },
    { id: "watchtower-east", name: "Watchtower", kind: "watchtower", col: 12, row: 8 },
  ] satisfies WorldDecoration[],
  interactives: [
    {
      id: "entrance-arrays",
      name: "Arrays Gate",
      kind: "kingdom-entrance",
      col: 8,
      row: 9,
      kingdomRef: "kingdom.arrays",
      prompt: "Select the glowing entrance",
    },
  ] satisfies WorldInteractiveObject[],
  kingdomReferences: [
    { id: "kingdom.arrays", kingdomId: "arrays" },
  ],
};
