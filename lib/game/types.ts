/**
 * Tiled-compatible orthogonal map contract for Checkpoint 3.2.
 *
 * This replaces the superseded isometric contract in `lib/world/types.ts`.
 * It intentionally keeps Tiled concepts: numeric gids, orthogonal orientation,
 * right-down render order, tile layers, object layers and stable object ids.
 */

export const GAME_TILE_TYPES = [
  "grass",
  "grassAlt",
  "soil",
  "stone",
  "water",
  "path",
  "bridge",
] as const;

export type GameTileType = (typeof GAME_TILE_TYPES)[number];

export interface GameTileDefinition {
  gid: number;
  name: string;
  /** Temporary procedural-art color; final artwork will come from tilesets. */
  fill: number;
  detail: number;
  solid: boolean;
}

export const GAME_TILE_DEFINITIONS: Record<GameTileType, GameTileDefinition> = {
  grass: { gid: 1, name: "Grass", fill: 0x4f9a5f, detail: 0x2f6d43, solid: false },
  grassAlt: { gid: 2, name: "Grass Alt", fill: 0x5aa668, detail: 0x397a4b, solid: false },
  soil: { gid: 3, name: "Soil", fill: 0xa88457, detail: 0x765a39, solid: false },
  stone: { gid: 4, name: "Stone", fill: 0x8f9aa5, detail: 0x64707c, solid: false },
  water: { gid: 5, name: "Water", fill: 0x2e86ad, detail: 0x8ed6ef, solid: true },
  path: { gid: 6, name: "Path", fill: 0xc2a97b, detail: 0x8d754e, solid: false },
  bridge: { gid: 7, name: "Bridge", fill: 0x9a6a3f, detail: 0xd0a36b, solid: false },
};

export interface GameTilesetDefinition {
  firstGid: number;
  name: string;
  tileWidth: number;
  tileHeight: number;
  tileCount: number;
  columns: number;
  /**
   * Empty for the procedural placeholder prototype; populated for real
   * spritesheet-backed tilesets.
   */
  image?: string;
  /** Source image size in pixels, used by the Tiled exporter. */
  imageWidth?: number;
  imageHeight?: number;
  /** Transparent gap between the image edge and the first tile, in pixels. */
  margin?: number;
  /** Transparent gap between adjacent tiles, in pixels. */
  spacing?: number;
  /**
   * Optional named definitions for the procedural prototype tileset. Real
   * tilesets resolve gids against their spritesheet frames instead.
   */
  tiles?: Record<GameTileType, GameTileDefinition>;
}

export interface GameMapMetadata {
  id: string;
  name: string;
  description: string;
  orientation: "orthogonal";
  renderOrder: "right-down";
  width: number;
  height: number;
  tileWidth: number;
  tileHeight: number;
  infinite: false;
}

export interface GameTileLayer {
  id: string;
  name: string;
  type: "tilelayer";
  visible: boolean;
  opacity: number;
  width: number;
  height: number;
  encoding: "gid";
  /** Row-major gid grid, matching Tiled layer data traversal. */
  data: number[][];
}

export interface GameCollisionLayer {
  id: string;
  name: string;
  type: "tilelayer";
  visible: false;
  /** True means the tile blocks movement. */
  data: boolean[][];
}

export type GameObjectType =
  | "kingdom-entrance"
  | "npc"
  | "structure"
  | "decoration"
  | "player-spawn"
  | "pet-spawn";

export interface GameObjectProperties {
  kingdomRef?: string;
  checkpointRef?: string;
  prompt?: string;
  role?: string;
  variant?: number;
  solid?: boolean;
}

export interface GameObject {
  id: string;
  name: string;
  type: GameObjectType;
  /** Pixel coordinates, matching Tiled object placement. */
  x: number;
  y: number;
  width: number;
  height: number;
  gid?: number;
  properties: GameObjectProperties;
}

export interface GameObjectLayer {
  id: string;
  name: string;
  type: "objectgroup";
  objects: GameObject[];
}

export interface GameKingdomReference {
  /** Stable world-side id, for example `kingdom.arrays`. */
  id: string;
  /** Existing Kingdom id from application content/mock data. */
  kingdomId: string;
}

export interface GameMapFixture {
  metadata: GameMapMetadata;
  tilesets: GameTilesetDefinition[];
  tileLayers: GameTileLayer[];
  collision: GameCollisionLayer;
  objectLayers: GameObjectLayer[];
  kingdomReferences: GameKingdomReference[];
}
