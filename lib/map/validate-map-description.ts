import type { GameObjectType } from "@/lib/game/types";
import { getCatalogTile } from "./tile-catalog";

/**
 * Validation for untrusted (for example AI-generated) map descriptions.
 *
 * Validation is intentionally separate from building: nothing is rendered or
 * exported until this returns `ok: true`.
 */

export interface MapValidationIssue {
  path: string;
  message: string;
}

export interface MapValidationResult {
  ok: boolean;
  errors: MapValidationIssue[];
  warnings: MapValidationIssue[];
}

const OBJECT_TYPES: readonly GameObjectType[] = [
  "kingdom-entrance",
  "npc",
  "structure",
  "decoration",
  "player-spawn",
  "pet-spawn",
];

const MAX_TILE_ERRORS_PER_LAYER = 12;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value);
}

function isPositiveInteger(value: unknown): value is number {
  return isInteger(value) && value > 0;
}

/**
 * Validate an arbitrary value as a map description. Safe to call with model
 * output that has not been type-checked.
 */
export function validateMapDescription(input: unknown): MapValidationResult {
  const errors: MapValidationIssue[] = [];
  const warnings: MapValidationIssue[] = [];

  const error = (path: string, message: string) => errors.push({ path, message });
  const warn = (path: string, message: string) => warnings.push({ path, message });

  if (!isRecord(input)) {
    error("$", "Map description must be an object.");
    return { ok: false, errors, warnings };
  }

  if (typeof input.id !== "string" || input.id.trim() === "") {
    error("id", "A non-empty string id is required.");
  }
  if (typeof input.name !== "string" || input.name.trim() === "") {
    warn("name", "No name supplied; the builder will use a default name.");
  }
  if (input.description !== undefined && typeof input.description !== "string") {
    error("description", "description must be a string when provided.");
  }

  const validWidth = isPositiveInteger(input.width) && input.width <= 256;
  const validHeight = isPositiveInteger(input.height) && input.height <= 256;
  if (!validWidth) error("width", "width must be an integer between 1 and 256.");
  if (!validHeight) error("height", "height must be an integer between 1 and 256.");

  for (const dimension of ["tileWidth", "tileHeight"] as const) {
    const value = input[dimension];
    if (value !== undefined && (!isPositiveInteger(value) || value > 64)) {
      error(dimension, `${dimension} must be an integer between 1 and 64 when provided.`);
    }
  }

  const width = validWidth ? (input.width as number) : 0;
  const height = validHeight ? (input.height as number) : 0;

  if (!Array.isArray(input.layers) || input.layers.length === 0) {
    error("layers", "At least one tile layer is required.");
  } else {
    let hasGroundTile = false;

    input.layers.forEach((rawLayer, layerIndex) => {
      const path = `layers[${layerIndex}]`;
      if (!isRecord(rawLayer)) {
        error(path, "Layer must be an object.");
        return;
      }
      if (typeof rawLayer.name !== "string" || rawLayer.name.trim() === "") {
        warn(`${path}.name`, "Layer has no name; a default will be used.");
      }
      if (
        rawLayer.visible !== undefined &&
        typeof rawLayer.visible !== "boolean"
      ) {
        error(`${path}.visible`, "visible must be a boolean when provided.");
      }
      if (
        rawLayer.opacity !== undefined &&
        (typeof rawLayer.opacity !== "number" || rawLayer.opacity < 0 || rawLayer.opacity > 1)
      ) {
        error(`${path}.opacity`, "opacity must be a number between 0 and 1.");
      }

      if (!Array.isArray(rawLayer.tiles)) {
        error(`${path}.tiles`, "tiles must be a row-major array of arrays.");
        return;
      }
      if (validHeight && rawLayer.tiles.length !== height) {
        error(
          `${path}.tiles`,
          `Expected ${height} rows but received ${rawLayer.tiles.length}.`,
        );
      }

      let tileErrors = 0;
      rawLayer.tiles.forEach((rawRow, rowIndex) => {
        const rowPath = `${path}.tiles[${rowIndex}]`;
        if (!Array.isArray(rawRow)) {
          error(rowPath, "Row must be an array.");
          return;
        }
        if (validWidth && rawRow.length !== width) {
          error(rowPath, `Expected ${width} columns but received ${rawRow.length}.`);
        }

        rawRow.forEach((cell, colIndex) => {
          if (cell === null || cell === undefined || cell === "") return;
          if (typeof cell !== "string") {
            if (tileErrors < MAX_TILE_ERRORS_PER_LAYER) {
              error(`${rowPath}[${colIndex}]`, "Tile cells must be catalog keys or null.");
            }
            tileErrors += 1;
            return;
          }

          const entry = getCatalogTile(cell);
          if (!entry) {
            if (tileErrors < MAX_TILE_ERRORS_PER_LAYER) {
              error(`${rowPath}[${colIndex}]`, `Unknown catalog tile "${cell}".`);
            }
            tileErrors += 1;
            return;
          }
          if (entry.usage !== "layer") {
            if (tileErrors < MAX_TILE_ERRORS_PER_LAYER) {
              error(`${rowPath}[${colIndex}]`, `Tile "${cell}" is not valid in a tile layer.`);
            }
            tileErrors += 1;
            return;
          }
          if (entry.role === "ground" || entry.role === "water" || entry.role === "stone") {
            hasGroundTile = true;
          }
        });
      });

      if (tileErrors > MAX_TILE_ERRORS_PER_LAYER) {
        error(
          `${path}.tiles`,
          `${tileErrors - MAX_TILE_ERRORS_PER_LAYER} additional tile errors were suppressed.`,
        );
      }
    });

    if (!hasGroundTile) {
      warn("layers", "No ground/water/stone tiles were found; the map may render empty.");
    }
  }

  if (input.objects !== undefined) {
    if (!Array.isArray(input.objects)) {
      error("objects", "objects must be an array when provided.");
    } else {
      const ids = new Set<string>();
      let playerSpawns = 0;
      let petSpawns = 0;

      input.objects.forEach((rawObject, objectIndex) => {
        const path = `objects[${objectIndex}]`;
        if (!isRecord(rawObject)) {
          error(path, "Object must be an object.");
          return;
        }

        const type = rawObject.type;
        if (typeof type !== "string" || !OBJECT_TYPES.includes(type as GameObjectType)) {
          error(`${path}.type`, `type must be one of: ${OBJECT_TYPES.join(", ")}.`);
        } else if (type === "player-spawn") {
          playerSpawns += 1;
        } else if (type === "pet-spawn") {
          petSpawns += 1;
        }

        if (typeof rawObject.name !== "string" || rawObject.name.trim() === "") {
          warn(`${path}.name`, "Object has no name; a default will be used.");
        }
        if (rawObject.id !== undefined) {
          if (typeof rawObject.id !== "string" || rawObject.id.trim() === "") {
            error(`${path}.id`, "id must be a non-empty string when provided.");
          } else if (ids.has(rawObject.id)) {
            warn(`${path}.id`, `Duplicate object id "${rawObject.id}".`);
          } else {
            ids.add(rawObject.id);
          }
        }

        if (!isInteger(rawObject.col) || rawObject.col < 0) {
          error(`${path}.col`, "col must be a non-negative integer.");
        } else if (validWidth && rawObject.col >= width) {
          error(`${path}.col`, `col must be less than map width ${width}.`);
        }

        if (!isInteger(rawObject.row) || rawObject.row < 0) {
          error(`${path}.row`, "row must be a non-negative integer.");
        } else if (validHeight && rawObject.row >= height) {
          error(`${path}.row`, `row must be less than map height ${height}.`);
        }

        const objectWidth = rawObject.widthInTiles ?? 1;
        const objectHeight = rawObject.heightInTiles ?? 1;
        if (!isPositiveInteger(objectWidth)) {
          error(`${path}.widthInTiles`, "widthInTiles must be a positive integer.");
        }
        if (!isPositiveInteger(objectHeight)) {
          error(`${path}.heightInTiles`, "heightInTiles must be a positive integer.");
        }
        if (
          validWidth &&
          isInteger(rawObject.col) &&
          isPositiveInteger(objectWidth) &&
          rawObject.col + objectWidth > width
        ) {
          error(`${path}.widthInTiles`, "Object extends past the right edge of the map.");
        }
        if (
          validHeight &&
          isInteger(rawObject.row) &&
          isPositiveInteger(objectHeight) &&
          rawObject.row + objectHeight > height
        ) {
          error(`${path}.heightInTiles`, "Object extends past the bottom edge of the map.");
        }

        if (rawObject.variant !== undefined && (!isInteger(rawObject.variant) || rawObject.variant < 0)) {
          error(`${path}.variant`, "variant must be a non-negative integer.");
        }
        if (rawObject.solid !== undefined && typeof rawObject.solid !== "boolean") {
          error(`${path}.solid`, "solid must be a boolean when provided.");
        }
        for (const key of ["kingdomRef", "checkpointRef", "prompt", "role"] as const) {
          if (rawObject[key] !== undefined && typeof rawObject[key] !== "string") {
            error(`${path}.${key}`, `${key} must be a string when provided.`);
          }
        }
      });

      if (playerSpawns > 1) warn("objects", "More than one player-spawn; the renderer uses the first.");
      if (petSpawns > 1) warn("objects", "More than one pet-spawn; the renderer uses the first.");
    }
  }

  if (input.kingdomReferences !== undefined) {
    if (!Array.isArray(input.kingdomReferences)) {
      error("kingdomReferences", "kingdomReferences must be an array when provided.");
    } else {
      input.kingdomReferences.forEach((rawReference, index) => {
        const path = `kingdomReferences[${index}]`;
        if (!isRecord(rawReference)) {
          error(path, "Kingdom reference must be an object.");
          return;
        }
        if (typeof rawReference.id !== "string" || rawReference.id.trim() === "") {
          error(`${path}.id`, "A non-empty string id is required.");
        }
        if (typeof rawReference.kingdomId !== "string" || rawReference.kingdomId.trim() === "") {
          error(`${path}.kingdomId`, "A non-empty string kingdomId is required.");
        }
      });
    }
  }

  return { ok: errors.length === 0, errors, warnings };
}
