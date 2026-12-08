import type * as PhaserTypes from "phaser";
import {
  GameEventBridge,
  type GameDirection,
  type GameEvent,
  type GameNearbyTarget,
  type GameSelectedTarget,
  type GameState,
} from "./bridge";
import { GAME_TILE_DEFINITIONS, type GameMapFixture, type GameObject } from "./types";
import type { PlayerProfile } from "@/lib/types";

type PhaserNamespace = typeof import("phaser");

const SPEED = 112;
const MIN_ZOOM = 1.25;
const MAX_ZOOM = 3;
const INTERACTION_RADIUS = 56;
const STATE_INTERVAL = 120;

export interface GameSceneOptions {
  map: GameMapFixture;
  bridge: GameEventBridge;
  profile: Pick<PlayerProfile, "name" | "level" | "selectedClass" | "activePetId">;
}

interface MovementInput {
  x: number;
  y: number;
  direction: GameDirection;
}

interface TiledTileDefinition {
  gid: number;
  name: string;
  fill: number;
  detail: number;
  solid: boolean;
}

function drawTileTexture(
  graphics: PhaserTypes.GameObjects.Graphics,
  tile: TiledTileDefinition,
): void {
  const size = 16;
  graphics.fillStyle(tile.fill, 1);
  graphics.fillRect(0, 0, size, size);
  graphics.fillStyle(tile.detail, 1);

  switch (tile.name) {
    case "Grass":
    case "Grass Alt":
      graphics.fillRect(3, 4, 2, 2);
      graphics.fillRect(11, 9, 2, 2);
      graphics.fillRect(6, 12, 1, 2);
      if (tile.name === "Grass Alt") graphics.fillRect(9, 3, 3, 1);
      break;
    case "Soil":
      graphics.fillRect(2, 3, 3, 2);
      graphics.fillRect(10, 6, 2, 2);
      graphics.fillRect(5, 11, 4, 1);
      break;
    case "Stone":
      graphics.fillRect(0, 7, 16, 1);
      graphics.fillRect(8, 0, 1, 8);
      graphics.fillRect(4, 8, 1, 8);
      graphics.fillRect(13, 8, 1, 8);
      break;
    case "Water":
      graphics.fillRect(2, 4, 6, 1);
      graphics.fillRect(9, 10, 5, 1);
      graphics.fillRect(4, 13, 3, 1);
      break;
    case "Path":
      graphics.fillRect(2, 5, 3, 2);
      graphics.fillRect(10, 3, 2, 2);
      graphics.fillRect(7, 11, 4, 2);
      break;
    case "Bridge":
      graphics.fillStyle(tile.detail, 1);
      graphics.fillRect(0, 2, 16, 2);
      graphics.fillRect(0, 8, 16, 2);
      graphics.fillRect(0, 14, 16, 2);
      graphics.fillStyle(0x59391f, 1);
      graphics.fillRect(3, 0, 2, 16);
      graphics.fillRect(12, 0, 2, 16);
      break;
  }
}

function drawTree(graphics: PhaserTypes.GameObjects.Graphics, variant: number): void {
  const canopies = [0x2f8a4f, 0x3c9a5a, 0x287a48];
  const canopy = canopies[variant % canopies.length];
  graphics.fillStyle(0x000000, 0.18);
  graphics.fillRect(3, 25, 19, 3);
  graphics.fillStyle(0x6b4a2f, 1);
  graphics.fillRect(10, 16, 4, 10);
  graphics.fillStyle(canopy, 1);
  graphics.fillRect(6, 5, 13, 12);
  graphics.fillRect(3, 9, 19, 8);
  graphics.fillStyle(0x69bd76, 1);
  graphics.fillRect(8, 7, 5, 3);
  graphics.fillRect(16, 12, 3, 2);
}

function drawFlower(graphics: PhaserTypes.GameObjects.Graphics): void {
  graphics.fillStyle(0x2f7d4f, 1);
  graphics.fillRect(3, 5, 2, 7);
  graphics.fillStyle(0xf7d154, 1);
  graphics.fillRect(2, 2, 4, 4);
  graphics.fillStyle(0xf28fb1, 1);
  graphics.fillRect(0, 3, 2, 2);
  graphics.fillRect(6, 3, 2, 2);
  graphics.fillRect(3, 0, 2, 2);
  graphics.fillRect(3, 6, 2, 2);
}

function drawRock(graphics: PhaserTypes.GameObjects.Graphics): void {
  graphics.fillStyle(0x000000, 0.18);
  graphics.fillRect(2, 10, 14, 2);
  graphics.fillStyle(0x85929e, 1);
  graphics.fillRect(3, 5, 12, 6);
  graphics.fillRect(5, 3, 8, 3);
  graphics.fillStyle(0xb7c2cb, 1);
  graphics.fillRect(5, 4, 4, 2);
}

function drawHouse(graphics: PhaserTypes.GameObjects.Graphics): void {
  graphics.fillStyle(0x000000, 0.2);
  graphics.fillRect(4, 36, 40, 4);
  graphics.fillStyle(0xe2d2ac, 1);
  graphics.fillRect(7, 18, 34, 19);
  graphics.fillStyle(0xa6463f, 1);
  graphics.fillRect(4, 12, 40, 7);
  graphics.fillRect(9, 7, 30, 6);
  graphics.fillRect(15, 3, 18, 5);
  graphics.fillStyle(0x5b3a26, 1);
  graphics.fillRect(19, 25, 10, 12);
  graphics.fillStyle(0xffd27f, 1);
  graphics.fillRect(11, 23, 5, 5);
  graphics.fillRect(32, 23, 5, 5);
}

function drawAcademy(graphics: PhaserTypes.GameObjects.Graphics): void {
  graphics.fillStyle(0x000000, 0.2);
  graphics.fillRect(6, 50, 52, 6);
  graphics.fillStyle(0xd9d1b6, 1);
  graphics.fillRect(10, 24, 44, 27);
  graphics.fillStyle(0x405c9c, 1);
  graphics.fillRect(6, 17, 52, 8);
  graphics.fillRect(12, 10, 40, 8);
  graphics.fillRect(20, 4, 24, 7);
  graphics.fillStyle(0xf2d16b, 1);
  graphics.fillRect(31, 0, 2, 6);
  graphics.fillStyle(0x6b4a2f, 1);
  graphics.fillRect(28, 34, 8, 17);
  graphics.fillStyle(0x9ad7ef, 1);
  graphics.fillRect(15, 30, 6, 7);
  graphics.fillRect(43, 30, 6, 7);
}

function drawCastle(graphics: PhaserTypes.GameObjects.Graphics): void {
  graphics.fillStyle(0x000000, 0.2);
  graphics.fillRect(8, 58, 64, 6);
  graphics.fillStyle(0xcfd6dc, 1);
  graphics.fillRect(16, 24, 48, 34);
  graphics.fillRect(6, 16, 16, 42);
  graphics.fillRect(58, 16, 16, 42);
  graphics.fillStyle(0x66727e, 1);
  graphics.fillRect(6, 12, 4, 8);
  graphics.fillRect(16, 12, 4, 8);
  graphics.fillRect(58, 12, 4, 8);
  graphics.fillRect(68, 12, 4, 8);
  graphics.fillRect(32, 18, 4, 8);
  graphics.fillRect(44, 18, 4, 8);
  graphics.fillStyle(0x8c3f3f, 1);
  graphics.fillRect(36, 0, 8, 20);
  graphics.fillStyle(0xf2d16b, 1);
  graphics.fillRect(38, 4, 4, 4);
  graphics.fillStyle(0x4b3324, 1);
  graphics.fillRect(34, 43, 12, 15);
}

function drawPortal(graphics: PhaserTypes.GameObjects.Graphics): void {
  graphics.fillStyle(0x000000, 0.2);
  graphics.fillRect(4, 52, 32, 4);
  graphics.fillStyle(0x9aa7b4, 1);
  graphics.fillRect(6, 8, 7, 44);
  graphics.fillRect(27, 8, 7, 44);
  graphics.fillRect(4, 4, 32, 7);
  graphics.fillStyle(0x0ea5e9, 0.75);
  graphics.fillRect(13, 13, 14, 36);
  graphics.fillStyle(0x67e8f9, 0.9);
  graphics.fillRect(16, 16, 8, 30);
  graphics.fillStyle(0xdce7ef, 1);
  graphics.fillRect(10, 7, 20, 3);
  graphics.fillRect(8, 10, 3, 6);
  graphics.fillRect(29, 10, 3, 6);
}

function drawNpc(graphics: PhaserTypes.GameObjects.Graphics): void {
  graphics.fillStyle(0x000000, 0.18);
  graphics.fillRect(2, 21, 12, 3);
  graphics.fillStyle(0x7256b8, 1);
  graphics.fillRect(4, 8, 8, 13);
  graphics.fillStyle(0xf0c9a0, 1);
  graphics.fillRect(5, 3, 6, 6);
  graphics.fillStyle(0x3c2f6b, 1);
  graphics.fillRect(4, 2, 8, 3);
  graphics.fillStyle(0xf2d16b, 1);
  graphics.fillRect(9, 13, 2, 2);
}

const CLASS_CLOAKS: Record<string, number> = {
  sage: 0x6d5bd0,
  warrior: 0xb64a3b,
  explorer: 0x3c8d69,
  scholar: 0x4574b8,
  inventor: 0xc27a35,
  strategist: 0x7d4cae,
  monk: 0xb59a45,
  chronomancer: 0x3a8fa8,
  bard: 0xb95a86,
  detective: 0x4c8b8b,
};

function drawPlayer(
  graphics: PhaserTypes.GameObjects.Graphics,
  direction: GameDirection,
  classId: string,
): void {
  const cloak = CLASS_CLOAKS[classId] ?? CLASS_CLOAKS.sage;
  graphics.fillStyle(0x000000, 0.2);
  graphics.fillRect(2, 21, 12, 3);
  graphics.fillStyle(cloak, 1);
  graphics.fillRect(4, 8, 8, 13);
  graphics.fillStyle(0xf0c9a0, 1);
  graphics.fillRect(5, 3, 6, 6);

  if (direction === "up") {
    graphics.fillStyle(0x3b2f52, 1);
    graphics.fillRect(4, 2, 8, 5);
  } else if (direction === "left" || direction === "right") {
    graphics.fillStyle(0x3b2f52, 1);
    graphics.fillRect(direction === "left" ? 4 : 6, 2, 6, 5);
    graphics.fillStyle(0x2b2338, 1);
    graphics.fillRect(direction === "left" ? 4 : 10, 5, 2, 2);
  } else {
    graphics.fillStyle(0x3b2f52, 1);
    graphics.fillRect(4, 1, 8, 4);
    graphics.fillStyle(0x2b2338, 1);
    graphics.fillRect(5, 5, 2, 2);
    graphics.fillRect(9, 5, 2, 2);
  }
}

function drawPet(graphics: PhaserTypes.GameObjects.Graphics, petId: string): void {
  const colors: Record<string, number> = {
    aetherion: 0x8b5cf6,
    celestia: 0x38bdf8,
    solvyr: 0xf97316,
    kaelith: 0x34d399,
  };
  const color = colors[petId] ?? 0x8b5cf6;
  graphics.fillStyle(0x000000, 0.18);
  graphics.fillRect(2, 12, 12, 2);
  graphics.fillStyle(color, 1);
  graphics.fillRect(4, 5, 8, 7);
  graphics.fillRect(2, 4, 3, 3);
  graphics.fillRect(11, 4, 3, 3);
  graphics.fillStyle(0xf2d16b, 1);
  graphics.fillRect(6, 6, 2, 2);
  graphics.fillRect(10, 6, 2, 2);
}

/**
 * Creates the browser-only top-down Phaser Scene.
 * Phaser is injected so no browser API is accessed during server rendering.
 */
export function createGameScene(
  Phaser: PhaserNamespace,
  options: GameSceneOptions,
): typeof Phaser.Scene {
  const { map, bridge, profile } = options;
  const { width, height, tileWidth, tileHeight } = map.metadata;
  const worldWidth = width * tileWidth;
  const worldHeight = height * tileHeight;
  const key = (name: string) => `${map.metadata.id}:${name}`;
  const definitions = Object.values(GAME_TILE_DEFINITIONS);
  const gidToDefinition = new Map(definitions.map((definition) => [definition.gid, definition]));

  class TopDownWorldScene extends Phaser.Scene {
    private textureKeys: string[] = [];
    private keys?: Record<string, PhaserTypes.Input.Keyboard.Key>;
    private blockers!: PhaserTypes.Physics.Arcade.StaticGroup;
    private interactiveObjects = new Map<string, GameObject>();
    private selectionVisuals = new Map<string, PhaserTypes.GameObjects.Graphics>();
    private player!: PhaserTypes.Physics.Arcade.Sprite;
    private pet!: PhaserTypes.GameObjects.Image;
    private direction: GameDirection = "down";
    private moving = false;
    private paused = false;
    private nearby: GameNearbyTarget | null = null;
    private lastStateAt = 0;
    private offCommand?: () => void;
    private cleanedUp = false;

    constructor() {
      super("top-down-world");
    }

    preload() {
      // Real tilesets are spritesheets. The procedural prototype has no image,
      // so it keeps using generated textures from `GAME_TILE_DEFINITIONS`.
      map.tilesets.forEach((tileset) => {
        if (!tileset.image) return;

        const textureKey = key(`tileset-${tileset.firstGid}`);
        if (this.textures.exists(textureKey)) return;

        this.load.spritesheet(textureKey, tileset.image, {
          frameWidth: tileset.tileWidth,
          frameHeight: tileset.tileHeight,
          margin: tileset.margin ?? 0,
          spacing: tileset.spacing ?? 0,
        });
        this.textureKeys.push(textureKey);
      });
    }

    create() {
      this.cameras.main.setBackgroundColor("#101827");
      this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);

      this.createTextures();
      this.createTerrain();
      this.createCollisions();
      this.createObjects();
      this.createPlayerAndPet();
      this.registerInput();

      bridge.emit({ type: "ready", payload: { mapId: map.metadata.id } });
      this.emitState();
    }

    update(time: number) {
      if (this.paused) {
        this.player.setVelocity(0, 0);
        this.moving = false;
        return;
      }

      const movement = this.readMovement();
      const magnitude = Math.hypot(movement.x, movement.y);

      if (magnitude > 0) {
        this.player.setVelocity(
          (movement.x / magnitude) * SPEED,
          (movement.y / magnitude) * SPEED,
        );
        this.direction = movement.direction;
        this.moving = true;
      } else {
        this.player.setVelocity(0, 0);
        this.moving = false;
      }

      const textureKey = key(`player-${this.direction}`);
      if (this.player.texture.key !== textureKey) this.player.setTexture(textureKey);
      this.player.setDepth(this.player.y);
      this.player.setAngle(this.moving && Math.floor(time / 130) % 2 === 0 ? -1 : 0);

      this.updatePet();
      this.updateNearby();

      if (this.keys?.interact && Phaser.Input.Keyboard.JustDown(this.keys.interact)) {
        if (this.nearby) this.interactWith(this.nearby.id);
      }

      if (time - this.lastStateAt >= STATE_INTERVAL) {
        this.emitState();
        this.lastStateAt = time;
      }
    }

    private makeTexture(
      name: string,
      width: number,
      height: number,
      draw: (graphics: PhaserTypes.GameObjects.Graphics) => void,
    ) {
      const textureKey = key(name);
      const graphics = this.add.graphics();
      draw(graphics);
      graphics.generateTexture(textureKey, width, height);
      graphics.destroy();
      this.textureKeys.push(textureKey);
    }

    private createTextures() {
      definitions.forEach((definition) => {
        this.makeTexture(`tile-${definition.gid}`, tileWidth, tileHeight, (graphics) => {
          drawTileTexture(graphics, definition);
        });
      });

      this.makeTexture("blocker", 16, 16, (graphics) => {
        graphics.fillStyle(0x000000, 0);
        graphics.fillRect(0, 0, 16, 16);
      });
      this.makeTexture("tree", 25, 28, (graphics) => drawTree(graphics, 0));
      this.makeTexture("flower", 8, 12, drawFlower);
      this.makeTexture("rock", 18, 12, drawRock);
      this.makeTexture("house", 48, 40, drawHouse);
      this.makeTexture("academy", 64, 56, drawAcademy);
      this.makeTexture("castle", 80, 64, drawCastle);
      this.makeTexture("portal", 40, 56, drawPortal);
      this.makeTexture("npc", 16, 24, drawNpc);
      this.makeTexture("player-down", 16, 24, (graphics) => drawPlayer(graphics, "down", profile.selectedClass));
      this.makeTexture("player-up", 16, 24, (graphics) => drawPlayer(graphics, "up", profile.selectedClass));
      this.makeTexture("player-left", 16, 24, (graphics) => drawPlayer(graphics, "left", profile.selectedClass));
      this.makeTexture("player-right", 16, 24, (graphics) => drawPlayer(graphics, "right", profile.selectedClass));
      this.makeTexture("pet", 16, 14, (graphics) => drawPet(graphics, profile.activePetId));
      this.makeTexture("portal-glow", 48, 48, (graphics) => {
        graphics.fillStyle(0x38bdf8, 0.18);
        graphics.fillCircle(24, 24, 22);
        graphics.fillStyle(0x67e8f9, 0.24);
        graphics.fillCircle(24, 24, 14);
      });
      this.makeTexture("water-shimmer", 16, 4, (graphics) => {
        graphics.fillStyle(0xbae6fd, 0.65);
        graphics.fillRect(2, 1, 7, 1);
        graphics.fillRect(10, 2, 4, 1);
      });
    }

    private tilesetForGid(gid: number) {
      let match: GameMapFixture["tilesets"][number] | undefined;
      map.tilesets.forEach((tileset) => {
        if (!tileset.image) return;
        if (gid < tileset.firstGid || gid >= tileset.firstGid + tileset.tileCount) return;
        if (!match || tileset.firstGid > match.firstGid) match = tileset;
      });
      return match;
    }

    private createTerrain() {
      map.tileLayers.forEach((layer, layerIndex) => {
        if (!layer.visible) return;

        layer.data.forEach((rowData, row) => {
          rowData.forEach((gid, col) => {
            // Tiled uses 0 for an empty cell.
            if (!Number.isFinite(gid) || gid <= 0) return;

            const x = col * tileWidth + tileWidth / 2;
            const y = row * tileHeight + tileHeight / 2;
            const tileset = this.tilesetForGid(gid);

            if (tileset) {
              const textureKey = key(`tileset-${tileset.firstGid}`);
              if (this.textures.exists(textureKey)) {
                this.add
                  .image(x, y, textureKey, gid - tileset.firstGid)
                  .setDepth(-100 + layerIndex)
                  .setAlpha(layer.opacity);
                return;
              }
            }

            const definition = gidToDefinition.get(gid) ?? definitions[0];
            this.add
              .image(x, y, key(`tile-${definition.gid}`))
              .setDepth(-100 + layerIndex)
              .setAlpha(layer.opacity);
          });
        });
      });

      // Subtle shimmer on a sample of walk-blocking water tiles. The generated
      // map has water in several places, so the cells are read from collision
      // data instead of assuming a single hard-coded row.
      const waterCells: Array<[number, number]> = [];
      map.collision.data.forEach((rowData, row) => {
        rowData.forEach((solid, col) => {
          if (solid) waterCells.push([col, row]);
        });
      });
      waterCells
        .filter((_, index) => index % 8 === 0)
        .slice(0, 14)
        .forEach(([col, row], index) => {
          const shimmer = this.add
            .image(
              col * tileWidth + tileWidth / 2,
              row * tileHeight + tileHeight / 2 + (index % 2),
              key("water-shimmer"),
            )
            .setAlpha(0.45)
            .setDepth(-90);
          this.tweens.add({
            targets: shimmer,
            alpha: { from: 0.2, to: 0.8 },
            duration: 900 + index * 70,
            yoyo: true,
            repeat: -1,
          });
        });
    }

    private addBlocker(centerX: number, centerY: number, width: number, height: number) {
      const blocker = this.blockers.create(centerX, centerY, key("blocker")) as PhaserTypes.Physics.Arcade.Sprite;
      blocker.setVisible(false);
      blocker.setDisplaySize(width, height);
      blocker.refreshBody();
      return blocker;
    }

    private createCollisions() {
      this.blockers = this.physics.add.staticGroup();

      map.collision.data.forEach((rowData, row) => {
        rowData.forEach((solid, col) => {
          if (!solid) return;
          this.addBlocker(
            col * tileWidth + tileWidth / 2,
            row * tileHeight + tileHeight / 2,
            tileWidth,
            tileHeight,
          );
        });
      });

      map.objectLayers.forEach((layer) => {
        layer.objects.forEach((object) => {
          if (!object.properties.solid) return;
          this.addBlocker(
            object.x + object.width / 2,
            object.y + object.height / 2,
            object.width,
            object.height,
          );
        });
      });
    }

    private objectTextureKey(object: GameObject): string {
      if (object.type === "decoration") {
        const variant = object.properties.variant ?? 0;
        return key(variant === 1 ? "flower" : variant === 2 ? "rock" : "tree");
      }
      if (object.type === "structure") {
        const variant = object.properties.variant ?? 0;
        return key(variant === 1 ? "academy" : variant === 2 ? "castle" : "house");
      }
      if (object.type === "kingdom-entrance") return key("portal");
      if (object.type === "npc") return key("npc");
      return key("pet");
    }

    private fitObjectImage(image: PhaserTypes.GameObjects.Image, object: GameObject) {
      // Preserve the artwork's aspect ratio inside the declared footprint.
      // This lets large structures use the same placeholder art without the
      // non-uniform stretching that a raw setDisplaySize would cause.
      const source = this.textures.get(image.texture.key).getSourceImage() as
        | HTMLImageElement
        | HTMLCanvasElement;
      if (!source.width || !source.height) return;

      const scale = Math.min(object.width / source.width, object.height / source.height);
      image.setDisplaySize(source.width * scale, source.height * scale);
    }

    private createObjects() {
      map.objectLayers.forEach((layer) => {
        layer.objects.forEach((object) => {
          if (object.type === "player-spawn" || object.type === "pet-spawn") return;

          const centerX = object.x + object.width / 2;
          const feetY = object.y + object.height;
          const image = this.add
            .image(centerX, feetY, this.objectTextureKey(object))
            .setOrigin(0.5, 1)
            .setDepth(feetY);

          this.fitObjectImage(image, object);

          if (object.type === "decoration" && object.properties.variant === 1) {
            this.tweens.add({
              targets: image,
              angle: { from: -3, to: 3 },
              duration: 1400 + (object.x % 5) * 90,
              yoyo: true,
              repeat: -1,
            });
          }

          if (object.type === "kingdom-entrance") {
            const glow = this.add
              .image(centerX, feetY - 24, key("portal-glow"))
              .setDepth(feetY - 1)
              .setAlpha(0.65);
            this.tweens.add({
              targets: glow,
              scale: { from: 0.9, to: 1.12 },
              alpha: { from: 0.4, to: 0.75 },
              duration: 1000,
              yoyo: true,
              repeat: -1,
            });

            const label = this.add
              .text(centerX, feetY - object.height - 8, object.name.toUpperCase(), {
                fontFamily: "monospace",
                fontSize: "8px",
                color: "#fde68a",
                backgroundColor: "#0b0f19dd",
                padding: { x: 3, y: 2 },
              })
              .setOrigin(0.5, 1)
              .setDepth(feetY + 1);
            label.setScale(1 / 2);
          }

          if (object.type === "npc") {
            const marker = this.add
              .text(centerX, feetY - object.height - 4, "!", {
                fontFamily: "monospace",
                fontSize: "12px",
                color: "#fde68a",
              })
              .setOrigin(0.5, 1)
              .setDepth(feetY + 1);
            this.tweens.add({
              targets: marker,
              y: marker.y - 4,
              duration: 700,
              yoyo: true,
              repeat: -1,
            });
          }

          if (object.type === "kingdom-entrance" || object.type === "npc") {
            this.interactiveObjects.set(object.id, object);
            image.setInteractive({ useHandCursor: true });
            image.on("pointerdown", () => this.select(object.id));

            const ring = this.add.graphics().setDepth(feetY + 2).setVisible(false);
            ring.lineStyle(2, 0xffd166, 0.95);
            ring.strokeRect(
              centerX - object.width / 2 - 3,
              feetY - object.height - 3,
              object.width + 6,
              object.height + 6,
            );
            this.selectionVisuals.set(object.id, ring);
          }
        });
      });
    }

    private findObject(type: GameObject["type"]): GameObject | undefined {
      for (const layer of map.objectLayers) {
        const found = layer.objects.find((object) => object.type === type);
        if (found) return found;
      }
      return undefined;
    }

    private createPlayerAndPet() {
      const spawn = this.findObject("player-spawn");
      const spawnX = spawn ? spawn.x + spawn.width / 2 : worldWidth / 2;
      const spawnY = spawn ? spawn.y + spawn.height : worldHeight / 2;

      this.player = this.physics.add.sprite(spawnX, spawnY, key("player-down"));
      this.player.setOrigin(0.5, 1);
      this.player.setCollideWorldBounds(true);
      this.player.setDepth(spawnY);
      const body = this.player.body as PhaserTypes.Physics.Arcade.Body;
      body.setSize(12, 9, true);
      body.setOffset(2, 10);
      this.physics.add.collider(this.player, this.blockers);

      this.pet = this.add
        .image(spawnX - 14, spawnY + 2, key("pet"))
        .setOrigin(0.5, 1)
        .setDepth(spawnY + 1);

      this.cameras.main.setZoom(2);
      this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    }

    private registerInput() {
      this.input.setDefaultCursor("default");
      this.input.setTopOnly(true);
      this.keys = this.input.keyboard?.addKeys({
        up: "W",
        down: "S",
        left: "A",
        right: "D",
        arrowUp: Phaser.Input.Keyboard.KeyCodes.UP,
        arrowDown: Phaser.Input.Keyboard.KeyCodes.DOWN,
        arrowLeft: Phaser.Input.Keyboard.KeyCodes.LEFT,
        arrowRight: Phaser.Input.Keyboard.KeyCodes.RIGHT,
        interact: "E",
      }) as Record<string, PhaserTypes.Input.Keyboard.Key> | undefined;

      this.input.keyboard?.addCapture([
        Phaser.Input.Keyboard.KeyCodes.UP,
        Phaser.Input.Keyboard.KeyCodes.DOWN,
        Phaser.Input.Keyboard.KeyCodes.LEFT,
        Phaser.Input.Keyboard.KeyCodes.RIGHT,
        Phaser.Input.Keyboard.KeyCodes.E,
      ]);

      this.input.on(Phaser.Input.Events.POINTER_WHEEL, this.onWheel, this);
      this.scale.on(Phaser.Scale.Events.RESIZE, this.onResize, this);
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
      this.events.once(Phaser.Scenes.Events.DESTROY, this.cleanup, this);
      this.offCommand = bridge.on("command", (event) => this.onCommand(event));
    }

    private readMovement(): MovementInput {
      const keys = this.keys;
      if (!keys) return { x: 0, y: 0, direction: this.direction };

      let x = 0;
      let y = 0;
      let direction: GameDirection = this.direction;

      if (keys.left?.isDown || keys.arrowLeft?.isDown) {
        x = -1;
        direction = "left";
      } else if (keys.right?.isDown || keys.arrowRight?.isDown) {
        x = 1;
        direction = "right";
      }

      if (keys.up?.isDown || keys.arrowUp?.isDown) {
        y = -1;
        direction = "up";
      } else if (keys.down?.isDown || keys.arrowDown?.isDown) {
        y = 1;
        direction = "down";
      }

      return { x, y, direction };
    }

    private updatePet() {
      const offsetX = this.direction === "left" ? 14 : this.direction === "right" ? -14 : -9;
      const targetX = this.player.x + offsetX;
      const targetY = this.player.y + 3;
      this.pet.x += (targetX - this.pet.x) * 0.08;
      this.pet.y += (targetY - this.pet.y) * 0.08;
      this.pet.setDepth(this.pet.y + 1);
      this.pet.setFlipX(this.direction === "left");
    }

    private toNearby(object: GameObject): GameNearbyTarget {
      return {
        id: object.id,
        name: object.name,
        type: object.type,
        prompt: object.properties.prompt ?? `Interact with ${object.name}`,
      };
    }

    private toSelected(object: GameObject): GameSelectedTarget {
      return {
        ...this.toNearby(object),
        kingdomRef: object.properties.kingdomRef,
        checkpointRef: object.properties.checkpointRef,
      };
    }

    private findNearestInteractive(): GameNearbyTarget | null {
      let nearest: GameObject | null = null;
      let nearestDistance = Number.POSITIVE_INFINITY;

      this.interactiveObjects.forEach((object) => {
        const distance = Phaser.Math.Distance.Between(
          this.player.x,
          this.player.y,
          object.x + object.width / 2,
          object.y + object.height,
        );
        if (distance <= INTERACTION_RADIUS && distance < nearestDistance) {
          nearest = object;
          nearestDistance = distance;
        }
      });

      return nearest ? this.toNearby(nearest) : null;
    }

    private updateNearby() {
      const candidate = this.findNearestInteractive();
      const changed =
        candidate?.id !== this.nearby?.id || candidate?.prompt !== this.nearby?.prompt;
      if (!changed) return;

      this.nearby = candidate;
      bridge.emit({ type: "nearby", payload: candidate });
    }

    private select(id: string) {
      const object = this.interactiveObjects.get(id);
      if (!object) return;

      this.selectionVisuals.forEach((ring, ringId) => {
        this.tweens.killTweensOf(ring);
        ring.setVisible(ringId === id);
      });

      const ring = this.selectionVisuals.get(id);
      if (ring) {
        ring.setAlpha(1);
        this.tweens.add({
          targets: ring,
          alpha: { from: 1, to: 0.35 },
          duration: 650,
          yoyo: true,
          repeat: -1,
        });
      }

      bridge.emit({ type: "selected", payload: this.toSelected(object) });
    }

    private interactWith(id: string) {
      const object = this.interactiveObjects.get(id);
      if (!object) return;
      this.select(id);
      bridge.emit({ type: "interact", payload: this.toSelected(object) });
    }

    private clearSelection() {
      this.selectionVisuals.forEach((ring) => {
        this.tweens.killTweensOf(ring);
        ring.setVisible(false);
      });
      bridge.emit({ type: "selected", payload: null });
    }

    private onWheel(
      pointer: PhaserTypes.Input.Pointer,
      _objects: PhaserTypes.GameObjects.GameObject[],
      _deltaX: number,
      deltaY: number,
    ) {
      const camera = this.cameras.main;
      const nextZoom = Phaser.Math.Clamp(
        camera.zoom * (deltaY > 0 ? 0.9 : 1.1),
        MIN_ZOOM,
        MAX_ZOOM,
      );
      if (nextZoom === camera.zoom) return;

      const before = camera.getWorldPoint(pointer.x, pointer.y);
      camera.setZoom(nextZoom);
      const after = camera.getWorldPoint(pointer.x, pointer.y);
      camera.scrollX += before.x - after.x;
      camera.scrollY += before.y - after.y;
    }

    private onResize(size: PhaserTypes.Structs.Size) {
      this.cameras.main.setSize(size.width, size.height);
    }

    private onCommand(event: GameEvent) {
      if (event.type !== "command") return;

      if (event.payload.type === "setPaused") {
        this.paused = event.payload.paused;
        if (this.paused) {
          this.player?.setVelocity(0, 0);
          this.physics.world.pause();
        } else {
          this.physics.world.resume();
        }
      } else if (event.payload.type === "clearSelection") {
        this.clearSelection();
      }
    }

    private emitState() {
      const state: GameState = {
        mapId: map.metadata.id,
        player: {
          x: Math.round(this.player?.x ?? 0),
          y: Math.round(this.player?.y ?? 0),
          direction: this.direction,
          moving: this.moving,
        },
        nearby: this.nearby,
        paused: this.paused,
      };
      bridge.emit({ type: "state", payload: state });
    }

    private cleanup() {
      if (this.cleanedUp) return;
      this.cleanedUp = true;

      this.offCommand?.();
      this.input.off(Phaser.Input.Events.POINTER_WHEEL, this.onWheel, this);
      this.scale.off(Phaser.Scale.Events.RESIZE, this.onResize, this);
      this.tweens.killAll();
      this.physics.world.resume();
      this.input.setDefaultCursor("default");
      this.textureKeys.forEach((textureKey) => {
        if (this.textures.exists(textureKey)) this.textures.remove(textureKey);
      });
      this.textureKeys = [];
    }
  }

  return TopDownWorldScene;
}
