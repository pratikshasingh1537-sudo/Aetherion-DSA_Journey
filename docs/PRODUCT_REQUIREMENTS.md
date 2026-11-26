# Product Requirements — DSA Journey

## 1. Vision
Build a self-contained, fantasy-themed platform that teaches data structures and algorithms through structured lessons, original practice questions, coding exercises and game progression.

The product should make consistent learning engaging without making it stressful. Every topic is a checkpoint-based journey. Learners earn XP and coins for meaningful progress.

## 2. Audience and learning model
- Audience: learners at beginner, intermediate and advanced levels.
- Model: hybrid. Provide a recommended curriculum while allowing users to explore unlocked topics and revisit completed material.
- Tone: clear, encouraging and slightly formal; game flavour should support learning, not obscure instructions.

## 3. Core hierarchy
World → Kingdom → Chapter → Checkpoint → Activity.

A checkpoint may contain:
- A short concept explanation.
- Worked examples or visual traces.
- Conceptual questions and output prediction.
- Debugging or error-identification tasks.
- Coding exercises.
- A checkpoint review or challenge.

## 4. Learning stages
1. **Foundations:** syntax, terminology, conceptual understanding, tracing and simple implementation.
2. **Applied Problem Solving:** selecting techniques, implementing solutions, handling edge cases and analysing complexity.
3. **Legendary Challenges:** advanced algorithms, optimization and multi-concept problems.

Difficulty must reflect actual cognitive and implementation demands, not merely imitate a particular platform.

## 5. Main user experiences
- Sign up, sign in and profile setup.
- Choose a player class and one starter mythical pet.
- Dashboard showing level, XP, coins, progress and next recommended checkpoint.
- World/Kingdom map and Kingdom detail pages.
- Checkpoint learning and question-solving interface.
- Coding workspace with language and submission UI; execution/judging is a later milestone.
- Pet collection, pet progression and cosmetics.
- Coin shop for optional extras.
- Revision and progress history.
- Optional public profile; private by user choice.

## 6. World examples
- Foundations — Ancient Academy
- Arrays — Plains of Elements
- Two Pointers — Divided City
- Linked Lists — Chainlands
- Trees and BST — Branching Forest
- Graphs — Archipelago
- Dynamic Programming — Mountain of Many Paths
- Backtracking — Labyrinth

Names and final curriculum ordering may evolve. Keep geography separate from educational prerequisites.

## 7. Content and administration
- Questions and lessons are original and admin-managed.
- Admins can create, edit, review, publish and archive content.
- Keep correct answers and hidden test cases server-side.
- Record content changes in an audit log.
- Do not scrape or reproduce proprietary question text from external platforms.

## 8. MVP scope
Include:
- Authentication and profiles.
- Class and starter-pet selection.
- Dashboard and Kingdom navigation.
- Admin-managed Kingdom/chapter/checkpoint/lesson/question content.
- Learning activities and progress tracking.
- XP and coin ledger with server-side reward logic.
- Basic shop for non-essential extras.
- Pet collection and basic progression.
- Responsive, accessible UI.

Defer:
- Arbitrary code execution and full judge infrastructure.
- Multiplayer, social feeds and competitive leaderboards.
- AI tutor and automated content generation.
- Complex pet battles or pay-to-win mechanics.

## 9. Non-functional requirements
- Mobile-responsive and accessible.
- Secure authentication and row-level data protection.
- Server-authoritative progress and rewards.
- Reliable transaction handling.
- Clear loading, empty, success and error states.
- Automated tests for critical reward, purchase and access rules.

## 10. Product success signals
Track checkpoint completion, learner return rate, lesson-to-practice progression, revision activity, question quality and user-reported clarity. Avoid optimizing solely for time spent or clicks.
