/**
 * @deprecated SUPERSEDED by `lib/game/create-game-scene.ts` in Checkpoint 3.2.
 * This isometric renderer is retained for reference only and is not mounted.
 */
import type * as PhaserTypes from "phaser";
import type {
  WorldDecoration,
  WorldInteractiveObject,
  WorldMapFixture,
  WorldTileType,
} from "./types";

type PhaserNamespace = typeof import("phaser");

const GROUND_DEPTH = -1000;
const MIN_ZOOM = 0.65;
const MAX_ZOOM = 2.2;
const DRAG_THRESHOLD = 6;

interface PointLike {
  x: number;
  y: number;
}

function diamondPoints(x: number, y: number, halfWidth: number, halfHeight: number): PointLike[] {
  return [
    { x, y: y - halfHeight },
    { x: x + halfWidth, y },
    { x, y: y + halfHeight },
    { x: x - halfWidth, y },
  ];
}

/**
 * Creates the browser-only Phaser Scene class for the prototype.
 * The Phaser namespace is injected so no browser API is touched during SSR.
 */
export function createWorldScene(
  Phaser: PhaserNamespace,
  map: WorldMapFixture,
  onSelectEntrance: (object: WorldInteractiveObject) => void,
): typeof Phaser.Scene {
  const { width, height, tileWidth, tileHeight } = map.metadata;
  const halfWidth = tileWidth / 2;
  const halfHeight = tileHeight / 2;
  const padding = 96;
  const worldWidth = (width + height) * halfWidth + padding * 2;
  const worldHeight = (width + height) * halfHeight + padding * 2 + 80;
  const originX = height * halfWidth + padding;
  const originY = padding + 40;

  class PrototypeWorldScene extends Phaser.Scene {
    private interactiveObjects = new Map<string, WorldInteractiveObject>();
    private selectionRings = new Map<string, PhaserTypes.GameObjects.Graphics>();
    private selectionTweens = new Map<string, PhaserTypes.Tweens.Tween>();
    private selectedId: string | null = null;
    private dragOrigin: PointLike | null = null;
    private dragDistance = 0;
    private cleanedUp = false;

    constructor() {
      super("prototype-world");
    }

    create() {
      this.cameras.main.setBackgroundColor("#0b1320");
      this.cameras.main.setBounds(0, 0, worldWidth, worldHeight);

      const initialZoom = Phaser.Math.Clamp(
        Math.min(this.scale.width / worldWidth, this.scale.height / worldHeight) * 1.15,
        MIN_ZOOM,
        1,
      );
      this.cameras.main.setZoom(initialZoom);
      this.cameras.main.centerOn(worldWidth / 2, worldHeight / 2);

      this.drawTerrain();
      this.createObjects();
      this.registerInput();
    }

    private isoToScreen(col: number, row: number): PointLike {
      return {
        x: (col - row) * halfWidth + originX,
        y: (col + row) * halfHeight + originY,
      };
    }

    private depthFor(col: number, row: number): number {
      return this.isoToScreen(col, row).y + col * 0.01;
    }

    private drawTerrain() {
      const ground = this.add.graphics();
      ground.setDepth(GROUND_DEPTH);

      for (const layer of map.terrain.layers) {
        if (!layer.visible) continue;

        layer.data.forEach((rowData, row) => {
          rowData.forEach((tile, col) => {
            this.drawTile(ground, tile, col, row, layer.opacity);
          });
        });
      }
    }

    private drawTile(
      graphics: PhaserTypes.GameObjects.Graphics,
      tile: WorldTileType,
      col: number,
      row: number,
      opacity: number,
    ) {
      const { x, y } = this.isoToScreen(col, row);
      const definition = map.tileset[tile];
      const points = diamondPoints(x, y, halfWidth, halfHeight);

      if (tile === "bridge") {
        const underside = diamondPoints(x, y + 8, halfWidth, halfHeight);
        graphics.fillStyle(0x4f3322, opacity);
        graphics.fillPoints(underside, true);
      }

      graphics.fillStyle(definition.fill, opacity);
      graphics.fillPoints(points, true);
      graphics.lineStyle(1, definition.outline, 0.55 * opacity);
      graphics.strokePoints(points, true);

      if (tile === "grass" || tile === "grassAlt") {
        graphics.lineStyle(1, 0x8fce8f, 0.35 * opacity);
        graphics.lineBetween(x - 9, y + 3, x - 5, y - 2);
        graphics.lineBetween(x + 6, y + 3, x + 10, y - 2);
      } else if (tile === "water") {
        graphics.lineStyle(1, 0x9ad8f2, 0.38 * opacity);
        graphics.lineBetween(x - 12, y - 1, x - 4, y - 4);
        graphics.lineBetween(x + 2, y + 3, x + 11, y);
      } else if (tile === "path") {
        graphics.fillStyle(0xd8c39a, 0.45 * opacity);
        graphics.fillCircle(x - 7, y, 1.5);
        graphics.fillCircle(x + 6, y + 3, 1.5);
      } else if (tile === "bridge") {
        graphics.lineStyle(2, 0xc9a06a, 0.9 * opacity);
        for (let offset = -2; offset <= 2; offset += 1) {
          graphics.lineBetween(x - 17, y + offset * 6, x + 17, y + offset * 6);
        }
        graphics.lineStyle(3, 0xb98b54, opacity);
        graphics.lineBetween(x - 25, y - 7, x - 25, y + 7);
        graphics.lineBetween(x + 25, y - 7, x + 25, y + 7);
      }
    }

    private createObjects() {
      map.decorations.forEach((decoration) => this.createDecoration(decoration));
      map.interactives.forEach((interactive) => this.createEntrance(interactive));
    }

    private createDecoration(decoration: WorldDecoration) {
      const { x, y } = this.isoToScreen(decoration.col, decoration.row);
      const container = this.add.container(x, y);
      const graphics = this.add.graphics();

      if (decoration.kind === "tree") {
        this.drawTree(graphics, decoration.variant ?? 0);
      } else if (decoration.kind === "rock") {
        this.drawRock(graphics, decoration.variant ?? 0);
      } else {
        this.drawWatchtower(graphics);
      }

      container.add(graphics);
      container.setDepth(this.depthFor(decoration.col, decoration.row));
    }

    private drawTree(graphics: PhaserTypes.GameObjects.Graphics, variant: number) {
      const canopyColors = [0x2f7d4f, 0x3f8f5b, 0x256a45];
      const canopy = canopyColors[variant % canopyColors.length];

      graphics.fillStyle(0x000000, 0.18);
      graphics.fillEllipse(0, 3, 34, 12);
      graphics.fillStyle(0x6b4a2f, 1);
      graphics.fillRoundedRect(-5, -22, 10, 21, 3);
      graphics.fillStyle(canopy, 1);
      graphics.fillCircle(-11, -31, 13);
      graphics.fillCircle(11, -31, 13);
      graphics.fillCircle(0, -43, 15);
      graphics.fillStyle(0x7ac886, 0.45);
      graphics.fillCircle(-6, -39, 7);
    }

    private drawRock(graphics: PhaserTypes.GameObjects.Graphics, variant: number) {
      graphics.fillStyle(0x000000, 0.18);
      graphics.fillEllipse(0, 3, 32, 11);
      graphics.fillStyle(variant % 2 === 0 ? 0x8b98a5 : 0x7f8d99, 1);
      graphics.fillPoints(
        [
          { x: -15, y: 2 },
          { x: -9, y: -15 },
          { x: 4, y: -20 },
          { x: 15, y: -4 },
          { x: 11, y: 3 },
        ],
        true,
      );
      graphics.fillStyle(0xb8c3cc, 0.65);
      graphics.fillPoints(
        [
          { x: -9, y: -15 },
          { x: 4, y: -20 },
          { x: 1, y: -8 },
          { x: -11, y: -5 },
        ],
        true,
      );
    }

    private drawWatchtower(graphics: PhaserTypes.GameObjects.Graphics) {
      graphics.fillStyle(0x000000, 0.22);
      graphics.fillEllipse(0, 3, 60, 20);

      const walls = [
        { x: -24, y: -6 },
        { x: -20, y: -48 },
        { x: 20, y: -48 },
        { x: 24, y: -6 },
      ];
      graphics.fillStyle(0xd8c9a5, 1);
      graphics.fillPoints(walls, true);
      graphics.lineStyle(1, 0x7c6b50, 0.8);
      graphics.strokePoints(walls, true);

      graphics.fillStyle(0xd8c9a5, 1);
      [-22, -11, 0, 11].forEach((offset) => {
        graphics.fillRect(offset, -55, 8, 9);
      });

      graphics.fillStyle(0x8c3f3f, 1);
      graphics.fillTriangle(-30, -47, 0, -76, 30, -47);
      graphics.fillStyle(0xa94f4f, 0.8);
      graphics.fillTriangle(-23, -48, 0, -67, 23, -48);

      graphics.fillStyle(0x5b3a26, 1);
      graphics.fillRoundedRect(-7, -22, 14, 16, 6);
      graphics.fillStyle(0xffd27f, 0.9);
      graphics.fillRect(-3, -18, 2, 3);
      graphics.fillRect(2, -18, 2, 3);
    }

    private createEntrance(object: WorldInteractiveObject) {
      const { x, y } = this.isoToScreen(object.col, object.row);
      const container = this.add.container(x, y);
      const graphics = this.add.graphics();

      graphics.fillStyle(0x38bdf8, 0.16);
      graphics.fillEllipse(0, -12, 48, 34);
      graphics.fillStyle(0x000000, 0.24);
      graphics.fillEllipse(0, 5, 46, 16);

      graphics.fillStyle(0x9aa7b4, 1);
      graphics.fillRoundedRect(-18, -42, 10, 42, 3);
      graphics.fillRoundedRect(8, -42, 10, 42, 3);
      graphics.fillStyle(0xb8c4cf, 1);
      graphics.fillRoundedRect(-22, -48, 44, 10, 3);
      graphics.fillStyle(0x0ea5e9, 0.75);
      graphics.fillEllipse(0, -20, 20, 36);
      graphics.fillStyle(0x67e8f9, 0.85);
      graphics.fillEllipse(0, -20, 10, 24);

      const archPoints = Array.from({ length: 13 }, (_, index) => {
        const angle = Math.PI + (Math.PI * index) / 12;
        return { x: Math.cos(angle) * 17, y: -18 + Math.sin(angle) * 17 };
      });
      graphics.lineStyle(5, 0xdce7ef, 1);
      graphics.strokePoints(archPoints, false);

      const hoverRing = this.add.graphics();
      hoverRing.lineStyle(2, 0x7dd3fc, 0.9);
      hoverRing.strokePoints(diamondPoints(0, 0, halfWidth, halfHeight), true);
      hoverRing.setVisible(false);

      const selectionRing = this.add.graphics();
      selectionRing.lineStyle(3, 0xffc857, 1);
      selectionRing.strokePoints(diamondPoints(0, 0, halfWidth, halfHeight), true);
      selectionRing.setVisible(false);

      const label = this.add.text(0, -74, object.name.toUpperCase(), {
        fontFamily: "Georgia, serif",
        fontSize: "12px",
        color: "#fde68a",
        backgroundColor: "#0b0f19dd",
        padding: { x: 6, y: 3 },
      });
      label.setOrigin(0.5);

      container.add([graphics, hoverRing, selectionRing, label]);
      container.setDepth(this.depthFor(object.col, object.row));
      container.setData("interactiveId", object.id);
      container.setInteractive(
        new Phaser.Geom.Rectangle(-halfWidth, -80, tileWidth, tileHeight + 96),
        Phaser.Geom.Rectangle.Contains,
      );
      container.on("pointerover", () => {
        hoverRing.setVisible(true);
        this.input.setDefaultCursor("pointer");
      });
      container.on("pointerout", () => {
        hoverRing.setVisible(false);
        this.input.setDefaultCursor("grab");
      });

      this.interactiveObjects.set(object.id, object);
      this.selectionRings.set(object.id, selectionRing);
    }

    private registerInput() {
      this.input.setDefaultCursor("grab");
      this.input.on(Phaser.Input.Events.POINTER_DOWN, this.onPointerDown, this);
      this.input.on(Phaser.Input.Events.POINTER_MOVE, this.onPointerMove, this);
      this.input.on(Phaser.Input.Events.POINTER_UP, this.onPointerUp, this);
      this.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.onPointerUpOutside, this);
      this.input.on(Phaser.Input.Events.POINTER_WHEEL, this.onWheel, this);
      this.scale.on(Phaser.Scale.Events.RESIZE, this.onResize, this);
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
      this.events.once(Phaser.Scenes.Events.DESTROY, this.cleanup, this);
    }

    private onPointerDown(pointer: PhaserTypes.Input.Pointer) {
      this.dragOrigin = { x: pointer.x, y: pointer.y };
      this.dragDistance = 0;
      this.input.setDefaultCursor("grabbing");
    }

    private onPointerMove(pointer: PhaserTypes.Input.Pointer) {
      if (!this.dragOrigin || !pointer.isDown) return;

      const deltaX = pointer.x - this.dragOrigin.x;
      const deltaY = pointer.y - this.dragOrigin.y;
      this.dragDistance += Math.abs(deltaX) + Math.abs(deltaY);

      const camera = this.cameras.main;
      camera.scrollX -= deltaX / camera.zoom;
      camera.scrollY -= deltaY / camera.zoom;
      this.dragOrigin = { x: pointer.x, y: pointer.y };
    }

    private onPointerUp(pointer: PhaserTypes.Input.Pointer) {
      const wasClick = this.dragDistance < DRAG_THRESHOLD;
      this.onPointerUpOutside();

      if (!wasClick) return;

      const hits = this.input.hitTestPointer(pointer);
      const entranceHit = hits.find((gameObject) => {
        const id = gameObject.getData("interactiveId");
        return typeof id === "string" && this.interactiveObjects.has(id);
      });

      if (entranceHit) {
        this.selectEntrance(entranceHit.getData("interactiveId") as string);
      }
    }

    private onPointerUpOutside() {
      this.dragOrigin = null;
      this.input.setDefaultCursor("grab");
    }

    private onWheel(
      pointer: PhaserTypes.Input.Pointer,
      _gameObjects: PhaserTypes.GameObjects.GameObject[],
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

      const worldBefore = camera.getWorldPoint(pointer.x, pointer.y);
      camera.setZoom(nextZoom);
      const worldAfter = camera.getWorldPoint(pointer.x, pointer.y);
      camera.scrollX += worldBefore.x - worldAfter.x;
      camera.scrollY += worldBefore.y - worldAfter.y;
    }

    private onResize(size: PhaserTypes.Structs.Size) {
      this.cameras.main.setSize(size.width, size.height);
    }

    private selectEntrance(id: string) {
      const previousId = this.selectedId;
      if (previousId && previousId !== id) {
        this.selectionRings.get(previousId)?.setVisible(false);
        this.selectionTweens.get(previousId)?.stop();
        this.selectionTweens.delete(previousId);
      }

      const ring = this.selectionRings.get(id);
      if (!ring) return;

      this.selectedId = id;
      ring.setVisible(true);
      ring.setAlpha(1);

      if (!this.selectionTweens.has(id)) {
        this.selectionTweens.set(
          id,
          this.tweens.add({
            targets: ring,
            alpha: { from: 1, to: 0.35 },
            duration: 700,
            yoyo: true,
            repeat: -1,
          }),
        );
      }

      const object = this.interactiveObjects.get(id);
      if (object) onSelectEntrance(object);
    }

    private cleanup() {
      if (this.cleanedUp) return;
      this.cleanedUp = true;

      this.input.off(Phaser.Input.Events.POINTER_DOWN, this.onPointerDown, this);
      this.input.off(Phaser.Input.Events.POINTER_MOVE, this.onPointerMove, this);
      this.input.off(Phaser.Input.Events.POINTER_UP, this.onPointerUp, this);
      this.input.off(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.onPointerUpOutside, this);
      this.input.off(Phaser.Input.Events.POINTER_WHEEL, this.onWheel, this);
      this.scale.off(Phaser.Scale.Events.RESIZE, this.onResize, this);

      this.selectionTweens.forEach((tween) => tween.stop());
      this.selectionTweens.clear();
      this.tweens.killAll();
      this.input.setDefaultCursor("default");
    }
  }

  return PrototypeWorldScene;
}
