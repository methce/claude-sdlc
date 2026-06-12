---
name: staff-review
description: Run an architectural-coherence pass (Staff Engineer / Architect) — the high-altitude complement to /curate. Steps back to check that patterns are applied consistently, there's one way to do things (not competing/broken ones), the dev-infra/config is sane, and there's no module-level dead code or boundary leak. Use at a milestone/reassessment, after a pivot, or when something "feels messy". Delegates the deep sweep to the `staff-engineer` subagent.
---

# /staff-review — keep the architecture coherent (Staff Engineer)

Per-diff review catches bugs; the Curator keeps docs true. This catches **coherence rot** — patterns
applied half-way, competing/broken entrypoints, dead modules, boundary leaks — the stuff only visible
from altitude. Charter: see `plugins/sdlc/agents/staff-engineer.md`.

## Procedure
1. **Scope the pass.** A subsystem, "what this milestone touched", the dev-infra, or a full sweep.
   Right-size it — a focused review beats a sprawling one.
2. **Delegate to the `staff-engineer` subagent** with a self-contained brief: the scope, the recent
   pivots to check consistency against, and "read the actual code + trace runtime; verify, don't
   theorize; check the blast radius before any destructive command". It fixes low-risk coherence issues
   directly and **flags behaviour-changing refactors for sign-off**.
3. **Review its report** (the gate): read the diff, confirm the fixes are coherence-only (no surprise
   behaviour change), and that the project's test suite (+ stale lint if present) are green.
4. **Decide the flagged refactors** with the Stakeholder — the big ones are a human call.
5. Keep `ARCHITECTURE.md` current for any pattern/boundary it enforced.

## When to run
- **After a pivot** (a new pattern lands → is it applied everywhere, or half-way?).
- At a **milestone / reassessment**, or when the Stakeholder senses mess (competing entrypoints, a
  broken config, "why are there two ways to do this?").
- Pairs well with `/curate` (run the Curator for docs, the Staff Engineer for the code/architecture).

## Quality bar
Verify against the code, not the prose. No silent behaviour changes — flag those. Leave it more
coherent than you found it: one pattern, one way, one home.
