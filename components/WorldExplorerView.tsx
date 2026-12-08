"use client";

/**
 * @deprecated SUPERSEDED by `components/GameShell.tsx` in Checkpoint 3.2.
 * This website-style world tab is retained for reference only; the home route
 * now renders a full-screen top-down game with in-game HUD overlays.
 */
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Info,
  MousePointer2,
  Move,
  ZoomIn,
} from "lucide-react";
import { MOCK_KINGDOMS } from "@/lib/mock-data";
import { PROTOTYPE_WORLD_MAP } from "@/lib/world/prototype-map";
import type { WorldInteractiveObject } from "@/lib/world/types";

const WorldCanvas = dynamic(
  () => import("@/components/WorldCanvas").then((module) => module.WorldCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 flex items-center justify-center text-sm text-slate-400">
        Loading prototype world…
      </div>
    ),
  },
);

interface WorldExplorerViewProps {
  onOpenKingdom: () => void;
}

export function WorldExplorerView({ onOpenKingdom }: WorldExplorerViewProps) {
  const [selectedEntrance, setSelectedEntrance] =
    useState<WorldInteractiveObject | null>(null);

  const selectedKingdom = useMemo(() => {
    if (!selectedEntrance) return null;

    const reference = PROTOTYPE_WORLD_MAP.kingdomReferences.find(
      (item) => item.id === selectedEntrance.kingdomRef,
    );
    return MOCK_KINGDOMS.find((kingdom) => kingdom.id === reference?.kingdomId) ?? null;
  }, [selectedEntrance]);

  return (
    <div className="relative h-full min-h-[32rem] w-full overflow-hidden bg-[#0b1320]">
      <WorldCanvas
        map={PROTOTYPE_WORLD_MAP}
        onSelect={setSelectedEntrance}
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3 sm:p-4">
        <div className="flex min-w-0 flex-col items-start gap-2">
          <div className="inline-flex items-center gap-2 rounded-lg border border-amber-500/30 bg-slate-950/80 px-2.5 py-1.5 text-[11px] font-semibold tracking-wide text-amber-300 backdrop-blur">
            <Info className="h-3.5 w-3.5 flex-none" />
            <span className="font-serif uppercase">World Explorer</span>
            <span className="rounded border border-slate-700 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-slate-400">
              Prototype
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 text-[10px] text-slate-300">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/70 bg-slate-950/75 px-2 py-1 backdrop-blur">
              <Move className="h-3 w-3 text-amber-400" />
              Drag to pan
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/70 bg-slate-950/75 px-2 py-1 backdrop-blur">
              <ZoomIn className="h-3 w-3 text-amber-400" />
              Scroll to zoom
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/70 bg-slate-950/75 px-2 py-1 backdrop-blur">
              <MousePointer2 className="h-3 w-3 text-amber-400" />
              Click the gate
            </span>
          </div>
        </div>

        <section
          aria-live="polite"
          className="pointer-events-auto w-60 flex-none rounded-2xl border border-amber-500/20 bg-slate-950/85 p-3 shadow-2xl shadow-black/40 backdrop-blur-md sm:w-72"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-sm font-bold text-slate-100">
              Kingdom entrance
            </h2>
            {selectedEntrance && selectedKingdom && (
              <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-amber-300">
                Selected
              </span>
            )}
          </div>

          {selectedEntrance && selectedKingdom ? (
            <div className="mt-2.5 space-y-2">
              <div>
                <p className="font-serif text-base font-bold leading-tight text-slate-100">
                  {selectedKingdom.name}
                </p>
                <p className="mt-0.5 text-[11px] text-amber-400/90">
                  {selectedKingdom.topic}
                </p>
              </div>
              <p className="line-clamp-2 text-[10px] leading-relaxed text-slate-400">
                {selectedKingdom.description}
              </p>
              <dl className="space-y-1 border-t border-slate-800 pt-2 font-mono text-[9px] text-slate-500">
                <div className="flex justify-between gap-2">
                  <dt>object.id</dt>
                  <dd className="truncate text-slate-300">{selectedEntrance.id}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>kingdomRef</dt>
                  <dd className="truncate text-slate-300">{selectedEntrance.kingdomRef}</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={onOpenKingdom}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 px-3 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition-transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Open Kingdom Map</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
              Click the glowing gate in the world to inspect its Kingdom
              reference. Pan and zoom freely while exploring.
            </p>
          )}
        </section>
      </div>

      <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-slate-700/60 bg-slate-950/75 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-widest text-slate-400 backdrop-blur sm:bottom-4 sm:left-4">
        Isometric grid · {PROTOTYPE_WORLD_MAP.metadata.width} ×{" "}
        {PROTOTYPE_WORLD_MAP.metadata.height} tiles
        <span className="hidden sm:inline"> · Placeholder art, not final</span>
      </div>
    </div>
  );
}
