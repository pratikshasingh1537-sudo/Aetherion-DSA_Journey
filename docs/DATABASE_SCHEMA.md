# Database Schema — Initial Proposal

This is a logical schema proposal, not a mandate to create every table in the first migration. Review it against the implemented Supabase version before coding. Use UUID primary keys, timestamps and foreign keys consistently.

## 1. Identity and player
- `profiles`: `id` (auth user FK), `display_name`, `avatar_url`, `visibility` (`public`/`private`), timestamps.
- `player_stats`: `user_id`, `level`, `xp_balance_cache`, `coin_balance_cache`, timestamps. Ledger remains authoritative.
- `user_preferences`: `user_id`, theme, accessibility and notification preferences.
- `user_class_selections`: `user_id`, `class_id`, selected_at, active flag/history.

## 2. Curriculum and content
- `kingdoms`: title, slug, description, display_order, status.
- `kingdom_connections`: source_kingdom_id, target_kingdom_id, label. Navigation only.
- `chapters`: kingdom_id, title, slug, display_order, status.
- `checkpoints`: chapter_id, title, objectives, display_order, estimated_effort, status.
- `checkpoint_prerequisites`: checkpoint_id, prerequisite_checkpoint_id.
- `lessons`: checkpoint_id, content, content_version, status.
- `questions`: checkpoint_id, type, prompt, difficulty, tags, explanation, rubric, content_version, status.
- `question_options`: question_id, option_text, display_order. Keep correctness data protected.
- `question_test_cases`: question_id, input, expected_output, visibility (`sample`/`hidden`). Hidden tests must never be exposed to clients.

## 3. Learning progress
- `user_progress`: user_id, checkpoint_id, status, first_completed_at, last_visited_at, mastery fields.
- `activity_attempts`: user_id, activity/question reference, content_version, response, evaluation result, attempt_number, created_at.
- `submissions`: user_id, question_id, source_code, language, status, judge_result reference. Use only when coding submissions are supported.

## 4. Game economy
- `xp_transactions`: user_id, amount, reason, source_type, source_id, idempotency_key, created_at.
- `coin_transactions`: user_id, amount, transaction_type, reason, source_type, source_id, idempotency_key, created_at.
- `achievements`: code, title, description, criteria definition.
- `user_achievements`: user_id, achievement_id, earned_at.
- `quests`: title, description, schedule_type, criteria, reward definition, active dates.
- `quest_progress`: user_id, quest_id, progress, completed_at.
- `shop_items`: code, title, description, item_type, price, availability.
- `shop_purchases`: user_id, shop_item_id, price_paid, idempotency_key, purchased_at.
- `user_inventory`: user_id, item_id, quantity, acquired_at.

## 5. Classes, pets and administration
- `character_classes`: code, name, description, ability definition, active.
- `class_ability_usage`: user_id, class_id, checkpoint_id, used_at.
- `pets`: code, name, creature_type, theme, description, ability definition, evolution data, unlock configuration.
- `user_pets`: user_id, pet_id, pet_xp, evolution_stage, acquired_at, acquisition_source.
- `user_equipped_items`: user_id, slot, owned_item_id.
- `pet_ability_usage`: user_id, user_pet_id, checkpoint_id, used_at.
- `admin_roles`: user_id, role, granted_by, created_at.
- `content_audit_logs`: admin_user_id, entity_type, entity_id, action, before/after metadata, created_at.

## 6. Integrity rules
- Unique `(user_id, idempotency_key)` for each ledger.
- Unique first-completion reward key per user and eligible activity/checkpoint.
- Unique `(user_id, pet_id)` if duplicate pet ownership is not a product feature.
- Foreign keys for all relationships.
- Check constraints for non-negative prices and valid statuses.
- Index user-owned tables by `user_id`; index curriculum tables by parent and display order.
- Use database transactions for purchase and reward operations.

## 7. RLS guidance
- A user may read/update only allowed fields in their own profile.
- A user may read their own progress, attempts, inventory and transaction history.
- Public profile reads must respect `visibility`.
- Only trusted server-side operations can write ledgers, grant items or update protected stats.
- Only authorized admins can manage published content.
- Hidden tests and answer keys are not readable by learners.

## 8. Implementation guidance
Create migrations incrementally alongside features. Do not create a giant untested migration. Define exact column types, enums, policies and RPC functions during implementation, and test RLS with multiple user accounts.
