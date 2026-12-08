"use client";

import { useEffect, useRef } from "react";
import { createGameScene } from "@/lib/game/create-game-scene";
import type { GameEventBridge } from "@/lib/game/bridge";
import type { GameMapFixture } from "@/lib/game/types";
import type { PlayerProfile } from "@/lib/types";

type PhaserNamespace = typeof import("phaser");

interface GameCanvasProps {
  map: GameMapFixture;
  bridge: GameEventBridge;
  profile: Pick<PlayerProfile, "name" | "level" | "selectedClass" | "activePetId">;
}

export function GameCanvas({ map, bridge, profile }: GameCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);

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

      const SceneClass = createGameScene(Phaser, { map, bridge, profile });

      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: host,
        width: host.clientWidth || 960,
        height: host.clientHeight || 640,
        backgroundColor: "#101827",
        physics: {
          default: "arcade",
          arcade: { gravity: { x: 0, y: 0 }, debug: false },
        },
        scale: {
          mode: Phaser.Scale.RESIZE,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        render: {
          pixelArt: true,
          antialias: false,
          roundPixels: true,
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
  }, [map, bridge, profile]);

  return (
    <div
      ref={hostRef}
      className="game-canvas absolute inset-0"
      role="img"
      aria-label="Top-down pixel-art game world with grass, a river, a bridge, trees, structures, an NPC and an Arrays Kingdom entrance"
    />
  );
}
