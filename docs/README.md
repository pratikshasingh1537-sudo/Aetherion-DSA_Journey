# DSA Journey — Project Docs

These documents are the product and engineering source of truth for DSA Journey. Read them before changing product rules or architecture.

## Document order
1. `PRODUCT_REQUIREMENTS.md` — what we are building and for whom.
2. `GAME_DESIGN.md` — world, Kingdoms, classes, pets and progression.
3. `LEARNING_ENGINE.md` — curriculum and checkpoint learning.
4. `REWARD_SYSTEM.md` — XP, coins, shop and anti-exploit rules.
5. `PET_SYSTEM.md` — mythical pets and collection rules.
6. `SYSTEM_ARCHITECTURE.md` — stack, modules and security boundaries.
7. `DATABASE_SCHEMA.md` — proposed PostgreSQL data model.
8. `IMPLEMENTATION_ROADMAP.md` — build order and acceptance criteria.

## Confirmed decisions
- Product: a standalone, fantasy-themed DSA learning platform.
- Learning model: guided curriculum plus flexible exploration and revision.
- Audience: broad DSA learners, from beginners to advanced.
- Coding judge: later phase. Build original questions and the coding workspace first.
- Content: admin-managed and original; do not scrape or copy LeetCode/HackerRank content.
- Stack: Next.js, TypeScript, Tailwind CSS, Supabase, GitHub, Vercel.
- Coding agent: Claude Code.
- Player classes: Sage, Warrior, Explorer, Scholar, Inventor, Strategist, Monk, Chronomancer, Bard, Detective.
- Starter pets: Aetherion, Celestia, Solvyr and Kaelith. Gryndor and Lunelle are unlockable later.
- Profiles: users choose public or private visibility.

## Working rule
If a decision is not marked confirmed in these documents, treat it as a proposal. Do not invent product rules. Ask before making a consequential product decision.
