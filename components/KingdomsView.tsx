"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Lock, Play, ChevronRight, ArrowLeft, X } from "lucide-react";
import { Kingdom, Checkpoint } from "@/lib/types";

interface KingdomsViewProps {
  kingdoms: Kingdom[];
  /** Optional deep link used by the in-game Atlas when a gate is selected. */
  initialKingdomId?: string;
}

export function KingdomsView({ kingdoms, initialKingdomId }: KingdomsViewProps) {
  const [selectedKingdom, setSelectedKingdom] = useState<Kingdom | null>(() => {
    const initial = kingdoms.find((kingdom) => kingdom.id === initialKingdomId);
    return initial ?? null;
  });
  const [activeCheckpoint, setActiveCheckpoint] = useState<Checkpoint | null>(null);
  const [activityNotice, setActivityNotice] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  const filteredKingdoms = kingdoms.filter((k) => {
    if (filter === "completed") return k.status === "completed";
    if (filter === "in_progress") return k.status === "in_progress";
    if (filter === "unlocked") return k.status === "unlocked" || k.status === "in_progress";
    if (filter === "locked") return k.status === "locked";
    return true;
  });

  const closeCheckpoint = useCallback(() => {
    setActiveCheckpoint(null);
    setActivityNotice(null);
    previouslyFocusedRef.current?.focus();
  }, []);

  const openCheckpoint = useCallback((checkpoint: Checkpoint) => {
    previouslyFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setActivityNotice(null);
    setActiveCheckpoint(checkpoint);
  }, []);

  useEffect(() => {
    if (!activeCheckpoint) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeCheckpoint();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activeCheckpoint, closeCheckpoint]);

  return (
    <div className="space-y-6 pb-12">
      {/* Checkpoint Detail Modal */}
      {activeCheckpoint && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkpoint-dialog-title"
            aria-describedby="checkpoint-dialog-description"
            className="card-fantasy rounded-3xl max-w-lg w-full p-6 sm:p-8 relative border border-amber-500/30 shadow-2xl animate-in fade-in zoom-in duration-200"
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeCheckpoint}
              aria-label="Close checkpoint preview"
              className="absolute top-5 right-5 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {activeCheckpoint.type} checkpoint
              </span>
              <span className="text-xs text-slate-400 font-mono">~{activeCheckpoint.estimatedMinutes} mins</span>
            </div>

            <h3 id="checkpoint-dialog-title" className="font-serif font-bold text-xl text-slate-100 mb-2">
              {activeCheckpoint.title}
            </h3>
            <p id="checkpoint-dialog-description" className="text-sm text-slate-300 mb-6 leading-relaxed">
              In this checkpoint, you will explore core principles, solve interactive practice problems, and reinforce your data structures intuition.
            </p>

            <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-800 mb-6 space-y-2">
              <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">Rewards upon completion</div>
              <div className="flex items-center gap-4 text-sm font-medium">
                <span className="text-amber-400 flex items-center gap-1.5 font-mono">⚡ +{activeCheckpoint.xpReward} XP</span>
                <span className="text-amber-300 flex items-center gap-1.5 font-mono">🪙 +{activeCheckpoint.coinReward} Coins</span>
              </div>
            </div>

            {activityNotice && (
              <p role="status" className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-200">
                {activityNotice}
              </p>
            )}

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={closeCheckpoint}
                className="px-5 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm font-medium hover:bg-slate-700 transition-colors"
              >
                Close Preview
              </button>
              <button
                type="button"
                onClick={() =>
                  setActivityNotice(
                    "This is a mock preview. Checkpoint activities are not available yet."
                  )
                }
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                Preview Activity
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Kingdom Detail View */}
      {selectedKingdom ? (
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => setSelectedKingdom(null)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700/50 text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Kingdom Map</span>
          </button>

          <div className="card-fantasy rounded-3xl p-6 sm:p-8 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 rounded-full text-xs font-mono uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {selectedKingdom.realmName}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {selectedKingdom.completedCheckpoints} / {selectedKingdom.totalCheckpoints} Checkpoints Completed
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-100">{selectedKingdom.name}</h2>
              <p className="text-sm text-amber-400/90 font-medium">{selectedKingdom.topic}</p>
              <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">{selectedKingdom.description}</p>
            </div>
          </div>

          {/* Chapters & Checkpoints List */}
          <div className="space-y-6">
            <h3 className="font-serif font-bold text-xl text-slate-100">Curriculum Chapters</h3>
            {selectedKingdom.chapters.length === 0 ? (
              <div className="card-fantasy rounded-2xl p-12 text-center text-slate-400">
                <Lock className="w-8 h-8 mx-auto mb-3 text-slate-500" />
                <p className="font-serif font-medium text-slate-200">Chapters locked or under preparation</p>
                <p className="text-xs text-slate-500 mt-1">Complete prerequisite realms to unlock this curriculum.</p>
              </div>
            ) : (
              selectedKingdom.chapters.map((chapter) => (
                <div key={chapter.id} className="card-fantasy rounded-2xl p-6 space-y-4">
                  <div>
                    <h4 className="font-serif font-bold text-lg text-slate-100">{chapter.title}</h4>
                    <p className="text-xs text-slate-400">{chapter.description}</p>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    {chapter.checkpoints.map((cp) => (
                      <button
                        key={cp.id}
                        type="button"
                        aria-haspopup="dialog"
                        onClick={() => openCheckpoint(cp)}
                        className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-amber-500/40 hover:bg-slate-900 flex items-center justify-between cursor-pointer transition-all group w-full text-left"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                            cp.completed
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                          }`}>
                            {cp.completed ? <CheckCircle2 className="w-5 h-5" /> : <Play className="w-4 h-4 ml-0.5" />}
                          </div>
                          <div>
                            <h5 className="font-medium text-sm text-slate-200 group-hover:text-amber-300 transition-colors">
                              {cp.title}
                            </h5>
                            <span className="text-xs text-slate-400 font-mono">
                              {cp.type.toUpperCase()} • ~{cp.estimatedMinutes} mins • +{cp.xpReward} XP
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-amber-400 group-hover:translate-x-1 transition-all" />
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        /* Kingdom Map Overview */
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-serif font-bold text-slate-100">Kingdom Expedition Map</h2>
              <p className="text-xs text-slate-400">Choose a realm to study data structures and algorithms</p>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800 self-start sm:self-auto">
              {["all", "in_progress", "completed", "locked"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                    filter === tab
                      ? "bg-amber-500 text-slate-950 font-bold shadow-sm"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {tab.replace("_", " ")}
                </button>
              ))}
            </div>
          </div>

          {/* Kingdom Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredKingdoms.map((kingdom) => (
              <button
                key={kingdom.id}
                type="button"
                onClick={() => setSelectedKingdom(kingdom)}
                className={`card-fantasy rounded-3xl p-6 relative group w-full text-left cursor-pointer transition-all duration-300 hover:-translate-y-1.5 border ${kingdom.borderColor}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-mono uppercase tracking-wider ${
                    kingdom.status === "completed"
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                      : kingdom.status === "in_progress"
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      : kingdom.status === "unlocked"
                      ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                      : "bg-slate-800 text-slate-400 border border-slate-700"
                  }`}>
                    {kingdom.status.replace("_", " ")}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">{kingdom.chaptersCount} Chapters</span>
                </div>

                <div className="space-y-1 mb-4">
                  <span className="text-[10px] uppercase font-mono tracking-widest text-amber-400/80">{kingdom.realmName}</span>
                  <h3 className="font-serif font-bold text-xl text-slate-100 group-hover:text-amber-300 transition-colors">
                    {kingdom.name}
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">{kingdom.topic}</p>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 mb-6">
                  {kingdom.description}
                </p>

                <div className="space-y-2 pt-4 border-t border-slate-800/80">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">Mastery</span>
                    <span className="text-slate-200">{kingdom.progressPercent}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-indigo-500 rounded-full"
                      style={{ width: `${kingdom.progressPercent}%` }}
                    />
                  </div>
                </div>

                {kingdom.status === "locked" && (
                  <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px] rounded-3xl flex flex-col items-center justify-center p-6 text-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                    <Lock className="w-8 h-8 text-amber-400 mb-2" />
                    <p className="text-xs font-semibold text-slate-200">Requires: {kingdom.prerequisites.join(", ")}</p>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
