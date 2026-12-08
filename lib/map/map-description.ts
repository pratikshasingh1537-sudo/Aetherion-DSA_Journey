import type { GameObjectType } from "@/lib/game/types";

/**
 * AI-friendly, human-readable map description.
 *
 * This is the only shape an AI (or a human) should produce. It deliberately
 * contains catalog tile *keys* rather than gids, so invalid or invented tile
 * ids cannot leak into a renderable map. `lib/map/build-map.ts` validates this
 * structure and resolves keys to verified gids.
 */

export interface MapDescriptionLayer {
  name: string;
  /**
   * Row-major grid of catalog tile keys. Use `null` (or an empty string) for
   * an empty cell. Dimensions must match the map width/height exactly.
   */
  tiles: Array<Array<string | null>>;
  visible?: boolean;
  opacity?: number;
}

export interface MapDescriptionObject {
  /** Optional stable id. Generated from the type and index when omitted. */
  id?: string;
  name: string;
  type: GameObjectType;
  /** Tile-space top-left corner. */
  col: number;
  row: number;
  /** Size in tiles. Defaults to 1×1. */
  widthInTiles?: number;
  heightInTiles?: number;
  variant?: number;
  solid?: boolean;
  kingdomRef?: string;
  checkpointRef?: string;
  prompt?: string;
  role?: string;
}

export interface MapKingdomReference {
  id: string;
  kingdomId: string;
}

export interface MapDescription {
  id: string;
  name: string;
  description?: string;
  width: number;
  height: number;
  /** Defaults to 16 when omitted. */
  tileWidth?: number;
  /** Defaults to 16 when omitted. */
  tileHeight?: number;
  layers: MapDescriptionLayer[];
  objects?: MapDescriptionObject[];
  kingdomReferences?: MapKingdomReference[];
}
