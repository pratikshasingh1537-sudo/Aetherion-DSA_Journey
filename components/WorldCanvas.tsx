"use client";

/**
 * @deprecated SUPERSEDED by `components/GameCanvas.tsx` in Checkpoint 3.2.
 * This isometric canvas host is retained for reference only.
 */
import { useEffect, useRef } from "react";
import { createWorldScene } from "@/lib/world/create-world-scene";
import type {
  WorldInteractiveObject,
  WorldMapFixture,
} from "@/lib/world/types";

type PhaserNamespace = typeof import("phaser");

interface WorldCanvasProps {
  map: WorldMapFixture;
  onSelect: (object: WorldInteractiveObject) => void;
}

export function WorldCanvas({ map, onSelect }: WorldCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    let cancelled = false;
    let game: import("phaser").Game | undefined;
    let resizeObserver: ResizeObserver | undefined;

    async function boot() {
      const host = hostRef.current;
      if (cancelled || !host || typeof window === "undefined") return;

      const phaserModule = await import("phaser");
      if (cancelled || !hostRef.current) return;

      const Phaser = (
        (phaserModule as { default?: PhaserNamespace }).default ?? phaserModule
      ) as PhaserNamespace;

      const SceneClass = createWorldScene(Phaser, map, (object) => {
        onSelectRef.current(object);
      });

      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: host,
        width: host.clientWidth || 800,
        height: host.clientHeight || 520,
        backgroundColor: "#0b1320",
        scale: {
          mode: Phaser.Scale.RESIZE,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        render: {
          antialias: true,
          pixelArt: false,
        },
        scene: [SceneClass],
      });

      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver((entries) => {
          const bounds = entries[0]?.contentRect;
          if (!bounds || !game) return;

          const nextWidth = Math.floor(bounds.width);
          const nextHeight = Math.floor(bounds.height);
          if (nextWidth > 0 && nextHeight > 0) {
            game.scale.resize(nextWidth, nextHeight);
          }
        });
        resizeObserver.observe(host);
      }
    }

    void boot();

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      game?.destroy(true);
      game = undefined;
    };
  }, [map]);

  return (
    <div
      ref={hostRef}
      className="absolute inset-0"
      role="img"
      aria-label="Isometric prototype world with grass, a river, a bridge, trees, rocks, a watchtower and an Arrays Kingdom entrance"
    />
  );
}
