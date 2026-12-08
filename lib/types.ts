export type PlayerClassId =
  | "sage"
  | "warrior"
  | "explorer"
  | "scholar"
  | "inventor"
  | "strategist"
  | "monk"
  | "chronomancer"
  | "bard"
  | "detective";

export interface PlayerClass {
  id: PlayerClassId;
  name: string;
  title: string;
  description: string;
  abilityName: string;
  abilityDescription: string;
  iconName: string;
  themeColor: string;
}

// Gryndor and Lunelle are reserved for later discovery; no mock data is defined for them yet.
export type PetId =
  | "aetherion"
  | "celestia"
  | "solvyr"
  | "kaelith"
  | "gryndor"
  | "lunelle";

export type StarterPetTheme =
  | "Arcane energy"
  | "Wind and starlight"
  | "Fire and renewal"
  | "Nature and spirit";

export type PetEvolutionStage =
  | "Hatchling"
  | "Wyrmling"
  | "Elder Dragon"
  | "Foal"
  | "Sky Pegasus"
  | "Celestial Pegasus"
  | "Ember Chick"
  | "Flame Phoenix"
  | "Eternal Phoenix"
  | "Fawn"
  | "Spirit Kirin"
  | "Celestial Kirin";

export interface Pet {
  id: PetId;
  name: string;
  species: string;
  theme: StarterPetTheme;
  personality: string;
  description: string;
  isStarter: boolean;
  unlocked: boolean;
  level: number;
  xp: number;
  maxXp: number;
  evolutionStages: PetEvolutionStage[];
  stage: PetEvolutionStage;
  // Optional learning scaffolds only: no XP/coins, no evaluation changes.
  abilityName: string;
  abilityDescription: string;
  avatarBg: string;
  imageIcon: string;
}

export interface PlayerProfile {
  name: string;
  title: string;
  avatarUrl: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  coins: number;
  streakDays: number;
  selectedClass: PlayerClassId;
  activePetId: PetId;
  completedCheckpointsCount: number;
  totalCheckpointsCount: number;
}

export type KingdomStatus = "completed" | "in_progress" | "unlocked" | "locked";

export interface Checkpoint {
  id: string;
  title: string;
  type: "concept" | "trace" | "quiz" | "debug" | "coding" | "challenge";
  completed: boolean;
  estimatedMinutes: number;
  xpReward: number;
  coinReward: number;
}

export interface Chapter {
  id: string;
  title: string;
  description: string;
  checkpoints: Checkpoint[];
}

export interface Kingdom {
  id: string;
  name: string;
  realmName: string;
  topic: string;
  description: string;
  element: "foundations" | "fire" | "water" | "earth" | "air" | "arcane" | "shadow" | "light";
  status: KingdomStatus;
  progressPercent: number;
  completedCheckpoints: number;
  totalCheckpoints: number;
  // Educational unlock requirements only.
  prerequisites: string[];
  // Navigational suggestions only; never used as unlock rules.
  mapConnections: string[];
  chaptersCount: number;
  bgGradient: string;
  borderColor: string;
  iconName: string;
  chapters: Chapter[];
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  type: "daily" | "weekly";
  progress: number;
  target: number;
  xpReward: number;
  coinReward: number;
  completed: boolean;
}

export interface ShopItem {
  id: string;
  name: string;
  type: "scroll" | "crystal" | "cosmetic" | "pet_accessory";
  description: string;
  price: number;
  rarity: "common" | "rare" | "epic" | "legendary";
  iconName: string;
}
