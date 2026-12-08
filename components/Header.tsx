"use client";

import { Menu, Zap, Coins, Flame } from "lucide-react";
import { PlayerProfile } from "@/lib/types";

interface HeaderProps {
  profile: PlayerProfile;
  setMobileOpen: (open: boolean) => void;
}

export function Header({ profile, setMobileOpen }: HeaderProps) {
  const xpPercent = Math.round((profile.xp / profile.xpToNextLevel) * 100);

  return (
    <header className="sticky top-0 z-40 bg-[#070913]/85 backdrop-blur-md border-b border-amber-500/15 px-4 py-2.5 lg:px-8 lg:pl-72 flex items-center justify-between">
      {/* Mobile Menu & Page Title area */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setMobileOpen(true)}
          className="lg:hidden p-2 rounded-xl bg-slate-800/80 text-slate-300 hover:text-white border border-slate-700/50"
          aria-label="Open Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-sm lg:text-base font-serif font-semibold text-slate-100 flex items-center gap-2">
            <span>Adventurer Sanctuary</span>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20">
              Level {profile.level} {profile.title}
            </span>
          </h2>
        </div>
      </div>

      {/* Stats bar (XP, Coins, Streak) */}
      <div className="flex items-center gap-3 sm:gap-6">
        {/* Streak */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-500/10 border border-orange-500/25 text-orange-400 text-xs font-semibold">
          <Flame className="w-4 h-4 text-orange-500 fill-orange-500 animate-pulse" />
          <span>{profile.streakDays} Days</span>
        </div>

        {/* Coins */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs font-semibold">
          <Coins className="w-4 h-4 text-amber-400" />
          <span>{profile.coins}</span>
        </div>

        {/* XP Progress Bar (Desktop) */}
        <div className="hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800">
          <div className="w-7 h-7 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Zap className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <div className="flex justify-between text-[10px] text-slate-400 font-mono gap-4">
              <span>XP {profile.xp}</span>
              <span>{xpPercent}%</span>
            </div>
            <div className="w-28 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-indigo-500 rounded-full transition-all duration-500"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Avatar / Profile Quick */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-700 p-0.5 shadow-md shadow-purple-500/20 flex items-center justify-center font-bold text-white font-serif text-sm">
            {profile.name.charAt(0)}
          </div>
        </div>
      </div>
    </header>
  );
}
