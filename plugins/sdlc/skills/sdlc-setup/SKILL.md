---
name: sdlc-setup
description: Scaffold the CURRENT project for the sdlc pipeline — add the Operating-model section to CLAUDE.md and create docs/specs/README.md (the traceability spine), auto-detecting the project's test command. Run this ONCE per project right after installing the sdlc plugin. Idempotent and safe to re-run; it never overwrites your own content.
---

# /sdlc-setup — wire this project for the pipeline

A one-time, **idempotent** setup pass. You scaffold two things into the current project, then hand off.
After this, the user boots every session with `/orchestrate`. Do NOT auto-commit — let them review the diff.

## Steps (in order)

1. **Project root = the current working directory.** Do all writes there. Confirm it's the repo the user
   means before writing.

2. **Check what already exists (idempotent — never duplicate, never clobber):**
   - Does `CLAUDE.md` contain the sentinel `<!-- sdlc-plugin configured -->` **or** a `## Operating model`
     heading?
   - Does `docs/specs/README.md` already exist?
   - If BOTH are present → report "already configured", skip to step 6, change nothing.

3. **Detect the test command** (best-effort, to fill the blank — don't guess wildly):
   - `package.json` with `scripts.test` → `npm test` (use `pnpm test` / `yarn test` if the matching
     lockfile is present).
   - else `pyproject.toml` / `pytest.ini` / `tox.ini` → `pytest`; `Cargo.toml` → `cargo test`;
     `go.mod` → `go test ./...`; else leave it as `<your test command>`.
   Remember what you found; you'll surface it in step 6.

4. **Write the Operating-model section into `CLAUDE.md`** using the block under *Content → CLAUDE.md* below:
   - No `CLAUDE.md` → create it with the block.
   - Exists, no Operating-model section → append it (blank line before).
   - Already has one → leave the prose; just make sure the sentinel line is present at its top.
   Substitute the test command you detected for `<TEST_CMD>`. Leave every other `<...>` as a TODO for the
   user — do not invent values.

5. **Create `docs/specs/README.md`** from the block under *Content → docs/specs/README.md* below (make the
   `docs/specs/` directory if needed). Skip if it already exists.

6. **Report + hand off**, concisely:
   - the files you created/updated,
   - the test command you set (and that the verify-before-commit hook reads `$SDLC_TEST_CMD` to override —
     set it if its runner exits non-zero on success),
   - the remaining `<...>` blanks in `CLAUDE.md` to fill in (reuse-these helpers · design tool · screenshot
     harness · stale-lint · real-data surface),
   - and that they can now start any session with **`/orchestrate`**.

---

## Content → `CLAUDE.md` (paste/append verbatim; substitute `<TEST_CMD>`)

````md
<!-- sdlc-plugin configured -->
## Operating model — how a session runs

This project runs on a **role-based SDLC pipeline** (the `sdlc` plugin). Boot with `/orchestrate` at the
start of each session. Stakeholder states a demand → PO `/intake` (PRD) → TL `/techplan` → `/design-brief`
(if UI) → `/delegate` to the `dev` subagent (or `backend` / `frontend` on a layered codebase) →
`/code-review` + `/simplify` → `/verify` + `qa` → Stakeholder sign-off. Artifacts live in
`docs/specs/<slug>/` (the traceability spine). Three human gates (approve PRD · pick design · final
sign-off); everything else runs agent-to-agent. A verify-before-commit hook blocks committing broken code.
**Scale the ceremony to the demand** — a one-line fix skips straight to the fix.

### Orchestrator directives (in force every session)
- **Contract-first for any UI.** Design the COMPLETE state matrix + composition/behaviour layer before
  building. Stakeholder gates the contract (hard stop). Build HTML-to-HTML to the approved contract. A
  state not in the contract is a design gap to flag — never improvise it.
- **One consolidated correction pass.** More than one pass at a gate means stop + re-examine the process.
- **Screenshot-harness verification.** Capture per state → human-approve → snapshot baselines for
  token-free drift guard. "Captures passed" ≠ "matches the contract" — the human gate certifies fidelity.
- **Delegate to protect context.** Bounded build → `dev` (or `backend` / `frontend`); design → the
  designer; docs → `curator`; architecture → `staff-engineer`. Write tight briefs; review the diff; hold
  the gate. A subagent's report is EVIDENCE you re-check, not truth.
- **Docs every task.** Update touched docs + the `docs/specs/<slug>/` resume point before declaring done.
- **Verify, don't trust.** Report faithfully; surface failures with evidence; never over-claim.
- **Catch the reactive loop.** A 2nd+ fix to the same subsystem in one session → stop patching and design
  the subsystem (`/intake` + `/techplan`), don't chase the next symptom.

<!-- Project-specific (fill in):
- Test command: <TEST_CMD> ; typecheck/lint: <...>
- Reuse-these helpers the dev/TL should grep for first: <names>
- Design tool + repo for /design-brief: <...>
- Screenshot/visual-diff harness: <e.g. Playwright spec + compare-gallery script>
- Stale-reference lint (for /curate): <your-stale-lint command, or "none yet">
- Read-only real-data dev surface (for live spot-checks without triggering pollers): <...>
-->
````

## Content → `docs/specs/README.md` (create verbatim)

`````md
# docs/specs/ — the traceability spine

One folder per feature/demand: `docs/specs/<slug>/`. It accumulates the artifacts as the demand moves
through the pipeline: `PRD.md` (intake) → `TECHPLAN.md` (tech plan) → review notes → QA report. Slug =
short-kebab. Keep specs after shipping — they're the record from intent to merged code.

---

## `PRD.md` template (Stage 0 — `/intake`)

```md
# PRD — <feature>
Status: draft | approved · Stakeholder: · Date:

## Problem / why
<the demand in one paragraph — the user pain or product goal>

## Users & job-to-be-done
<who hits this, what they're trying to do>

## Scope
- In:  <what we will do>
- Out: <explicit non-goals>

## Acceptance criteria
<numbered, testable. Prefer Given/When/Then. These become the QA checklist + the dev's done-bar.>
1. Given … when … then …

## Success signal
<how we know it worked>

## Open questions
<anything needing a Stakeholder decision before/at the gate>
```

## `TECHPLAN.md` template (Stage 1 — `/techplan`)

```md
# Tech plan — <feature>   (← PRD: ./PRD.md)

## Approach
<the chosen approach + why; alternatives rejected>

## Impact map
- Files/modules touched: <list>
- Data / contract changes: <list, or none>
- Architecture note: <new pattern? update arch docs?>

## Test strategy
<what proves it: which unit/integration/e2e; the acceptance test per task>

## Task breakdown
| # | Task | Size | Owner | Acceptance test |
|---|---|---|---|---|
| 1 | … | jr/sr/self | dev / orchestrator | <the failing test or concrete check> |

## Risks / rollout
<what could break; branch/merge plan>
```

Review notes + QA report go in the same folder (`REVIEW.md`, `QA.md`) or appended to the TECHPLAN.
`````

> Maintainer note: these two blocks mirror `plugins/sdlc/templates/*` (for manual copy). Keep them in sync.
