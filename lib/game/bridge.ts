/**
 * Typed React <-> Phaser bridge.
 *
 * Phaser emits game state and interaction events. React emits commands such as
 * pause/resume when an in-game overlay opens. The bridge is framework-neutral
 * and touches no browser API at import time, so it is safe in the server graph.
 */

export type GameDirection = "up" | "down" | "left" | "right" | "idle";

export interface GameNearbyTarget {
  id: string;
  name: string;
  type: string;
  prompt: string;
}

export interface GameSelectedTarget extends GameNearbyTarget {
  kingdomRef?: string;
  checkpointRef?: string;
}

export interface GameState {
  mapId: string;
  player: {
    x: number;
    y: number;
    direction: GameDirection;
    moving: boolean;
  };
  nearby: GameNearbyTarget | null;
  paused: boolean;
}

export type GameCommand =
  | { type: "setPaused"; paused: boolean }
  | { type: "clearSelection" };

export type GameEvent =
  | { type: "ready"; payload: { mapId: string } }
  | { type: "state"; payload: GameState }
  | { type: "nearby"; payload: GameNearbyTarget | null }
  | { type: "selected"; payload: GameSelectedTarget | null }
  | { type: "interact"; payload: GameSelectedTarget }
  | { type: "command"; payload: GameCommand };

type GameEventHandler = (event: GameEvent) => void;

export class GameEventBridge {
  private readonly listeners = new Map<GameEvent["type"], Set<GameEventHandler>>();

  emit(event: GameEvent): void {
    const handlers = this.listeners.get(event.type);
    if (!handlers) return;

    handlers.forEach((handler) => handler(event));
  }

  on<T extends GameEvent["type"]>(
    type: T,
    handler: (event: Extract<GameEvent, { type: T }>) => void,
  ): () => void {
    const handlers = this.listeners.get(type) ?? new Set<GameEventHandler>();
    const wrapped = handler as GameEventHandler;
    handlers.add(wrapped);
    this.listeners.set(type, handlers);

    return () => {
      handlers.delete(wrapped);
      if (handlers.size === 0) this.listeners.delete(type);
    };
  }

  emitCommand(command: GameCommand): void {
    this.emit({ type: "command", payload: command });
  }
}
