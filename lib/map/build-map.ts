import type {
  GameCollisionLayer,
  GameMapFixture,
  GameObject,
  GameObjectLayer,
  GameObjectProperties,
  GameTileLayer,
  GameTilesetDefinition,
} from "@/lib/game/types";
import type { MapDescription } from "./map-description";
import {
  getCatalogTile,
  getTilesetSource,
  MAP_TILESET_ORDER,
  verifyTileCatalog,
} from "./tile-catalog";
import {
  validateMapDescription,
  type MapValidationIssue,
} from "./validate-map-description";

/**
 * Deterministic builder for validated map descriptions.
 *
 * Tile keys are resolved to verified source gids, used tilesets receive
 * non-overlapping `firstgid` offsets, and the same fixture can be exported as a
 * Tiled-compatible `.tmj` structure. The renderer consumes the fixture; the
 * exporter consumes the same data, so preview and export cannot diverge.
 */

export interface TiledProperty {
  name: string;
  type: "string" | "int" | "bool";
  value: string | number | boolean;
}

export interface TiledObject {
  id: number;
  name: string;
  class: string;
  x: number;
  y: number;
  width: number;
  height: number;
  properties: TiledProperty[];
}

export interface TiledTileLayer {
  id: number;
  name: string;
  type: "tilelayer";
  opacity: number;
  visible: boolean;
  width: number;
  height: number;
  x: 0;
  y: 0;
  data: number[];
}

export interface TiledObjectGroup {
  id: number;
  name: string;
  type: "objectgroup";
  draworder: "topdown";
  opacity: 1;
  visible: true;
  x: 0;
  y: 0;
  objects: TiledObject[];
}

export interface TiledTileset {
  firstgid: number;
  name: string;
  tilewidth: number;
  tileheight: number;
  tilecount: number;
  columns: number;
  margin: number;
  spacing: number;
  image: string;
  imagewidth: number;
  imageheight: number;
}

export interface TiledMapFile {
  compressionlevel: -1;
  height: number;
  infinite: false;
  layers: Array<TiledTileLayer | TiledObjectGroup>;
  nextlayerid: number;
  nextobjectid: number;
  orientation: "orthogonal";
  renderorder: "right-down";
  tiledversion: string;
  tileheight: number;
  tilesets: TiledTileset[];
  tilewidth: number;
  type: "map";
  version: string;
  width: number;
  properties?: TiledProperty[];
}

export type BuildMapResult =
  | {
      ok: true;
      fixture: GameMapFixture;
      tiled: TiledMapFile;
      warnings: MapValidationIssue[];
    }
  | {
      ok: false;
      errors: MapValidationIssue[];
      warnings: MapValidationIssue[];
    };

const DEFAULT_TILE_SIZE = 16;

const DEFAULT_OBJECT_NAMES: Record<GameObject["type"], string> = {
  "kingdom-entrance": "Kingdom Entrance",
  npc: "NPC",
  structure: "Structure",
  decoration: "Decoration",
  "player-spawn": "Adventurer Spawn",
  "pet-spawn": "Companion Spawn",
};

/**
 * Validate an untrusted description, then build the runtime fixture and Tiled
 * export. Never throws on malformed input; inspect `ok` first.
 */
export function buildGameMap(input: unknown): BuildMapResult {
  const validation = validateMapDescription(input);
  if (!validation.ok) {
    return { ok: false, errors: validation.errors, warnings: validation.warnings };
  }

  const catalogIssues = verifyTileCatalog();
  if (catalogIssues.length > 0) {
    return {
      ok: false,
      errors: catalogIssues.map((message) => ({ path: "tile-catalog", message })),
      warnings: validation.warnings,
    };
  }

  // Validation passed, so the structural shape is known-good.
  const description = input as MapDescription;
  const tileWidth = description.tileWidth ?? DEFAULT_TILE_SIZE;
  const tileHeight = description.tileHeight ?? DEFAULT_TILE_SIZE;
  const width = description.width;
  const height = description.height;

  const usedTilesetIds = new Set<string>();
  description.layers.forEach((layer) => {
    layer.tiles.forEach((row) => {
      row.forEach((key) => {
        if (!key) return;
        const entry = getCatalogTile(key);
        if (entry) usedTilesetIds.add(entry.tilesetId);
      });
    });
  });

  const orderedTilesetIds = MAP_TILESET_ORDER.filter((id) => usedTilesetIds.has(id));
  usedTilesetIds.forEach((id) => {
    if (!orderedTilesetIds.includes(id)) orderedTilesetIds.push(id);
  });

  const firstGidByTileset = new Map<string, number>();
  let nextFirstGid = 1;
  const tilesets: GameTilesetDefinition[] = orderedTilesetIds.map((id) => {
    const source = getTilesetSource(id);
    if (!source) throw new Error(`Unknown tileset source: ${id}`);

    firstGidByTileset.set(id, nextFirstGid);
    const definition: GameTilesetDefinition = {
      firstGid: nextFirstGid,
      name: source.name,
      tileWidth: source.tileWidth,
      tileHeight: source.tileHeight,
      tileCount: source.tileCount,
      columns: source.columns,
      image: source.image,
      imageWidth: source.imageWidth,
      imageHeight: source.imageHeight,
      margin: source.margin,
      spacing: source.spacing,
    };
    nextFirstGid += source.tileCount;
    return definition;
  });

  const gidFor = (key: string): number => {
    const entry = getCatalogTile(key);
    if (!entry) return 0;
    const firstGid = firstGidByTileset.get(entry.tilesetId);
    return firstGid === undefined ? 0 : firstGid + entry.localId;
  };

  const tileLayers: GameTileLayer[] = description.layers.map((layer, index) => ({
    id: `layer-${index + 1}`,
    name: layer.name?.trim() || `Layer ${index + 1}`,
    type: "tilelayer",
    visible: layer.visible ?? true,
    opacity: layer.opacity ?? 1,
    width,
    height,
    encoding: "gid",
    data: layer.tiles.map((row) => row.map((key) => (key ? gidFor(key) : 0))),
  }));

  const collisionData: boolean[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => false),
  );
  description.layers.forEach((layer) => {
    layer.tiles.forEach((row, rowIndex) => {
      row.forEach((key, colIndex) => {
        const entry = key ? getCatalogTile(key) : undefined;
        if (entry?.solid) collisionData[rowIndex][colIndex] = true;
      });
    });
  });

  const collision: GameCollisionLayer = {
    id: "collision",
    name: "Collision",
    type: "tilelayer",
    visible: false,
    data: collisionData,
  };

  const usedObjectIds = new Set<string>();
  const uniqueObjectId = (base: string): string => {
    let candidate = base;
    let suffix = 2;
    while (usedObjectIds.has(candidate)) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }
    usedObjectIds.add(candidate);
    return candidate;
  };

  const objects: GameObject[] = (description.objects ?? []).map((object, index) => {
    const properties: GameObjectProperties = {};
    if (object.variant !== undefined) properties.variant = object.variant;
    if (object.solid !== undefined) properties.solid = object.solid;
    if (object.kingdomRef !== undefined) properties.kingdomRef = object.kingdomRef;
    if (object.checkpointRef !== undefined) properties.checkpointRef = object.checkpointRef;
    if (object.prompt !== undefined) properties.prompt = object.prompt;
    if (object.role !== undefined) properties.role = object.role;

    return {
      id: uniqueObjectId(object.id?.trim() || `${object.type}-${index + 1}`),
      name: object.name?.trim() || DEFAULT_OBJECT_NAMES[object.type],
      type: object.type,
      x: object.col * tileWidth,
      y: object.row * tileHeight,
      width: (object.widthInTiles ?? 1) * tileWidth,
      height: (object.heightInTiles ?? 1) * tileHeight,
      properties,
    };
  });

  const objectLayers: GameObjectLayer[] = [
    {
      id: "objects",
      name: "Objects",
      type: "objectgroup",
      objects,
    },
  ];

  const fixture: GameMapFixture = {
    metadata: {
      id: description.id,
      name: description.name?.trim() || "Untitled Map",
      description: description.description ?? "",
      orientation: "orthogonal",
      renderOrder: "right-down",
      width,
      height,
      tileWidth,
      tileHeight,
      infinite: false,
    },
    tilesets,
    tileLayers,
    collision,
    objectLayers,
    kingdomReferences: description.kingdomReferences ?? [],
  };

  return {
    ok: true,
    fixture,
    tiled: toTiledMap(fixture),
    warnings: validation.warnings,
  };
}

function toTiledImagePath(image: string): string {
  const assetsPrefix = "/assets/";
  return image.startsWith(assetsPrefix) ? `../${image.slice(assetsPrefix.length)}` : image;
}

function tiledProperty(name: string, value: string | number | boolean): TiledProperty {
  if (typeof value === "boolean") return { name, type: "bool", value };
  if (typeof value === "number") return { name, type: "int", value };
  return { name, type: "string", value };
}

/**
 * Convert the runtime fixture into a Tiled-compatible JSON map. Tilesets are
 * embedded (rather than referencing `.tsx` files that may not exist) and image
 * paths are relative to `public/assets/maps`.
 */
export function toTiledMap(fixture: GameMapFixture): TiledMapFile {
  let nextLayerId = 1;
  let nextObjectId = 1;

  const layers: Array<TiledTileLayer | TiledObjectGroup> = [];

  fixture.tileLayers.forEach((layer) => {
    layers.push({
      id: nextLayerId,
      name: layer.name,
      type: "tilelayer",
      opacity: layer.opacity,
      visible: layer.visible,
      width: layer.width,
      height: layer.height,
      x: 0,
      y: 0,
      data: layer.data.flat(),
    });
    nextLayerId += 1;
  });

  fixture.objectLayers.forEach((layer) => {
    layers.push({
      id: nextLayerId,
      name: layer.name,
      type: "objectgroup",
      draworder: "topdown",
      opacity: 1,
      visible: true,
      x: 0,
      y: 0,
      objects: layer.objects.map((object) => {
        const properties: TiledProperty[] = [tiledProperty("gameId", object.id)];
        if (object.properties.variant !== undefined) {
          properties.push(tiledProperty("variant", object.properties.variant));
        }
        if (object.properties.solid !== undefined) {
          properties.push(tiledProperty("solid", object.properties.solid));
        }
        if (object.properties.kingdomRef !== undefined) {
          properties.push(tiledProperty("kingdomRef", object.properties.kingdomRef));
        }
        if (object.properties.checkpointRef !== undefined) {
          properties.push(tiledProperty("checkpointRef", object.properties.checkpointRef));
        }
        if (object.properties.prompt !== undefined) {
          properties.push(tiledProperty("prompt", object.properties.prompt));
        }
        if (object.properties.role !== undefined) {
          properties.push(tiledProperty("role", object.properties.role));
        }

        return {
          id: nextObjectId++,
          name: object.name,
          class: object.type,
          x: object.x,
          y: object.y,
          width: object.width,
          height: object.height,
          properties,
        };
      }),
    });
    nextLayerId += 1;
  });

  const tilesets: TiledTileset[] = fixture.tilesets
    .filter((tileset) => typeof tileset.image === "string")
    .map((tileset) => ({
      firstgid: tileset.firstGid,
      name: tileset.name,
      tilewidth: tileset.tileWidth,
      tileheight: tileset.tileHeight,
      tilecount: tileset.tileCount,
      columns: tileset.columns,
      margin: tileset.margin ?? 0,
      spacing: tileset.spacing ?? 0,
      image: toTiledImagePath(tileset.image as string),
      imagewidth: tileset.imageWidth ?? tileset.columns * tileset.tileWidth,
      imageheight: tileset.imageHeight ?? Math.ceil(tileset.tileCount / tileset.columns) * tileset.tileHeight,
    }));

  const map: TiledMapFile = {
    compressionlevel: -1,
    height: fixture.metadata.height,
    infinite: false,
    layers,
    nextlayerid: nextLayerId,
    nextobjectid: nextObjectId,
    orientation: "orthogonal",
    renderorder: "right-down",
    tiledversion: "1.12.2",
    tileheight: fixture.metadata.tileHeight,
    tilesets,
    tilewidth: fixture.metadata.tileWidth,
    type: "map",
    version: "1.10",
    width: fixture.metadata.width,
  };

  if (fixture.kingdomReferences.length > 0) {
    map.properties = [
      tiledProperty("kingdomReferences", JSON.stringify(fixture.kingdomReferences)),
    ];
  }

  return map;
}
