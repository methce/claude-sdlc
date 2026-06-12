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
| **Devs** (jr/sr) | The `dev` **subagent** (own context + tools) |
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
| 6 | **Sign-off** | merge + docs | merged + log | **Stakeholder final ✓** |

**Three human gates** (approve PRD · pick design · final sign-off); the rest runs agent-to-agent.

The **Orchestrator** is the role that runs this pipeline end-to-end. Boot it with `/orchestrate` at the
start of each session; it reconstructs the resume point and holds all the gates below.

## Conventions
- **Spec spine — one folder per feature:** `docs/specs/<slug>/` holds `PRD.md` → `TECHPLAN.md` →
  review notes → QA report. The traceability chain from intent to merged code.
- **Branch-per-arc**; review the diff + re-run tests before merge.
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
- **Every brief carries an acceptance test** + the PRD criteria + references. Reuse-first, no new deps.
- The Orchestrator **reviews the diff + re-runs tests** before anything merges.

## Gate enforcement
- The **verify-before-commit hook** (`hooks/`) blocks committing source changes unless tests pass.
  Set your test command via `$SDLC_TEST_CMD` (default `npm test`).

## Adapt per project
Tune the skills/agents to your stack: name your **reuse-these** helpers, set your test/lint commands,
point `/design-brief` at your design tool, configure your screenshot harness + stale-lint. The pipeline
is a template — refine it as you go.
