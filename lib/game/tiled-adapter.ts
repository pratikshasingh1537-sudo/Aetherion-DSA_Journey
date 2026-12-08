import {
  GAME_TILE_DEFINITIONS,
  GAME_TILE_TYPES,
  type GameCollisionLayer,
  type GameMapFixture,
  type GameObject,
  type GameObjectLayer,
  type GameObjectProperties,
  type GameObjectType,
  type GameTileLayer,
  type GameTilesetDefinition,
} from "./types";

/**
 * Minimal structural adapter for future Tiled JSON imports.
 * This is deliberately not an importer/editor: it only normalizes the
 * documented Tiled subset into the game's typed runtime contract.
 */

interface TiledProperty {
  name: string;
  value: unknown;
}

interface TiledObject {
  id?: number;
  name?: string;
  type?: string;
  class?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  gid?: number;
  properties?: TiledProperty[];
}

interface TiledLayer {
  type?: string;
  name: string;
  visible?: boolean;
  opacity?: number;
  width?: number;
  height?: number;
  data?: number[] | number[][];
  objects?: TiledObject[];
}

interface TiledTileset {
  firstgid: number;
  name: string;
  tilewidth: number;
  tileheight: number;
  tilecount: number;
  columns: number;
  image?: string;
}

export interface TiledMapLike {
  orientation?: string;
  renderorder?: string;
  width: number;
  height: number;
  tilewidth: number;
  tileheight: number;
  layers: TiledLayer[];
  tilesets?: TiledTileset[];
  properties?: TiledProperty[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isTiledMapLike(value: unknown): value is TiledMapLike {
  return (
    isRecord(value) &&
    typeof value.width === "number" &&
    typeof value.height === "number" &&
    typeof value.tilewidth === "number" &&
    typeof value.tileheight === "number" &&
    Array.isArray(value.layers)
  );
}

function asGrid(data: number[] | number[][], width: number, height: number): number[][] {
  if (Array.isArray(data[0])) return data as number[][];

  const flat = data as number[];
  return Array.from({ length: height }, (_, row) =>
    flat.slice(row * width, (row + 1) * width),
  );
}

function readProperties(properties: TiledProperty[] | undefined): GameObjectProperties {
  const result: GameObjectProperties = {};
  properties?.forEach((property) => {
    if (property.name === "kingdomRef" && typeof property.value === "string") {
      result.kingdomRef = property.value;
    } else if (property.name === "checkpointRef" && typeof property.value === "string") {
      result.checkpointRef = property.value;
    } else if (property.name === "prompt" && typeof property.value === "string") {
      result.prompt = property.value;
    } else if (property.name === "role" && typeof property.value === "string") {
      result.role = property.value;
    } else if (property.name === "variant" && typeof property.value === "number") {
      result.variant = property.value;
    } else if (property.name === "solid" && typeof property.value === "boolean") {
      result.solid = property.value;
    }
  });
  return result;
}

const KNOWN_OBJECT_TYPES: GameObjectType[] = [
  "kingdom-entrance",
  "npc",
  "structure",
  "decoration",
  "player-spawn",
  "pet-spawn",
];

function toGameObject(object: TiledObject): GameObject {
  const rawType = object.type ?? object.class ?? "decoration";
  const knownType = KNOWN_OBJECT_TYPES.includes(rawType as GameObjectType)
    ? (rawType as GameObjectType)
    : "decoration";
  const properties = readProperties(object.properties);

  if (knownType === "decoration" && rawType !== "decoration") {
    properties.role = rawType;
  }

  return {
    id: typeof object.id === "number" ? `tiled-${object.id}` : `tiled-${rawType}`,
    name: object.name ?? rawType,
    type: knownType,
    x: object.x,
    y: object.y,
    width: object.width,
    height: object.height,
    gid: object.gid,
    properties,
  };
}

function buildTilesets(input: TiledMapLike): GameTilesetDefinition[] {
  const tilesets = input.tilesets?.length
    ? input.tilesets
    : [
        {
          firstgid: 1,
          name: "placeholder",
          tilewidth: input.tilewidth,
          tileheight: input.tileheight,
          tilecount: GAME_TILE_TYPES.length,
          columns: GAME_TILE_TYPES.length,
        },
      ];

  return tilesets.map((tileset) => {
    const definition: GameTilesetDefinition = {
      firstGid: tileset.firstgid,
      name: tileset.name,
      tileWidth: tileset.tilewidth,
      tileHeight: tileset.tileheight,
      tileCount: tileset.tilecount,
      columns: tileset.columns,
      image: tileset.image,
    };

    // Procedural named tiles only make sense for the placeholder tileset.
    if (!tileset.image) definition.tiles = GAME_TILE_DEFINITIONS;

    return definition;
  });
}

/** Normalize a supported Tiled JSON subset into `GameMapFixture`. */
export function fromTiledMap(input: unknown): GameMapFixture {
  if (!isTiledMapLike(input)) {
    throw new Error("Tiled map must include width, height, tilewidth, tileheight and layers.");
  }
  if (input.orientation && input.orientation !== "orthogonal") {
    throw new Error(`Only orthogonal Tiled maps are supported. Received: ${input.orientation}`);
  }

  const tileLayers: GameTileLayer[] = [];
  const objectLayers: GameObjectLayer[] = [];
  let collision: GameCollisionLayer = {
    id: "collision",
    name: "Collision",
    type: "tilelayer",
    visible: false,
    data: Array.from({ length: input.height }, () =>
      Array.from({ length: input.width }, () => false),
    ),
  };

  input.layers.forEach((layer, index) => {
    if (layer.type === "objectgroup" || Array.isArray(layer.objects)) {
      objectLayers.push({
        id: layer.name || `objects-${index}`,
        name: layer.name || `Objects ${index + 1}`,
        type: "objectgroup",
        objects: (layer.objects ?? []).map(toGameObject),
      });
      return;
    }

    if (!Array.isArray(layer.data)) return;
    const grid = asGrid(layer.data, input.width, input.height);

    if (layer.name.toLowerCase().includes("collision")) {
      collision = {
        id: layer.name || `collision-${index}`,
        name: layer.name || "Collision",
        type: "tilelayer",
        visible: false,
        data: grid.map((row) => row.map((gid) => gid !== 0)),
      };
      return;
    }

    tileLayers.push({
      id: layer.name || `tiles-${index}`,
      name: layer.name || `Tiles ${index + 1}`,
      type: "tilelayer",
      visible: layer.visible ?? true,
      opacity: layer.opacity ?? 1,
      width: input.width,
      height: input.height,
      encoding: "gid",
      data: grid,
    });
  });

  return {
    metadata: {
      id: `tiled-${input.width}x${input.height}`,
      name: "Imported Tiled Map",
      description: "Imported from a Tiled-compatible orthogonal map.",
      orientation: "orthogonal",
      renderOrder: "right-down",
      width: input.width,
      height: input.height,
      tileWidth: input.tilewidth,
      tileHeight: input.tileheight,
      infinite: false,
    },
    tilesets: buildTilesets(input),
    tileLayers,
    collision,
    objectLayers,
    kingdomReferences: [],
  };
}
