# Claude Code Prompt Pack — DSA Journey

Use these prompts one at a time. Keep the project documents as the source of truth.

## 1. Project audit and plan
```text
Read README.md and all relevant files in /docs. Inspect the existing repository.
Do not change code yet. Summarize the architecture, identify missing setup, risks,
and propose the smallest next milestone. Do not invent product rules.
```

## 2. Initialize the application
```text
Read /docs/SYSTEM_ARCHITECTURE.md and /docs/IMPLEMENTATION_ROADMAP.md.
Set up the Next.js App Router project with TypeScript, Tailwind and strict linting.
Use a clean, accessible, responsive foundation. Do not add backend features yet.
Run the app and lint checks; report files changed and commands/results.
```

## 3. Build the visual shell
```text
Read /docs/PRODUCT_REQUIREMENTS.md and /docs/GAME_DESIGN.md.
Build the responsive DSA Journey app shell, navigation, dashboard and reusable UI
components using mock data only. Use a calm fantasy-adventure visual style with
excellent readability. Do not implement game logic or invent content rules.
```

## 4. Build Kingdom navigation
```text
Read /docs/GAME_DESIGN.md and /docs/LEARNING_ENGINE.md.
Build the World/Kingdom map, Kingdom detail, chapter list and checkpoint views.
Use mock data. Keep map connections separate from learning prerequisites.
Make all layouts responsive and keyboard accessible.
```

## 5. Connect Supabase authentication
```text
Read /docs/SYSTEM_ARCHITECTURE.md and /docs/DATABASE_SCHEMA.md.
Integrate Supabase Auth using the official Next.js approach. Add sign-up, sign-in,
sign-out, protected routes and profile creation. Add safe environment handling.
Never expose the service-role key. Implement and test appropriate RLS policies.
```

## 6. Build onboarding
```text
Read /docs/GAME_DESIGN.md and /docs/PET_SYSTEM.md.
Build onboarding for display name, profile visibility, one of the 10 player classes,
and exactly one starter pet: Aetherion, Celestia, Solvyr or Kaelith.
Persist selections securely. Do not offer Gryndor or Lunelle as starter choices.
```

## 7. Build content schema and admin CMS
```text
Read /docs/LEARNING_ENGINE.md and /docs/DATABASE_SCHEMA.md.
Implement incremental Supabase migrations for Kingdoms, chapters, checkpoints,
lessons and questions. Build an admin-only content editor with draft/published
states and audit history. Protect answer keys and hidden tests. Test RLS.
```

## 8. Build the Learning Engine
```text
Read /docs/LEARNING_ENGINE.md and /docs/PRODUCT_REQUIREMENTS.md.
Implement lesson, multiple-choice, output-prediction, tracing, debugging and
short-answer activities. Persist attempts and checkpoint progress. Evaluate
answers honestly; never claim code ran unless an execution service exists.
Add tests for completion and retry behavior.
```

## 9. Build XP and coins
```text
Read /docs/REWARD_SYSTEM.md, /docs/GAME_DESIGN.md and /docs/DATABASE_SCHEMA.md.
Implement server-authoritative XP and coin ledgers, eligible first-completion
rewards and idempotency. The client must never write balances. Add tests for
duplicate requests, retries, tampering and concurrent reward attempts.
```

## 10. Build pets and inventory
```text
Read /docs/PET_SYSTEM.md and /docs/DATABASE_SCHEMA.md.
Implement pet ownership, equipping, pet XP and configurable evolution stages.
Start with the four confirmed starter pets. Keep abilities optional and enforce
usage limits server-side. Do not grant extra XP/coins or reveal answers.
```

## 11. Build the optional shop
```text
Read /docs/REWARD_SYSTEM.md and /docs/DATABASE_SCHEMA.md.
Implement an optional shop for knowledge extras, practice questions, hints and
cosmetics. Make purchases atomic and idempotent. Never lock core lessons,
essential explanations or required hints behind coins. Add purchase tests.
```

## 12. Security and release review
```text
Review the whole repository against /docs/SYSTEM_ARCHITECTURE.md and all relevant
requirements. Do not make broad refactors. Audit RLS, admin checks, secrets,
answer-key exposure, reward integrity, purchase transactions and privacy.
Run lint, tests and build. Fix confirmed issues and report remaining risks.
```

## Standard prompt for any feature
```text
Read the relevant /docs files and inspect the existing code first.
Implement only: [FEATURE].
Before coding, give me a short plan and list security/data risks.
Do not invent product rules, change unrelated features, trust client-supplied
rewards, bypass RLS or add unnecessary dependencies.
After coding, summarize changed files, tests run, results and anything incomplete.
```

## Working rule
Do not run all prompts at once. Start with Prompt 1, review Claude's plan, then proceed
one milestone at a time. Commit after each working milestone.
