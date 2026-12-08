"use client";

import { Sparkles, ArrowRight, Award, Scroll } from "lucide-react";
import { PlayerProfile, Kingdom, Pet, Quest } from "@/lib/types";

interface DashboardViewProps {
  profile: PlayerProfile;
  kingdoms: Kingdom[];
  pets: Pet[];
  quests: Quest[];
  onNavigate: (tab: string) => void;
}

export function DashboardView({ profile, kingdoms, pets, quests, onNavigate }: DashboardViewProps) {
  const activePet = pets.find((p) => p.id === profile.activePetId) || pets[0];
  const currentKingdom = kingdoms.find((k) => k.status === "in_progress") || kingdoms[1];
  const xpPercent = Math.round((profile.xp / profile.xpToNextLevel) * 100);

  return (
    <div className="space-y-8 pb-12">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-950/40 via-purple-950/30 to-slate-900 border border-amber-500/25 p-6 sm:p-8 shadow-xl">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/4 top-0 w-48 h-48 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Welcome back, {profile.name}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-100 tracking-tight">
              Ready to conquer today&apos;s algorithmic trial?
            </h1>
            <p className="text-sm text-slate-300/80 leading-relaxed">
              Your active companion <span className="text-amber-400 font-medium">{activePet.name}</span> ({activePet.species}) is ready by your side. You are currently exploring <span className="text-indigo-300 font-medium">{currentKingdom.name}</span>.
            </p>
          </div>

          <button
            onClick={() => onNavigate("kingdoms")}
            className="self-start md:self-center px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2.5 group"
          >
            <span>Resume Journey</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* Grid Quick Stats & Companion */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Progress Overview Card */}
        <div className="card-fantasy rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider font-mono">
                Sanctuary Progress
              </h3>
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                <Award className="w-5 h-5" />
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Checkpoints Mastered</span>
                <span className="font-bold text-slate-100 font-mono">
                  {profile.completedCheckpointsCount} / {profile.totalCheckpointsCount}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                  style={{ width: `${Math.round((profile.completedCheckpointsCount / profile.totalCheckpointsCount) * 100)}%` }}
                />
              </div>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>Next Rank: Level {profile.level + 1}</span>
            <span className="text-amber-400 font-mono">{xpPercent}% Complete</span>
          </div>
        </div>

        {/* Active Pet Companion Card */}
        <div className="card-fantasy rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider font-mono">
                Active Companion
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30">
                Level {activePet.level} {activePet.stage}
              </span>
            </div>
            <div className="flex items-center gap-4 mt-2">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/25 to-purple-600/30 border border-amber-500/30 flex items-center justify-center text-3xl shadow-md">
                {activePet.imageIcon}
              </div>
              <div>
                <h4 className="font-serif font-bold text-slate-100 text-base">{activePet.name}</h4>
                <p className="text-xs text-amber-400/90 font-medium">{activePet.species}</p>
                <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{activePet.abilityName}: {activePet.abilityDescription}</p>
              </div>
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
            <span className="text-xs text-slate-400">XP: {activePet.xp} / {activePet.maxXp}</span>
            <button
              onClick={() => onNavigate("pets")}
              className="text-xs text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1 transition-colors"
            >
              <span>Manage Pets</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Quests Summary Card */}
        <div className="card-fantasy rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-slate-200 uppercase tracking-wider font-mono">
                Active Quests
              </h3>
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Scroll className="w-5 h-5" />
              </div>
            </div>
            <div className="space-y-2.5">
              {quests.slice(0, 2).map((q) => (
                <div key={q.id} className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-slate-200 truncate">{q.title}</span>
                    <span className="text-amber-400 font-mono">{q.progress}/{q.target}</span>
                  </div>
                  <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${q.completed ? "bg-emerald-500" : "bg-purple-500"}`}
                      style={{ width: `${Math.min(100, (q.progress / q.target) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-800/80 flex justify-end">
            <button
              onClick={() => onNavigate("quests")}
              className="text-xs text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1 transition-colors"
            >
              <span>View All Quests</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Kingdoms Preview Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-serif font-bold text-lg text-slate-100">DSA Kingdoms</h3>
            <p className="text-xs text-slate-400">Select a realm to continue your learning expedition</p>
          </div>
          <button
            onClick={() => onNavigate("kingdoms")}
            className="text-xs text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1.5 transition-colors"
          >
            <span>Explore Full Map</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {kingdoms.slice(0, 3).map((kingdom) => (
            <button
              key={kingdom.id}
              type="button"
              onClick={() => onNavigate("kingdoms")}
              className="card-fantasy rounded-2xl p-6 relative group w-full text-left cursor-pointer transition-all duration-300 hover:-translate-y-1"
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
                <span className="text-xs text-slate-400 font-mono">{kingdom.completedCheckpoints}/{kingdom.totalCheckpoints} Checkpoints</span>
              </div>

              <h4 className="font-serif font-bold text-lg text-slate-100 group-hover:text-amber-400 transition-colors">
                {kingdom.name}
              </h4>
              <p className="text-xs text-amber-400/80 font-medium mb-2">{kingdom.topic}</p>
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-6">
                {kingdom.description}
              </p>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Realm Progress</span>
                  <span className="text-slate-200">{kingdom.progressPercent}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-indigo-500 rounded-full"
                    style={{ width: `${kingdom.progressPercent}%` }}
                  />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
