# Reward System — XP, Coins and Shop

## 1. Principles
- XP represents learning progression; coins are a limited optional-shop currency.
- Rewards are earned for meaningful, verified activity.
- Essential learning is never locked behind coins.
- Equivalent work earns equivalent rewards regardless of class or pet.
- All rewards are calculated and issued server-side.

## 2. Provisional reward schedule
These values are starting proposals and must be simulated and balanced before launch.

| Activity | Proposed coins |
|---|---:|
| Conceptual question | 2 |
| Tracing activity | 3 |
| Easy coding exercise | 5 |
| Medium coding exercise | 10 |
| Hard coding exercise | 18 |
| Checkpoint completion | 10 |
| Chapter completion | 25 |
| Kingdom completion | 75 |
| Daily quest | 5–15 |
| Weekly quest | 30–50 |

Define XP separately from coins. Do not assume one currency's values imply the other's.

## 3. Reward eligibility
- Award first-completion rewards once per user and content version or stable completion key.
- Define whether content revisions qualify for new rewards; default to no repeat farming.
- Validate completion server-side.
- Use idempotency keys to prevent duplicate grants.
- Do not grant rewards for opening pages or repeatedly submitting the same completed task.
- Add rate limits and anomaly monitoring.

## 4. Ledger model
Transactions are append-only:
- `coin_transactions`: earn, spend, refund or adjustment.
- `xp_transactions`: earned XP and authorized adjustments.
- Store amount, reason, source type, source ID, idempotency key and timestamp.
- Derive balances from the ledger or maintain a cached balance updated atomically.
- Never let the browser write balances directly.

## 5. Shop
Possible optional items:
- Knowledge Scroll: bonus fact or deeper explanation.
- Mystery Question: extra practice item.
- Hint Crystal: optional hint.
- Cosmetic items: avatar, pet accessories, portal effects and profile decorations.

Every item needs a price, description, availability, inventory rules and purchase validation. Purchases must be atomic: deduct currency and grant the item in one transaction.

## 6. Balance checks
Before release, simulate:
- Typical learner progression over 1, 4 and 12 weeks.
- Coin income versus shop prices.
- A learner who revises frequently.
- A learner who completes only the main path.
- Repeated attempts and exploit attempts.

Ensure optional purchases feel attainable without encouraging excessive grinding. Do not sell power that affects correctness or access to core learning.
