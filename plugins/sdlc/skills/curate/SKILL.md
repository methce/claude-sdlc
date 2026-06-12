---
name: curate
description: Run a curation pass — keep docs + comments TRUE to the current code (the stale-guard). Runs the project's stale-reference lint (if any), then fact-checks claims against the actual code/state, fixes contradictions + old-model prose, and grows the denylist. Use periodically (each milestone/reassessment, after an architecture pivot) or when you suspect docs have drifted. Delegates the deep sweep to the `curator` subagent.
---

# /curate — keep the docs true (Curator)

Stale references re-accrue through pivots; this is the standing defence. Cheap mechanical floor + a
judgment sweep the lint can't do. See `docs/specs/<your-stale-guard-slug>/PRD.md` for the project's
charter (adapt per project; create one if absent).

## Procedure
1. **Mechanical floor (always).** Run the project's stale-reference lint (e.g. `<your-stale-lint>`,
   adapt per project). If it is red, the authoritative docs carry a retired reference — fix to current
   reality before anything else. (This should also run in CI + the commit hook when the project has
   one set up.)
2. **Scope the pass.** Pick the target: a single doc/module, "what this milestone touched", or a full
   sweep. Right-size it — a one-paragraph drift is a direct fix; a post-pivot or milestone sweep is a
   real pass.
3. **Delegate the deep sweep** to the `curator` subagent with a self-contained brief: the scope, the
   recent pivot(s) to verify against, and "fact-check each claim against the ACTUAL code — don't trust
   prior comments". The curator fixes prose/comments + grows the denylist; it does **not** change
   product behaviour. For a tiny, obvious drift, just fix it inline instead of spawning.
4. **Maintain the guard.** If this session retired anything (a file, a script, a function, a pattern),
   ensure its token is added to the project's stale-lint denylist. When a hybrid changelog doc gets its
   epic history relocated to a spec, add it to the lint's authoritative set (adapt per project).
5. **Review + verify.** Read the curator's diff; confirm the stale lint is green and (if comments near
   code changed) the project's tests are green. Findings land in a `REVIEW.md` under the relevant spec.

## When to run
- After an **architecture pivot** (a retirement invalidates scattered prose at once — the highest-value
  moment).
- At each **milestone / reassessment** (a lighter periodic sweep).
- When the stale lint goes red, or a doc reads like it describes the old model.

## Quality bar
Verify before asserting (read the code, don't trust the claim). Don't rewrite `docs/specs/*` history —
fix pointers that lie. Behaviour never changes. The denylist grew if anything was retired.
