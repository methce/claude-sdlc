---
name: delegate
description: Stage 3 of the SDLC pipeline (PIPELINE.md) — delegate a planned task to the dev subagent (jr/sr framing by complexity) with a self-contained brief + acceptance test, then review the diff and re-run the tests. Use to implement a TECHPLAN task.
---

# /delegate — hand a task to a dev (Tech Lead → Dev)

Spin the `dev` subagent on **one** TECHPLAN task. You (Tech Lead) own correctness — the dev writes,
you review.

## Procedure
1. **Pick one task.** One per delegation; **one agent owns the working tree at a time** (no parallel
   writers — uncommitted work gets swept). Use an isolated worktree only if you genuinely need parallelism.
2. **Write a self-contained brief** — the agent starts cold, so include everything:
   - Goal (one sentence) + the PRD acceptance criteria it satisfies.
   - Exact files/areas to touch; the existing patterns to reuse (name them); references if any.
   - **The acceptance test**: the failing test to make pass, or the exact command/check that proves done.
   - Constraints: TDD, reuse-first, **no new dependencies**, match surrounding style, update touched docs.
   - **jr framing** = tight scope, spell out the steps. **sr framing** = give the goal + context, let it
     judge. Gnarly/visual/feel → **don't delegate**; do it yourself.
3. **Launch** the `dev` agent with that brief.
4. **Review the result** (this is the gate, not the agent's claim): read the **diff**, re-run the
   tests + typecheck + relevant e2e, spot-check real output, confirm the acceptance criteria. Fix small
   issues inline; bounce big ones back with notes.
5. Hand to Stage 4 (review) then Stage 5 (QA).

## Reminder
The agent's final message is a claim, not proof. Trust the diff + the green tests + your own eyes.
