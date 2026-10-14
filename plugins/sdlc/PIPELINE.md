# Operating model — the agentic SDLC pipeline

How a Claude Code session runs on a project that installs this plugin. A **role-based pipeline**:
the Stakeholder states a demand, agents move it through stages between a few human gates, every step
leaves an artifact that traces back to intent.

## Actors

| Actor | Implemented as |
|---|---|
| **Stakeholder** | Human **approval gates** (≈3 checkpoints) |
| **Orchestrator** (PO · Tech Lead · Eng Manager) | The main session — boots via `/orchestrate`, switches hats via **skills**, runs + gates the pipeline |
| **Designer** (optional) | External design tool via `/design-brief` + handoff (adapt per project) |
| **Devs** (jr/sr) | The `dev` **subagent** (own context + tools) — or, on a project with a layer split, the `backend` + `frontend` subagents in its place |
| **Curator** | The `curator` **subagent** — keeps docs/comments true to code, via `/curate` |
| **Staff Engineer** | The `staff-engineer` **subagent** — keeps the code/architecture coherent, via `/staff-review` |

## The pipeline

| # | Stage | Skill | Artifact | Gate |
|---|---|---|---|---|
| 0 | **Intake** (PO) | `/intake` | `docs/specs/<slug>/PRD.md` | **Stakeholder approves** |
| 1 | **Tech plan** (TL) | `/techplan` | `…/TECHPLAN.md` + task briefs | self-review vs PRD |
| 2 | **Design** (if UI) | `/design-brief` | design brief + handoff | **Stakeholder picks** |
| 3 | **Build** | `/delegate` → `dev` | branch + diff + tests | **tests green** (hook) |
| 4 | **Review** (TL) | `/code-review` + `/simplify` (built-in) | review notes | review pass |
| 5 | **QA** | `/verify` (built-in) + `qa` | QA report | acceptance met |
| 5.5 | **Reality Gate** (anti-drift) | real-app capture vs the committed target | full-res real-app captures, human-gated | **delivery matches the TARGET in the REAL app** |
| 6 | **Sign-off** | merge + docs | merged + log | **Stakeholder final ✓** |

**Three human gates** (approve PRD · pick design · final sign-off); the rest runs agent-to-agent.

The **Orchestrator** is the role that runs this pipeline end-to-end. Boot it with `/orchestrate` at the
start of each session; it reconstructs the resume point and holds all the gates below.

## Reality Gate (Stage 5.5) — verify against the TARGET and the REAL app, never artifacts

Added after a post-mortem: an arc can pass *every* existing gate (unit + e2e green, staff + curator +
adversarial passes "clean", a recorded sign-off) while delivering a fraction of the agreed design — when
every check validates the code against the team's own **fixtures and agent self-reports** instead of the
**real running app** and the **committed design target**. Staff (architecture coherence) and Curator
(doc-truth) verify *internal consistency*; **none verify delivery-vs-target**. With workflows and
multi-agents in the loop, agents report "verified / done" and the gates rubber-stamp it. This gate closes
that hole. **Mandatory for any workflow/multi-agent-produced UI work**; owned by the Orchestrator +
Stakeholder; sits between QA (5) and Sign-off (6).

1. **The design target is a committed, version-controlled artifact.** The state-gallery / reference truth
   lives IN the repo (add gitignore exceptions for the truth files). A target that can be deleted or
   silently edited is not a target — if it's missing, STOP and re-establish it first.
2. **Verify against the REAL app, not fixtures.** Screenshot baselines + fixture-mounted component tests
   only prove the code matches *itself* (a snapshot-update will happily bless a broken layout). Every UI
   arc needs a **real-app gate** that drives the actual running app through its real render/data path (not
   injected state, not a fixture server), capturing the real screen at full resolution. The Orchestrator
   gates those captures **cell-by-cell against the committed target** — "captures passed" ≠ "matches the
   target", and a thumbnail is not a verification. (This complements the screenshot-harness pattern below,
   which alone is necessary-but-insufficient.)
3. **Agent / workflow output is EVIDENCE, not truth.** A subagent/workflow reporting "verified / done / N
   green" is an input the Orchestrator must INDEPENDENTLY confirm against reality before accepting.
   Nothing is "done" on a self-report — the specific failure multi-agents introduce.
4. **A human gate clears only with committed evidence.** Never record "Stakeholder approved / Gate
   cleared" without the proof (a filled acceptance checklist + tester + date, or a linked message). An
   orchestrator may never record an approval it did not witness.

Scale down only for non-UI or trivial changes — and say so out loud.

## Design-lock → design tool (the eternal visual reference — no stalling)

A locked design isn't "done" until it lives in TWO durable homes: the repo (Reality-Gate rule #1) AND the
team's design tool (e.g. Figma). The moment a design/gallery is **locked** (Stage-2 contract approved):
1. **Commit the gallery to the repo** (tracked, gitignore-exception) — local source of truth.
2. **Upload it to the design tool** as the design-system reference — the eternal visual source of record.
   This is the step teams habitually defer ("sync to the design tool later") — it is NOT optional and NOT
   deferrable; a locked design is uploaded in the same pass it is locked.
3. **On any later change, update the design tool too** — repo gallery and design-tool reference move
   together; neither drifts from the other.

Two durable homes makes design truth unloseable. (Originated from a post-mortem where per-section galleries
existed only as gitignored local files — no repo track, no design-tool copy — and were lost.)

## Conventions
- **Spec spine — one folder per feature:** `docs/specs/<slug>/` holds `PRD.md` → `TECHPLAN.md` →
  review notes → QA report. The traceability chain from intent to merged code.
- **Branch-per-arc**; review the diff + re-run tests before merge.
- **Push to remote every session.** `git push` your branch the same session you commit — local-only is a
  landmine and there's no win to hoarding commits locally; remote is the durable backstop. Branch pushes are
  safe; only the merge to the main branch is human-gated.
- **Scale ceremony to the demand.** A one-line fix skips straight to the fix — the pipeline is the
  default, not a tax.

## Contract-first UI (Stage 2 refinement)
When a task requires new or changed UI, the design stage produces a **complete** contract — not just a
set of frozen hero-state cells. A complete contract covers:
1. The **full state matrix**: every enumerated state the UI can render (loading, empty, error, edge
   cases, variants). A state not in the contract is a **design gap to flag**, not a state to improvise.
2. The **composition / behaviour / ease-of-access layer**: how states relate, transitions, layout rules,
   interactive groupings. The state gallery alone is necessary-but-insufficient; this layer is what
   prevents discovering the design at build time.

The Stakeholder gates the contract (hard stop). Build is then **HTML-to-HTML** (or equivalent) to the
approved contract — no interpretation. Any deviation is surfaced as a design gap, not an invention.

## Screenshot-harness verification pattern
For UI work, set up a per-state automated capture harness (adapt to your stack: Playwright, Cypress,
or any screenshot tool):
1. **Capture per state**: drive the app into each matrix state deterministically (fixtures, feature
   flags, or seed data) and screenshot the relevant surface.
2. **Human gate**: emit a compare page (app screenshot side-by-side with the design contract cell). The
   human reviews cell-by-cell and approves fidelity. **"Captures passed" ≠ "matches the contract"** —
   the human gate certifies fidelity to design intent.
3. **Snapshot baselines**: once approved, commit the captured screenshots as baselines. Future runs
   diff against them automatically — token-free drift guard. Use a tolerance threshold for
   font/subpixel noise (the human gate certifies intent; the baseline guards against drift, not
   zero-diff).

## One-consolidated-correction-pass rule
After any gate (design, build, QA), the Orchestrator does **one** consolidated correction pass with
the Stakeholder. If a second pass is needed, **stop and re-examine the process** before continuing —
the need for multiple passes indicates a process gap (underscoped contract, unclear acceptance criteria,
or a missing gate earlier in the pipeline).

## Standing coherence passes
- `/curate` + `curator` subagent — periodic docs/comments stale-guard. Run after an architecture pivot
  or at each milestone. Grows the project's stale-lint denylist whenever something is retired.
- `/staff-review` + `staff-engineer` subagent — periodic architectural coherence check. Looks for
  patterns applied half-way, competing/broken entrypoints, dead modules, boundary leaks. Run after a
  pivot or when "something feels messy".

## Delegation rules (Stage 3)
- **One subagent owns the working tree at a time** (no parallel writers).
- **Route by complexity:** `jr` (small, bounded) vs `sr` (cross-cutting, needs judgment). Gnarly/visual/
  feel work = the Orchestrator does it directly.
- **Route by layer (optional).** On a project with a clear data/UI split, delegate backend/data/contract/
  persistence briefs to the `backend` agent and renderer/state-boundary/design-handoff briefs to the
  `frontend` agent instead of the single `dev` agent. One owner per brief either way.
- **Every brief carries an acceptance test** + the PRD criteria + references. Reuse-first, no new deps.
- The Orchestrator **reviews the diff + re-runs tests** before anything merges.

## Gate enforcement
- The **verify-before-commit hook** (`hooks/`) blocks committing source changes unless tests pass.
  Set your test command via `$SDLC_TEST_CMD` (default `npm test`).

## Adapt per project
Tune the skills/agents to your stack: name your **reuse-these** helpers, set your test/lint commands,
point `/design-brief` at your design tool, configure your screenshot harness + stale-lint. The pipeline
is a template — refine it as you go.
