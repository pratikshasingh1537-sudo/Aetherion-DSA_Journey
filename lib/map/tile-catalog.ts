/**
 * Verified Ancient Academy tile catalog.
 *
 * Every entry below was checked against the actual PNG pixel data. The
 * `sourceGid` values are the 1-based ids Tiled would assign to the source
 * spritesheet when it is the first tileset (firstgid = 1). They are derived
 * from the verified column/row and the sheet's declared column count:
 *
 *   sourceGid = row * columns + column + 1
 *
 * No tile ids are invented here. If a new tile is needed, inspect the sheet
 * first and add the verified column/row.
 */

export interface MapTilesetSource {
  id: string;
  name: string;
  /** Public URL used by the Phaser renderer. */
  image: string;
  /** Path Tiled should store in an exported map when saved in assets/maps. */
  tiledImage: string;
  tileWidth: number;
  tileHeight: number;
  imageWidth: number;
  imageHeight: number;
  columns: number;
  rows: number;
  tileCount: number;
  margin: number;
  spacing: number;
  /** Descriptor file shipped with the artwork, when one exists. */
  descriptor?: string;
}

export type CatalogTileRole = "ground" | "path" | "water" | "stone" | "prop";

export interface CatalogTile {
  key: string;
  label: string;
  tilesetId: string;
  /** 0-based frame index inside the source spritesheet. */
  localId: number;
  /** 1-based gid against the source sheet with firstgid = 1. */
  sourceGid: number;
  column: number;
  row: number;
  role: CatalogTileRole;
  solid: boolean;
  /** Whether the tile is intended for tile layers or object placement. */
  usage: "layer" | "object";
}

/**
 * All five supplied Ancient Academy sheets. The grass sheet supplies the
 * ground/path tiles, water supplies open water, and cliff supplies the flat
 * grey stone used for plazas. `items` and `buildings` are registered so the
 * renderer/export path can load them, but they are not used as layer tiles:
 * both are atlas sheets containing multi-tile objects rather than standalone
 * 16×16 terrain cells.
 */
export const MAP_TILESETS: Record<string, MapTilesetSource> = {
  grass: {
    id: "grass",
    name: "grass",
    image: "/assets/tilesets/ancient-academy/grasssheet.png",
    tiledImage: "../tilesets/ancient-academy/grasssheet.png",
    tileWidth: 16,
    tileHeight: 16,
    imageWidth: 1232,
    imageHeight: 512,
    columns: 77,
    rows: 32,
    tileCount: 2464,
    margin: 0,
    spacing: 0,
    descriptor: "/assets/tilesets/ancient-academy/grass.tsx",
  },
  water: {
    id: "water",
    name: "water",
    image: "/assets/tilesets/ancient-academy/watersheet.png",
    tiledImage: "../tilesets/ancient-academy/watersheet.png",
    tileWidth: 16,
    tileHeight: 16,
    imageWidth: 928,
    imageHeight: 416,
    columns: 58,
    rows: 26,
    tileCount: 1508,
    margin: 0,
    spacing: 0,
  },
  cliff: {
    id: "cliff",
    name: "cliff",
    image: "/assets/tilesets/ancient-academy/cliffsheet.png",
    tiledImage: "../tilesets/ancient-academy/cliffsheet.png",
    tileWidth: 16,
    tileHeight: 16,
    imageWidth: 1152,
    imageHeight: 1392,
    columns: 72,
    rows: 87,
    tileCount: 6264,
    margin: 0,
    spacing: 0,
  },
  items: {
    id: "items",
    name: "items",
    image: "/assets/tilesets/ancient-academy/itemsheet.png",
    tiledImage: "../tilesets/ancient-academy/itemsheet.png",
    tileWidth: 16,
    tileHeight: 16,
    imageWidth: 544,
    imageHeight: 656,
    columns: 34,
    rows: 41,
    tileCount: 1394,
    margin: 0,
    spacing: 0,
  },
  buildings: {
    id: "buildings",
    name: "Buildings",
    image: "/assets/tilesets/ancient-academy/buildingsheet.png",
    tiledImage: "../tilesets/ancient-academy/buildingsheet.png",
    tileWidth: 16,
    tileHeight: 16,
    imageWidth: 1600,
    imageHeight: 1008,
    columns: 100,
    rows: 63,
    tileCount: 6300,
    margin: 0,
    spacing: 0,
    descriptor: "/assets/maps/Buildings.tsx",
  },
};

function tile(
  key: string,
  label: string,
  tilesetId: string,
  column: number,
  row: number,
  role: CatalogTileRole,
  solid: boolean,
): CatalogTile {
  const tileset = MAP_TILESETS[tilesetId];
  if (!tileset) throw new Error(`Unknown tileset id: ${tilesetId}`);

  return {
    key,
    label,
    tilesetId,
    localId: row * tileset.columns + column,
    sourceGid: row * tileset.columns + column + 1,
    column,
    row,
    role,
    solid,
    usage: "layer",
  };
}

/**
 * Curated, verified tiles.
 *
 * Every entry is fully opaque (no background bleed) and was checked against
 * the source PNG:
 * - grass tiles are from the flat 6×2 grass patches at rows 5-6;
 * - dirt path tiles are from the solid 4×2 dirt patches at rows 7-8;
 * - the stone tiles are two fully opaque neutral-grey cliff-sheet cells
 *   (rgb 79,95,88 and 78,93,86) that tile together as paving;
 * - water tiles are opaque open-water cells.
 */
export const MAP_TILE_CATALOG: Record<string, CatalogTile> = {
  "grass-base": tile("grass-base", "Grass", "grass", 10, 5, "ground", false),
  "grass-plain": tile("grass-plain", "Grass (plain)", "grass", 9, 5, "ground", false),
  "grass-dark": tile("grass-dark", "Grass (dark)", "grass", 64, 5, "ground", false),
  "dirt-path": tile("dirt-path", "Dirt path", "grass", 46, 7, "path", false),
  "dirt-path-alt": tile("dirt-path-alt", "Dirt path (alt)", "grass", 9, 8, "path", false),
  "stone-cobble": tile("stone-cobble", "Stone floor", "cliff", 4, 7, "stone", false),
  "stone-cobble-alt": tile("stone-cobble-alt", "Stone floor (alt)", "cliff", 4, 8, "stone", false),
  "water-deep": tile("water-deep", "Water edge", "water", 9, 0, "water", true),
  "water-deep-alt": tile("water-deep-alt", "Deep water", "water", 9, 1, "water", true),
};

export const MAP_TILE_KEYS = Object.keys(MAP_TILE_CATALOG);

/**
 * The buildingsheet is a parts atlas (roofs, walls, frames) rather than a set
 * of complete prefab buildings. No complete academy/house sprite can be
 * identified safely, so structures continue to use the renderer's existing
 * procedural artwork. See the task report for the inspected evidence.
 */

/** Deterministic order used when assigning map-level firstgid offsets. */
export const MAP_TILESET_ORDER = ["grass", "water", "cliff", "items", "buildings"];

export function getCatalogTile(key: string): CatalogTile | undefined {
  return MAP_TILE_CATALOG[key];
}

export function getTilesetSource(id: string): MapTilesetSource | undefined {
  return MAP_TILESETS[id];
}

/**
 * Cheap integrity check used by the builder so a bad catalog can never produce
 * a map with mis-resolved gids.
 */
export function verifyTileCatalog(): string[] {
  const issues: string[] = [];

  for (const [id, tileset] of Object.entries(MAP_TILESETS)) {
    if (tileset.columns * tileset.rows !== tileset.tileCount) {
      issues.push(`${id}: ${tileset.columns}x${tileset.rows} != tileCount ${tileset.tileCount}`);
    }
    if (tileset.imageWidth !== tileset.columns * tileset.tileWidth) {
      issues.push(`${id}: image width does not match columns * tileWidth`);
    }
    if (tileset.imageHeight !== tileset.rows * tileset.tileHeight) {
      issues.push(`${id}: image height does not match rows * tileHeight`);
    }
  }

  for (const [key, entry] of Object.entries(MAP_TILE_CATALOG)) {
    const tileset = MAP_TILESETS[entry.tilesetId];
    if (!tileset) {
      issues.push(`${key}: unknown tileset ${entry.tilesetId}`);
      continue;
    }
    if (entry.column < 0 || entry.column >= tileset.columns) {
      issues.push(`${key}: column out of range`);
    }
    if (entry.row < 0 || entry.row >= tileset.rows) {
      issues.push(`${key}: row out of range`);
    }
    if (entry.localId !== entry.row * tileset.columns + entry.column) {
      issues.push(`${key}: localId mismatch`);
    }
    if (entry.sourceGid !== entry.localId + 1) {
      issues.push(`${key}: sourceGid mismatch`);
    }
  }

  return issues;
}
