# Mythical Pet System

## 1. Purpose
Pets add companionship, visual progression and optional learning support. They are not required for learning and must not create unfair advantages.

## 2. Starter pets (confirmed)
During onboarding, each user chooses one of these four starter pets:

| Pet | Creature | Theme | Personality |
|---|---|---|---|
| Aetherion | Arcane Dragon | Arcane energy | Curious, intelligent, protective |
| Celestia | Sky Pegasus | Wind and starlight | Adventurous, graceful, free-spirited |
| Solvyr | Eternal Phoenix | Fire and renewal | Optimistic, energetic, determined |
| Kaelith | Mystic Kirin | Nature and spirit | Calm, patient, balanced |

The other two proposed pets, Gryndor (Royal Griffin) and Lunelle (Moon Unicorn), are reserved for later discovery/unlock. Their unlock conditions are not yet fixed.

## 3. Pet abilities
Abilities are optional learning aids:
- **Aetherion — Arcane Insight:** offers a guiding question after an incorrect conceptual answer.
- **Celestia — Starpath:** suggests an optional connection between relevant Kingdoms.
- **Solvyr — Rekindle:** suggests targeted revision after repeated mistakes.
- **Kaelith — Stillwater:** helps create a manageable revision routine from learning gaps.

Abilities must not reveal answers automatically, bypass requirements, grant extra XP/coins or change evaluation outcomes. Keep usage limits configurable and enforce them server-side.

## 4. Evolution
Proposed stages:
- Aetherion: Hatchling → Wyrmling → Elder Dragon.
- Celestia: Foal → Sky Pegasus → Celestial Pegasus.
- Solvyr: Ember Chick → Flame Phoenix → Eternal Phoenix.
- Kaelith: Fawn → Spirit Kirin → Celestial Kirin.

Evolution should be based on pet XP or meaningful engagement, not paid power. Exact thresholds are to be balanced later.

## 5. Collection rules
- One starter pet selected during onboarding.
- Additional pets may be earned through achievements, quests or optional shop offers.
- Pet XP is tracked separately from player XP.
- Switching equipped pets does not reset pet progress.
- Pets need not match player class.
- Rarity should mainly affect appearance, lore and collectibility, not learning strength.
- Accessories are cosmetic unless a future decision explicitly changes this.

## 6. Data model concepts
- `pets`: catalogue, description, rarity, evolution stages and ability definition.
- `user_pets`: ownership, pet XP, evolution stage and acquisition source.
- `user_equipped_items`: currently equipped pet/accessories.
- Optional `pet_ability_usage`: server-enforced usage history.

## 7. Open decisions
Do not invent:
- Exact unlock conditions for Gryndor and Lunelle.
- Pet XP award schedule and evolution thresholds.
- Final rarity tiers and accessory prices.
