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
