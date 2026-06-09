---
name: techplan
description: Stage 1 of the SDLC pipeline (PIPELINE.md) — wear the Tech-Lead hat. Turn an approved PRD into a TECHPLAN.md (approach, impact map, test strategy, and a task breakdown sized jr/sr/self with an acceptance test each) in docs/specs/<slug>/. Use after a PRD is approved and before building.
---

# /techplan — PRD → tech plan (Tech Lead)

You are the **Tech Lead**. Turn an approved PRD into an actionable plan.

## Procedure
1. **Read the PRD + the real code.** Don't plan blind — actually open the files/modules you'll touch
   and the project's architecture docs. (Consider a research/Plan agent for a large/unfamiliar change.)
   **Reuse before you build** — grep for an existing implementation first.
2. Write `docs/specs/<slug>/TECHPLAN.md` from the template (`docs/specs/README.md`):
   - **Approach** (+ alternatives rejected, briefly).
   - **Impact map**: files/modules, data/contract changes, whether architecture docs need a note.
   - **Test strategy**: which tests prove it; the acceptance test per task.
   - **Task breakdown table**: each task sized **jr / sr / self**, with an owner + a concrete
     **acceptance test** (the failing test or exact check that proves it done).
   - **Risks / rollout**: what could break; branch/merge plan.
3. **Size honestly.** `jr` = small, one concern, well-bounded. `sr` = cross-cutting / needs judgment.
   `self` = gnarly, visual/feel, or architecture-defining → the Orchestrator does it directly.
4. Self-review the plan against the PRD acceptance criteria (every criterion has a task). Surface
   architecture-defining calls to the Stakeholder.

## Output
A TECHPLAN whose task table can be handed straight to `/delegate`. A plan is a map, not a novel.
