# System Architecture

## 1. Recommended stack
- Next.js with App Router
- TypeScript
- Tailwind CSS
- Supabase Auth, PostgreSQL, Row Level Security and Storage
- GitHub for version control
- Vercel for web deployment
- Claude Code as the development agent

Use current stable versions and official setup guides. Avoid adding dependencies without a clear need.

## 2. Application shape
Start as one modular Next.js application backed by one Supabase project. Do not introduce microservices for the MVP.

Logical modules:
- **Identity:** authentication, profiles and preferences.
- **Content:** Kingdoms, chapters, checkpoints, lessons and questions.
- **Learning:** activities, attempts, evaluation and progress.
- **Game:** XP, coins, quests, achievements and shop.
- **Player:** classes, pets, inventory and equipped cosmetics.
- **Admin:** content management, roles and audit logs.

## 3. Trust boundaries
The browser is untrusted. The server owns:
- Reward calculations and ledger writes.
- Purchase validation and item grants.
- Checkpoint completion validation.
- Class/pet ability usage limits.
- Admin authorization.
- Access to answer keys and hidden test cases.

Never trust client-supplied XP, coin totals, prices, role names or completion flags.

## 4. Supabase security
- Enable RLS on user-owned tables.
- Users can read/update only permitted fields in their own profile.
- Users cannot grant themselves admin roles or edit balances.
- Admin permissions are checked server-side against protected role data.
- Keep service-role credentials server-only.
- Keep answer keys and hidden test cases inaccessible to ordinary clients.

## 5. Transactions and integrity
- Use database transactions/RPC or secure server-side operations for reward grants and purchases.
- Make reward operations idempotent.
- Use append-only transaction ledgers.
- Purchase deduction and item grant must succeed or fail together.
- Add constraints and indexes for ownership, unique completions and idempotency keys.

## 6. Coding judge — future phase
Do not execute untrusted code in the Next.js server, browser backend or ordinary Supabase functions. When introduced, use a dedicated isolated judge service with resource limits, network restrictions, timeouts and per-submission isolation. Keep hidden tests server-side.

The initial product may provide a coding workspace and submission records while clearly indicating that execution is not yet available.

## 7. Environment and deployment
- Store local secrets in `.env.local`; never commit it.
- Provide `.env.example` with placeholder names only.
- Use separate development and production Supabase projects where practical.
- Configure database migrations and backups.
- Deploy through GitHub/Vercel after tests pass.

## 8. Quality requirements
Use TypeScript strictness, linting, component tests where useful, and integration tests for security-critical flows. Include loading, error, empty and success states. Test on mobile and desktop.

## 9. World Explorer prototype (Checkpoint 3.1) — SUPERSEDED

**Status: superseded by Checkpoint 3.2.** The isometric diamond-grid renderer,
its `lib/world/` data contract and the sidebar World Explorer tab are retained
for reference only and are no longer mounted by the home route. Section 10 is
the active architecture.

### Implemented (historical)
- The app shell exposes a dedicated **World Explorer** view alongside the existing Dashboard and Kingdom Map. Those existing views and the mock data were preserved.
- Phaser **3.90.0** is pinned and imported dynamically only inside a browser effect. No browser API is accessed during server rendering. The React component owns ordinary UI; Phaser owns only its canvas.
- The renderer uses an isometric diamond projection with a consistent grid-to-screen helper. Ground is drawn below objects, and each object container is depth-sorted by its screen Y position with a small column tie-breaker.
- Panning (drag), mouse-wheel zoom with limits, zoom-to-pointer behaviour, camera bounds and responsive canvas sizing are implemented. A `ResizeObserver` keeps the canvas matched to its layout container.
- Pointer interaction selects the test Kingdom entrance. Selection shows a highlighted diamond ring in the canvas and details in the React side panel.
- The entrance is a stable world object id (`entrance-arrays`) with a stable reference (`kingdom.arrays`) to the existing `arrays` Kingdom id. The side panel resolves the display name from existing Kingdom mock data.
- All prototype art is temporary procedural vector shapes created at runtime. The view labels them as placeholder art, not final artwork.

### Map data contract
Map definitions live in `lib/world/`, separate from Phaser rendering code:

- `metadata`: map id, isometric orientation, render order and tile dimensions.
- `terrain.layers`: row-major tile layers using stable tile ids/gids.
- `decorations`: non-interactive objects such as trees, rocks and the watchtower.
- `interactives`: objects with stable ids and Kingdom references.
- `kingdomReferences`: world-side ids mapped to existing Kingdom ids.

The fixture deliberately uses Tiled-compatible concepts so a future importer can replace it with Tiled JSON. It contains **no player progress, rewards, prerequisites or new Kingdoms**.

### Planned, not implemented (historical)
- Final hand-painted art and tilesets.
- Tiled JSON import tooling and the collaborative Map Studio.
- Player movement, pet following, rewards, coding execution and multiplayer.

## 10. Top-down orthogonal game experience (Checkpoint 3.2) — ACTIVE

### Presentation boundary
- `/` renders `GameShell` directly: a full-viewport (`h-dvh`) game world with no
  persistent website `Header` or `Sidebar`. The previous tabbed shell is gone.
- React owns every HUD element and overlay: player status (level, class, XP bar,
  coins, companion), interaction prompt, selection card and the buttons for
  Satchel, Quests, Atlas, Journal, Pets, Profile and Settings.
- Phaser owns only the world canvas, mounted via `next/dynamic(..., { ssr: false })`
  with a browser-only `await import("phaser")`. No browser API is used during SSR.
- HUD panels pause the Phaser world through the bridge and close with `Esc` or a
  close button. `DashboardView` and `KingdomsView` are reused inside those panels,
  so their mock-data-driven behaviour is preserved.

### React ↔ Phaser bridge
`lib/game/bridge.ts` defines a small typed event bus, independent of React and
Phaser at import time:

- Game → React: `ready`, `state` (player position, facing, movement, nearby
  target, paused), `nearby`, `selected`, `interact`.
- React → Game: `command` with `setPaused` and `clearSelection` payloads.
- `GameShell` subscribes to game events; `GameCanvas` passes the bridge into the
  scene factory. Neither side reaches into the other's DOM.

### World data contract
`lib/game/types.ts` defines the orthogonal Tiled-compatible contract:

- `metadata`: `orientation: "orthogonal"`, `renderOrder: "right-down"`, map id,
  dimensions and tile width/height (16px square in the fixture).
- `tilesets`: first gid, tile dimensions, image (optional for procedural
  placeholders) and gid→tile definitions.
- `tileLayers`: row-major gid grids with visible/opacity flags.
- `collision`: a hidden boolean tile grid; solid object bounds are added at runtime.
- `objectLayers`: typed objects (`kingdom-entrance`, `npc`, `structure`,
  `decoration`, `player-spawn`, `pet-spawn`) with pixel coordinates, gid and
  custom properties.
- `kingdomReferences`: stable world ids such as `kingdom.arrays` mapped to the
  existing application Kingdom id `arrays`.
- `lib/game/tiled-adapter.ts` normalizes a documented Tiled JSON subset into
  this contract. It is an adapter only, not a Map Studio or AI editor.

### Runtime scene
`lib/game/create-game-scene.ts` renders square depth-sorted tiles and sprites:

- Ground types: grass, grass alt, soil, stone, water, path and bridge.
- Scenery: trees, flowers, rocks, houses, academy, castle and a glowing portal.
- Player with WASD/arrow movement, facing-based placeholder textures, animated
  step bob and Arcade collision; a companion pet follows with easing.
- Camera follows the player; mouse wheel zooms around the pointer within limits;
  `ResizeObserver` keeps the canvas matched to the viewport.
- `E` interacts with the nearest entrance/NPC; pointer clicks also select it.
  Water shimmer, flowers and portal glow provide placeholder animation.
- Stable id `entrance-arrays` + `kingdom.arrays` still resolves the existing
  `arrays` Kingdom and checkpoint `cp-14` in the selection card and Atlas.

### Scope boundaries
- All world art is procedural placeholder geometry generated at runtime and
  labelled "Not final art" in the HUD. The owner will supply final art.
- No Supabase, auth, multiplayer, new rewards, new classes, new pets, new
  prerequisites or dependency upgrades were introduced. `phaser@3.90.0` is reused.
- Planned later: Tiled JSON asset pipeline and Map Studio, final tilesets and
  character sprites, real inventory/pet/settings persistence, checkpoint
  activities and server-validated progression.
