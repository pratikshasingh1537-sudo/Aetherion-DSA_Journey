# Game Design — DSA Journey

## 1. Core fantasy
The learner is an adventurer exploring a world of DSA Kingdoms. Each topic is a place; each chapter contains checkpoints. Learning progress unlocks new routes and earns XP and coins.

Game mechanics must reinforce learning. They must never punish a learner for taking breaks or make essential education dependent on purchases.

## 2. World progression
World → Kingdom → Chapter → Checkpoint → Activity.

- Kingdoms represent DSA domains.
- Chapters divide a domain into coherent subtopics.
- Checkpoints are small, measurable learning milestones.
- Activities are lessons, traces, quizzes, debugging tasks or coding exercises.
- Prerequisites control educational unlocks.
- Kingdom map connections are navigational suggestions, not prerequisites.

Users may revisit completed content. Store last-visited location separately from completion state.

## 3. Player classes (confirmed)
All classes receive the same curriculum, equivalent rewards and learning access. Class abilities are optional scaffolds, not answers or competitive advantages.

| Class | Identity | Optional ability |
|---|---|---|
| Sage | Keeper of Wisdom | Offers a guiding question after a conceptual mistake |
| Warrior | Challenger | Offers an optional harder checkpoint variant |
| Explorer | Worldwalker | Reveals a relevant optional route to another Kingdom |
| Scholar | Archivist | Builds a revision set from weak or overdue topics |
| Inventor | Mechanist | Offers an optional optimization prompt |
| Strategist | Grand Tactician | Provides a structured pre-solution planning template |
| Monk | Disciplined One | Helps form a manageable revision routine |
| Chronomancer | Timekeeper | Offers an optional complexity-analysis challenge |
| Bard | Storyteller | Invites the learner to explain a concept in their own words |
| Detective | Truth Seeker | Offers a debugging checklist or subtle clue |

Suggested balance: ability use is optional and limited per checkpoint; it does not directly grant XP/coins or reduce normal rewards. Exact limits are configurable.

## 4. Achievements and quests
- Achievements recognize meaningful milestones, not repetitive farming.
- Daily/weekly quests should be achievable without excessive study time.
- Quests may encourage revision, variety and consistency.
- Avoid streak penalties or shame-based messaging.
- Rewards are server-validated and issued once per eligible completion.

## 5. Player progression
Track separately:
- Player level and XP.
- Coin balance and immutable coin transaction history.
- Kingdom/chapter/checkpoint progress.
- Achievements and quests.
- Selected class and class ability usage.
- Last visited checkpoint.

A user changing class must not lose progress or gain repeat rewards.

## 6. Shop principles
Coins may buy optional extras such as:
- Knowledge Scroll: an extra fact or deeper explanation.
- Mystery Question: an additional practice question.
- Hint Crystal: an optional hint.
- Cosmetics, pet accessories and portal effects.

Never sell mandatory lessons, core explanations, essential checkpoint access or required hints. Do not create pay-to-win advantages.

## 7. UI direction
Fantasy-inspired, readable and calm. Use consistent visual identity for Kingdoms, achievements, classes and pets. Prioritize legibility, clear progress indicators and responsive layouts over decorative complexity.

The selected world direction is a **full-screen top-down orthogonal 2D fantasy RPG**. Checkpoint 3.2 supersedes the earlier isometric diamond-grid direction (Checkpoint 3.1). The world is viewed square-on with forests, rivers, bridges, paths, buildings and Kingdom entrances; the player and a companion pet move through it while React draws the HUD above the canvas.

Game-first presentation:
- The app opens directly into the world. There is no website sidebar or dashboard landing page; the Adventurer Journal, Kingdom Atlas, Quest Journal, Satchel, companions, profile and settings are in-game overlay panels.
- The HUD stays compact: level/class/title, XP bar, coins and active companion, plus interaction prompts and a small controls hint.
- Movement uses WASD or arrow keys; `E` interacts with a nearby entrance or NPC; the mouse wheel zooms; `Esc` closes an open panel and resumes movement.
- Depth is ordered by screen Y so sprites overlap scenery naturally.

The current world uses clearly labelled temporary procedural pixel-style shapes, not final art. Final hand-painted tilesets, character art, Tiled-based authoring and the collaborative Map Studio are planned separately. The prototype must not present placeholders as final art or introduce new Kingdoms, prerequisites, rewards or game mechanics.
