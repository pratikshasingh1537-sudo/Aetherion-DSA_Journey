# Implementation Roadmap

Build in small, testable milestones. Use mock data for UI before connecting every backend feature.

## Phase 0 — Project foundation
- Install Node.js LTS, Git and Claude Code.
- Create a Next.js TypeScript app with Tailwind and App Router.
- Initialize Git and commit the clean starter.
- Add `/docs` and keep these documents in version control.

**Done when:** app runs locally, lint passes and the repository is committed.

## Phase 1 — Visual foundation
- Define typography, colors, spacing and reusable UI components.
- Build responsive app shell, navigation and dashboard with mock data.
- Build Kingdom map, Kingdom page and checkpoint page.
- Add clear loading, empty and error states.

**Done when:** primary screens work on mobile and desktop using mock content.

## Phase 1.5 — Isometric World Explorer prototype (Checkpoint 3.1)

**Status: superseded by Checkpoint 3.2.** Retained as historical context only; the active application no longer uses this renderer or tab.

- Add a dedicated World Explorer tab to the existing app shell without changing the Dashboard, Sidebar, Kingdom views or mock data.
- Pin Phaser 3 (3.90.0) and load it only in the browser through a dynamic import. React renders the surrounding UI; Phaser renders only the isometric canvas.
- Define a typed, Tiled-compatible map fixture with separate metadata, terrain layers, decorations, interactive objects and Kingdom references.
- Render temporary vector placeholder terrain: isometric grass, river, bridge, forest, rocks, paths, a watchtower and one interactive test Kingdom entrance referencing `kingdom.arrays`.
- Support drag panning, mouse-wheel zoom with limits, camera bounds and responsive resizing.
- Support pointer selection of the entrance with a clear in-canvas highlight and a React details panel.
- Keep map data free of player progress, rewards, prerequisites and new Kingdom definitions.

**Done when (historical):** lint and production build pass, the World Explorer opens from the sidebar, the isometric scene renders with depth ordering, and the test entrance can be selected.

### Superseded follow-ups
These were carried into Checkpoint 3.2 with the direction changed to top-down orthogonal:
- Replace placeholder graphics with final hand-painted artwork and tilesets.
- Add Tiled JSON import and the collaborative Map Studio.
- Add player movement, pets following, learning activities, rewards and any further world interactions in later milestones.

## Phase 1.6 — Top-down orthogonal game experience (Checkpoint 3.2)

**Status: implemented as a technical prototype; this is the current direction.**

- Replace the website shell on `/` with a full-screen game viewport: no persistent `Header` or `Sidebar`.
- Replace the isometric diamond renderer with square, row-depth-sorted orthogonal tiles and Y-sorted sprites.
- Add an orthogonal Tiled-compatible map contract in `lib/game/types.ts`, an updated fixture and a minimal Tiled JSON adapter.
- Add a typed React ↔ Phaser event bridge (`lib/game/bridge.ts`) for state, nearby/interaction events and pause/selection commands.
- Add WASD/arrow movement with facing state, Arcade collision, camera follow, pointer zoom and an interacting companion pet.
- Add React HUD overlays: status/XP/coins/class/companion, Satchel, Quest Journal, Kingdom Atlas, Adventurer Journal, Pets, Profile and Settings. Reuse `DashboardView` and `KingdomsView` inside these panels.
- Keep all existing content data unchanged: ten classes and abilities, four starter pets, Kingdom identities, checkpoints, quests and rewards. No new dependencies.

**Done when:** lint and production build pass, the app opens directly into the world, movement and interaction work, and the test gate resolves the existing `arrays` Kingdom.

### Planned follow-ups (not part of this checkpoint)
- Final hand-painted art, tilesets and character sprites from the owner.
- Tiled asset pipeline and collaborative Map Studio.
- Real inventory, pet, settings and reward persistence backed by later phases.
- Checkpoint activities, learning evaluation and server-validated progression.

## Phase 2 — Authentication and profiles
- Create Supabase project and connect Auth.
- Add profile setup, class selection and starter-pet selection.
- Add profile visibility preference and protected routes.

**Done when:** users can register, sign in/out and access only their own account.

## Phase 3 — Content administration
- Implement Kingdom/chapter/checkpoint/lesson/question schema.
- Build protected admin content management.
- Add content status/versioning and audit logs.

**Done when:** an admin can publish content and a learner can only see published content.

## Phase 4 — Learning Engine
- Implement lesson and activity rendering.
- Add objective questions, tracing, debugging and short-answer evaluation.
- Track attempts and checkpoint progress.
- Add coding workspace UI; do not claim code execution before a judge exists.

**Done when:** learner can complete a full sample Kingdom and progress persists.

## Phase 5 — Game Engine
- Implement XP/coin ledgers and server-side reward rules.
- Add levels, achievements and quests.
- Add idempotency and duplicate-reward tests.

**Done when:** valid completions reward once and client tampering cannot alter balances.

## Phase 6 — Pets and shop
- Add four starter pets and onboarding selection.
- Add pet XP/evolution scaffolding and ability usage limits.
- Add inventory and optional shop purchases.
- Reserve Gryndor and Lunelle for later unlock.

**Done when:** pet ownership, equipping and purchases persist securely.

## Phase 7 — QA and launch
- Test RLS with multiple users and admin/non-admin accounts.
- Test reward duplication, purchase atomicity and privacy.
- Check accessibility, responsive layouts and performance.
- Configure production secrets, migrations, backups and deployment.

**Done when:** critical flows pass tests and production configuration is reviewed.

## Future phases
- Isolated code judge and hidden test execution.
- Revision recommendations and AI Keeper.
- Social features and leaderboards, if validated by users.
- Additional pets, cosmetics and Kingdom content.

## Development loop
For every task: define scope → ask Claude Code for a plan → review plan → implement one feature → inspect diff → run tests → fix issues → commit.

Do not ask the coding agent to build the entire platform in one prompt.
