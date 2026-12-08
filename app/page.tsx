"use client";

import { GameShell } from "@/components/GameShell";
import {
  MOCK_KINGDOMS,
  MOCK_PETS,
  MOCK_PLAYER_PROFILE,
  MOCK_QUESTS,
} from "@/lib/mock-data";

/**
 * Checkpoint 3.2: the home route is the game itself. The previous website
 * shell (Header + Sidebar + tabbed pages) is superseded; all former views are
 * reachable from the in-game HUD overlays in `GameShell`.
 */
export default function Home() {
  return (
    <GameShell
      profile={MOCK_PLAYER_PROFILE}
      kingdoms={MOCK_KINGDOMS}
      pets={MOCK_PETS}
      quests={MOCK_QUESTS}
    />
  );
}
