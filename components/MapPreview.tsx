"use client";

import Link from "next/link";
import { useCallback, useMemo } from "react";
import { GameCanvas } from "@/components/GameCanvas";
import { GameEventBridge } from "@/lib/game/bridge";
import { buildGameMap } from "@/lib/map/build-map";
import { GENERATED_ANCIENT_ACADEMY } from "@/lib/map/generated-ancient-academy";
import { MOCK_PLAYER_PROFILE } from "@/lib/mock-data";

/**
 * Preview for the validated map-generation path.
 *
 * The map description is validated and gid-resolved before anything reaches
 * the renderer. The same fixture is serialized for the Tiled download, so the
 * preview and export cannot describe different maps.
 */
export function MapPreview() {
  const bridge = useMemo(() => new GameEventBridge(), []);
  const result = useMemo(
    () => buildGameMap(GENERATED_ANCIENT_ACADEMY),
    [],
  );

  const handleDownload = useCallback(() => {
    if (!result.ok) return;

    const blob = new Blob([JSON.stringify(result.tiled, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${result.fixture.metadata.id}.tmj`;
    anchor.click();
    URL.revokeObjectURL(url);
  }, [result]);

  if (!result.ok) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-[#0b0f19] p-6 text-slate-200">
        <section className="w-full max-w-2xl rounded-2xl border border-rose-500/40 bg-rose-950/20 p-6">
          <h1 className="font-serif text-xl font-bold text-rose-200">
            Map description rejected
          </h1>
          <p className="mt-1 text-xs text-rose-200/70">
            Nothing was rendered or exported. Fix these validation errors first.
          </p>
          <ul className="mt-4 space-y-2 font-mono text-[11px] text-rose-100/90">
            {result.errors.map((issue) => (
              <li key={`${issue.path}:${issue.message}`} className="rounded-lg bg-black/30 p-2">
                <span className="text-rose-300">{issue.path}</span>: {issue.message}
              </li>
            ))}
          </ul>
          <Link
            href="/"
            className="mt-5 inline-flex rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:text-white"
          >
            Back to the game
          </Link>
        </section>
      </main>
    );
  }

  const { fixture, tiled, warnings } = result;

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#101827] text-slate-100">
      <GameCanvas map={fixture} bridge={bridge} profile={MOCK_PLAYER_PROFILE} />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 sm:p-4">
        <div className="pointer-events-auto max-w-sm rounded-2xl border border-emerald-500/30 bg-slate-950/90 px-4 py-3 shadow-lg shadow-black/40 backdrop-blur">
          <p className="font-mono text-[9px] uppercase tracking-widest text-emerald-300">
            Generated map preview
          </p>
          <h1 className="mt-1 font-serif text-sm font-bold text-slate-100">
            {fixture.metadata.name}
          </h1>
          <p className="mt-1 font-mono text-[10px] text-slate-400">
            {fixture.metadata.width}×{fixture.metadata.height} tiles ·{" "}
            {fixture.tileLayers.length} layer{fixture.tileLayers.length === 1 ? "" : "s"} ·{" "}
            {fixture.tilesets.length} tileset{fixture.tilesets.length === 1 ? "" : "s"} ·{" "}
            {tiled.layers.length} exported layers
          </p>
          <p className="mt-1 font-mono text-[10px] text-slate-500">
            {warnings.length === 0
              ? "Validation passed with no warnings."
              : `${warnings.length} validation warning${warnings.length === 1 ? "" : "s"}.`}
          </p>
        </div>

        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-[11px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/20"
          >
            Download Tiled .tmj
          </button>
          <Link
            href="/"
            className="rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-[11px] text-slate-300 backdrop-blur transition-colors hover:text-white"
          >
            Back to game
          </Link>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-4 left-4 z-20 hidden max-w-xs font-mono text-[9px] uppercase tracking-widest text-slate-500 sm:block">
        WASD / Arrows · E interact · Scroll zoom
      </div>
    </main>
  );
}
