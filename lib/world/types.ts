/**
 * @deprecated SUPERSEDED by `lib/game/types.ts` in Checkpoint 3.2.
 * This isometric diamond-grid contract is retained for reference only. The
 * active game uses a top-down orthogonal Tiled-compatible contract.
 *
 * Typed subset of Tiled-style isometric map data.
 *
 * The prototype renders these structures with temporary vector shapes. The
 * shape deliberately keeps Tiled-compatible concepts (`orientation`,
 * `renderOrder`, `gid`, tile layers and object layers) so a future Map Studio
 * can import Tiled JSON without changing the renderer's data contract.
 */

export const WORLD_TILE_TYPES = [
  "grass",
  "grassAlt",
  "bank",
  "water",
  "path",
  "bridge",
] as const;

export type WorldTileType = (typeof WORLD_TILE_TYPES)[number];

export interface WorldTileDefinition {
  /** Stable tileset id, equivalent to Tiled's local tile id / gid source. */
  gid: number;
  fill: number;
  outline: number;
}

export interface WorldMapMetadata {
  id: string;
  name: string;
  description: string;
  orientation: "isometric";
  renderOrder: "right-down";
  width: number;
  height: number;
  tileWidth: number;
  tileHeight: number;
  infinite: false;
}

export interface WorldTerrainLayer {
  id: string;
  name: string;
  type: "tilelayer";
  visible: boolean;
  opacity: number;
  /** Row-major grid, matching Tiled's layer data traversal order. */
  data: WorldTileType[][];
}

export type WorldDecorationKind = "tree" | "rock" | "watchtower";

export interface WorldObjectPlacement {
  id: string;
  name: string;
  kind: string;
  /** Isometric grid coordinates, later converted to screen space. */
  col: number;
  row: number;
  variant?: number;
}

export interface WorldDecoration extends WorldObjectPlacement {
  kind: WorldDecorationKind;
}

export interface WorldInteractiveObject extends WorldObjectPlacement {
  kind: "kingdom-entrance";
  /** Stable reference to an entry in `kingdomReferences`. */
  kingdomRef: string;
  prompt: string;
}

export interface WorldKingdomReference {
  /** Stable world-side id, for example `kingdom.arrays`. */
  id: string;
  /** Existing Kingdom id from the application's content/mock data. */
  kingdomId: string;
}

export interface WorldMapFixture {
  metadata: WorldMapMetadata;
  tileset: Record<WorldTileType, WorldTileDefinition>;
  terrain: {
    layers: WorldTerrainLayer[];
  };
  decorations: WorldDecoration[];
  interactives: WorldInteractiveObject[];
  kingdomReferences: WorldKingdomReference[];
}
