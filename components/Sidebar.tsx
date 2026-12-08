"use client";

import {
  LayoutDashboard,
  Map,
  MapPinned,
  PawPrint,
  Scroll,
  ShoppingBag,
  User,
  Sparkles,
  Compass
} from "lucide-react";
import { PlayerProfile } from "@/lib/types";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  profile: PlayerProfile;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export function Sidebar({ activeTab, setActiveTab, profile, mobileOpen, setMobileOpen }: SidebarProps) {
  const navItems = [
    { id: "world", label: "World Explorer", icon: MapPinned },
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "kingdoms", label: "Kingdom Map", icon: Map },
    { id: "pets", label: "Mythical Pets", icon: PawPrint },
    { id: "quests", label: "Quests & Trials", icon: Scroll },
    { id: "shop", label: "Arcane Emporium", icon: ShoppingBag },
    { id: "profile", label: "Adventurer Profile", icon: User },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-45 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#0b0f19]/95 backdrop-blur-xl border-r border-amber-500/15
        flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        {/* Brand Header */}
        <div className="p-6 border-b border-amber-500/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/25">
              <Compass className="w-6 h-6 text-slate-950 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-wider text-amber-100 flex items-center gap-1.5 font-serif">
                DSA JOURNEY
              </h1>
              <span className="text-xs text-amber-400/80 tracking-widest uppercase font-mono">
                Realms of Code
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <div className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] font-mono uppercase tracking-widest text-slate-500">
            Navigation Menu
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200
                  group relative overflow-hidden
                  ${isActive
                    ? "bg-gradient-to-r from-amber-500/20 to-orange-500/10 text-amber-300 border border-amber-500/30 shadow-sm shadow-amber-500/10"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent"
                  }
                `}
              >
                {isActive && (
                  <div className="absolute left-0 top-2 bottom-2 w-1 bg-amber-500 rounded-r-full shadow-lg shadow-amber-500" />
                )}
                <Icon className={`w-5 h-5 transition-colors ${isActive ? "text-amber-400" : "text-slate-500 group-hover:text-slate-300"}`} />
                <span className="tracking-wide">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Quick Footer Info / Offline indicator */}
        <div className="p-4 border-t border-amber-500/10 bg-slate-950/40">
          <div className="p-3 rounded-xl bg-slate-900/60 border border-amber-500/10 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 border border-emerald-500/30">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-slate-200 truncate">{profile.name}</p>
              <p className="text-[10px] text-emerald-400 font-mono">Level {profile.level} · Mock Preview</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
