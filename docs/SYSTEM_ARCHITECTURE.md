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
