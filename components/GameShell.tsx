"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Backpack,
  BookOpen,
  Coins,
  Compass,
  Footprints,
  Info,
  Keyboard,
  ScrollText,
  Settings,
  Sparkles,
  UserRound,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { DashboardView } from "@/components/DashboardView";
import { KingdomsView } from "@/components/KingdomsView";
import { GameEventBridge, type GameSelectedTarget, type GameState } from "@/lib/game/bridge";
import { TOP_DOWN_PROTOTYPE_MAP } from "@/lib/game/prototype-map";
import { MOCK_PLAYER_CLASSES, MOCK_SHOP_ITEMS } from "@/lib/mock-data";
import type { Kingdom, Pet, PlayerProfile, Quest } from "@/lib/types";

const GameCanvas = dynamic(
  () => import("@/components/GameCanvas").then((module) => module.GameCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 flex items-center justify-center bg-[#101827] text-sm text-slate-400">
        Entering the world…
      </div>
    ),
  },
);

type GamePanelId =
  | "atlas"
  | "journal"
  | "satchel"
  | "quests"
  | "pets"
  | "profile"
  | "settings";

interface GameShellProps {
  profile: PlayerProfile;
  kingdoms: Kingdom[];
  pets: Pet[];
  quests: Quest[];
}

const PANEL_TITLES: Record<GamePanelId, string> = {
  atlas: "Kingdom Atlas",
  journal: "Adventurer Journal",
  satchel: "Satchel",
  quests: "Quest Journal",
  pets: "Companions",
  profile: "Adventurer Profile",
  settings: "Settings",
};

function HudButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex items-center gap-1.5 rounded-lg border border-slate-700/70 bg-slate-950/80 px-2 py-1.5 text-[10px] font-medium text-slate-300 backdrop-blur transition-colors hover:border-amber-500/40 hover:text-amber-300"
    >
      <Icon className="h-3.5 w-3.5 text-amber-400" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

function GameOverlay({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative flex max-h-[88dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-amber-500/30 bg-[#0b0f19]/95 shadow-2xl shadow-black/70"
      >
        <header className="flex items-start justify-between gap-4 border-b border-slate-800 px-5 py-4">
          <div>
            <h2 className="font-serif text-lg font-bold text-slate-100">{title}</h2>
            <p className="mt-0.5 text-[11px] text-slate-400">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="rounded-lg border border-slate-700 bg-slate-800/80 p-2 text-slate-300 transition-colors hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="game-scroll min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">{children}</div>
      </section>
    </div>
  );
}

export function GameShell({ profile, kingdoms, pets, quests }: GameShellProps) {
  const bridge = useMemo(() => new GameEventBridge(), []);
  const [state, setState] = useState<GameState | null>(null);
  const [selected, setSelected] = useState<GameSelectedTarget | null>(null);
  const [panel, setPanel] = useState<GamePanelId | null>(null);

  const xpPercent = Math.round((profile.xp / profile.xpToNextLevel) * 100);
  const activePet = pets.find((pet) => pet.id === profile.activePetId) ?? pets[0];
  const selectedClass = MOCK_PLAYER_CLASSES.find((entry) => entry.id === profile.selectedClass);

  const selectedKingdom = useMemo(() => {
    if (!selected?.kingdomRef) return null;
    const reference = TOP_DOWN_PROTOTYPE_MAP.kingdomReferences.find(
      (entry) => entry.id === selected.kingdomRef,
    );
    return kingdoms.find((kingdom) => kingdom.id === reference?.kingdomId) ?? null;
  }, [kingdoms, selected]);

  const selectedCheckpoint = useMemo(() => {
    if (!selected?.checkpointRef) return null;
    for (const kingdom of kingdoms) {
      for (const chapter of kingdom.chapters) {
        const checkpoint = chapter.checkpoints.find((item) => item.id === selected.checkpointRef);
        if (checkpoint) return checkpoint;
      }
    }
    return null;
  }, [kingdoms, selected]);

  useEffect(() => {
    const offState = bridge.on("state", ({ payload }) => setState(payload));
    const offSelected = bridge.on("selected", ({ payload }) => setSelected(payload));
    const offInteract = bridge.on("interact", ({ payload }) => setSelected(payload));

    return () => {
      offState();
      offSelected();
      offInteract();
    };
  }, [bridge]);

  useEffect(() => {
    bridge.emitCommand({ type: "setPaused", paused: panel !== null });
  }, [bridge, panel]);

  useEffect(() => {
    if (!panel) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setPanel(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [panel]);

  const closePanel = useCallback(() => setPanel(null), []);

  const handleDashboardNavigate = useCallback((destination: string) => {
    if (destination === "kingdoms") setPanel("atlas");
    else if (destination === "shop") setPanel("satchel");
    else if (
      destination === "pets" ||
      destination === "quests" ||
      destination === "journal"
    ) {
      setPanel(destination);
    } else {
      setPanel(null);
    }
  }, []);

  const renderPanel = () => {
    switch (panel) {
      case "atlas":
        return <KingdomsView kingdoms={kingdoms} initialKingdomId={selectedKingdom?.id} />;
      case "journal":
        return (
          <DashboardView
            profile={profile}
            kingdoms={kingdoms}
            pets={pets}
            quests={quests}
            onNavigate={handleDashboardNavigate}
          />
        );
      case "satchel":
        return (
          <div className="space-y-3">
            <p className="text-xs text-slate-400">
              Item catalogue preview. Inventory ownership and purchases are planned for a later phase.
            </p>
            {MOCK_SHOP_ITEMS.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-300"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-serif font-bold text-slate-100">{item.name}</span>
                  <span className="font-mono text-amber-300">{item.price} coins</span>
                </div>
                <p className="mt-1 text-slate-400">{item.description}</p>
              </div>
            ))}
          </div>
        );
      case "quests":
        return (
          <div className="space-y-3">
            {quests.map((quest) => (
              <div
                key={quest.id}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-300"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-serif font-bold text-slate-100">{quest.title}</span>
                  <span className="font-mono text-slate-400">
                    {quest.progress}/{quest.target}
                  </span>
                </div>
                <p className="mt-1 text-slate-400">{quest.description}</p>
                <p className="mt-2 font-mono text-[10px] text-amber-300">
                  +{quest.xpReward} XP · +{quest.coinReward} coins
                </p>
              </div>
            ))}
          </div>
        );
      case "pets":
        return (
          <div className="space-y-3">
            {pets.map((pet) => (
              <div
                key={pet.id}
                className={`rounded-xl border p-3 text-xs ${
                  pet.id === profile.activePetId
                    ? "border-amber-500/40 bg-amber-500/10"
                    : "border-slate-800 bg-slate-950/60"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{pet.imageIcon}</span>
                  <div>
                    <p className="font-serif font-bold text-slate-100">
                      {pet.name}
                      {pet.id === profile.activePetId && (
                        <span className="ml-2 font-mono text-[9px] uppercase text-amber-300">
                          Active
                        </span>
                      )}
                    </p>
                    <p className="text-slate-400">
                      {pet.species} · Level {pet.level} {pet.stage}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      case "profile":
        return (
          <div className="space-y-4 text-xs text-slate-400">
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
              <p className="font-serif text-lg font-bold text-slate-100">{profile.name}</p>
              <p className="mt-1 text-amber-300">
                Level {profile.level} · {selectedClass?.name ?? profile.selectedClass} ·{" "}
                {selectedClass?.title ?? "Adventurer"}
              </p>
              <p className="mt-2">
                {profile.completedCheckpointsCount}/{profile.totalCheckpointsCount} checkpoints mastered
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {MOCK_PLAYER_CLASSES.map((playerClass) => (
                <div
                  key={playerClass.id}
                  className={`rounded-xl border p-3 ${
                    playerClass.id === profile.selectedClass
                      ? "border-amber-500/40 bg-amber-500/10"
                      : "border-slate-800 bg-slate-950/60"
                  }`}
                >
                  <p className="font-serif font-bold text-slate-100">{playerClass.name}</p>
                  <p className="mt-0.5 text-slate-500">{playerClass.title}</p>
                  <p className="mt-1 text-slate-400">{playerClass.abilityDescription}</p>
                </div>
              ))}
            </div>
          </div>
        );
      case "settings":
        return (
          <div className="space-y-3 text-xs leading-relaxed text-slate-400">
            <p>
              Settings are a placeholder in this technical prototype. No account, audio or gameplay
              preferences are stored yet.
            </p>
            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 font-mono text-[10px] text-slate-300">
              WASD / Arrow Keys — move
              <br />
              E — interact with a nearby object
              <br />
              Mouse wheel — zoom the camera
              <br />
              Esc — close an open panel
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#101827] text-slate-100">
      <GameCanvas map={TOP_DOWN_PROTOTYPE_MAP} bridge={bridge} profile={profile} />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 sm:p-4">
        <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-amber-500/25 bg-slate-950/85 px-3 py-2 shadow-lg shadow-black/40 backdrop-blur">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/40 bg-gradient-to-br from-amber-500/30 to-purple-700/30 font-serif font-bold text-amber-200">
            {profile.name.charAt(0)}
          </div>
          <div className="min-w-[9.5rem]">
            <div className="flex items-center gap-2">
              <span className="font-serif text-xs font-bold text-slate-100">Lv {profile.level}</span>
              <span className="truncate text-[10px] text-amber-300">
                {selectedClass?.name ?? profile.selectedClass}
              </span>
              <span className="font-mono text-[9px] text-slate-500">{profile.title}</span>
            </div>
            <div className="mt-1 h-1.5 w-32 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 to-indigo-500"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
            <div className="mt-1 flex items-center gap-3 font-mono text-[9px] text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Zap className="h-2.5 w-2.5 text-indigo-300" />
                {profile.xp}/{profile.xpToNextLevel}
              </span>
              <span className="inline-flex items-center gap-1">
                <Coins className="h-2.5 w-2.5 text-amber-300" />
                {profile.coins}
              </span>
              {activePet && (
                <span title={`${activePet.name} · ${activePet.species}`} className="text-sm leading-none">
                  {activePet.imageIcon}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="pointer-events-auto flex flex-wrap justify-end gap-1.5 rounded-2xl border border-slate-700/70 bg-slate-950/80 p-1.5 backdrop-blur">
          <HudButton icon={Backpack} label="Satchel" onClick={() => setPanel("satchel")} />
          <HudButton icon={ScrollText} label="Quests" onClick={() => setPanel("quests")} />
          <HudButton icon={Compass} label="Atlas" onClick={() => setPanel("atlas")} />
          <HudButton icon={BookOpen} label="Journal" onClick={() => setPanel("journal")} />
          <HudButton icon={Sparkles} label="Pets" onClick={() => setPanel("pets")} />
          <HudButton icon={UserRound} label="Profile" onClick={() => setPanel("profile")} />
          <HudButton icon={Settings} label="Settings" onClick={() => setPanel("settings")} />
        </div>
      </div>

      {state?.nearby && !panel && (
        <div className="pointer-events-none absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-amber-500/40 bg-slate-950/90 px-3 py-2 text-xs text-amber-200 shadow-lg backdrop-blur">
          <Keyboard className="h-4 w-4" />
          <span className="rounded border border-amber-500/50 px-1.5 py-0.5 font-mono text-[10px]">E</span>
          <span>{state.nearby.prompt}</span>
        </div>
      )}

      {selected && !panel && (
        <section className="pointer-events-auto absolute bottom-4 left-4 z-20 w-72 rounded-2xl border border-amber-500/25 bg-slate-950/90 p-3 shadow-2xl shadow-black/50 backdrop-blur">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-serif text-sm font-bold text-slate-100">{selected.name}</h3>
            <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 font-mono text-[9px] uppercase text-amber-300">
              Selected
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            {selectedKingdom
              ? `${selectedKingdom.topic} · ${selectedKingdom.progressPercent}% mastery`
              : selectedCheckpoint?.title ?? selected.prompt}
          </p>
          {selected.kingdomRef && (
            <dl className="mt-2 space-y-1 border-t border-slate-800 pt-2 font-mono text-[9px] text-slate-500">
              <div className="flex justify-between gap-2">
                <dt>object.id</dt>
                <dd className="text-slate-300">{selected.id}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>kingdomRef</dt>
                <dd className="text-slate-300">{selected.kingdomRef}</dd>
              </div>
            </dl>
          )}
          {selectedKingdom && (
            <button
              type="button"
              onClick={() => setPanel("atlas")}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 px-3 py-2 text-xs font-bold text-slate-950 transition-transform hover:scale-[1.02]"
            >
              Open Kingdom Atlas
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </section>
      )}

      <div className="pointer-events-none absolute bottom-4 right-4 z-20 hidden max-w-xs flex-col items-end gap-1 text-right font-mono text-[9px] uppercase tracking-widest text-slate-500 sm:flex">
        <span className="inline-flex items-center gap-1.5">
          <Footprints className="h-3 w-3 text-amber-400" />
          WASD / Arrows · E interact · Scroll zoom
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Info className="h-3 w-3 text-sky-400" />
          Temporary pixel placeholders · Not final art
        </span>
      </div>

      {!state && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
          <div className="rounded-2xl border border-amber-500/30 bg-slate-950/85 px-5 py-3 font-mono text-xs uppercase tracking-widest text-amber-300 backdrop-blur">
            Loading world…
          </div>
        </div>
      )}

      {panel && (
        <GameOverlay
          title={PANEL_TITLES[panel]}
          subtitle="In-game interface · movement is paused while this panel is open"
          onClose={closePanel}
        >
          {renderPanel()}
        </GameOverlay>
      )}
    </div>
  );
}
