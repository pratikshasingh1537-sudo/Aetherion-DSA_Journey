# Learning Engine

## 1. Purpose
Deliver structured, measurable DSA learning through small checkpoints. The engine owns curriculum content, activity delivery, answer evaluation and learner progress. The Game Engine consumes verified completion events to award rewards.

## 2. Content hierarchy
Kingdom → Chapter → Checkpoint → Activity.

A checkpoint should have:
- Learning objectives.
- Prerequisites, if any.
- Estimated effort (guidance only).
- One or more activities.
- Completion criteria.
- Optional recap/review.

## 3. Activity types
- `lesson`: explanation with examples.
- `multiple_choice`: concept checks.
- `output_prediction`: predict program output.
- `code_trace`: follow variables/pointers/indices step by step.
- `debugging`: identify and explain a defect.
- `short_answer`: explain reasoning in the learner's own words.
- `coding`: implement a solution in the workspace.
- `complexity_analysis`: evaluate time and space complexity.
- `checkpoint_review`: mixed review of checkpoint objectives.

Use typed activity definitions and version content. Do not make every checkpoint depend on coding execution.

## 4. Learning progression
### Foundations
Build vocabulary and mental models. Use small examples, tracing and simple implementation.

### Applied Problem Solving
Teach learners to translate requirements into an approach, handle edge cases, implement and test.

### Legendary Challenges
Use advanced algorithms, optimization, proof/justification and multi-concept tasks.

## 5. Evaluation
- Evaluate objective answers on the server where practical.
- For free-text answers, use explicit rubrics and allow human/admin review where needed.
- For coding tasks before judge integration, support guided/manual completion or clearly label execution as unavailable.
- Never claim code passed tests if it was not executed.
- Keep solutions, answer keys and hidden tests out of public client payloads.

## 6. Progress rules
Track attempts and completion independently.
- A learner may retry an activity.
- First valid completion triggers the checkpoint completion event.
- Repeated attempts may improve mastery but must not repeatedly trigger first-completion rewards.
- Revisions should not erase previous history.
- Allow content updates without silently corrupting historical attempts; store content/version references.

## 7. Question quality
Every question should include:
- Learning objective and topic tags.
- Difficulty with rationale.
- Prompt and constraints.
- Expected answer format.
- Correct answer or evaluation rubric.
- Explanation and common misconception.
- Test cases for coding tasks.
- Author/reviewer and publication status.

Questions must be original. Use external platforms only as broad inspiration for problem formats, not as sources to copy.

## 8. Accessibility and learner experience
Use plain language, progressive disclosure and examples. Avoid unnecessary timers. Provide clear feedback explaining why an answer is incorrect, without revealing hidden tests or giving away the full solution prematurely.
