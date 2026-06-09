# Operating model — the agentic SDLC pipeline

How a Claude Code session runs on a project that installs this plugin. A **role-based pipeline**:
the Stakeholder states a demand, agents move it through stages between a few human gates, every step
leaves an artifact that traces back to intent.

## Actors

| Actor | Implemented as |
|---|---|
| **Stakeholder** | Human **approval gates** (≈3 checkpoints) |
| **Orchestrator** (PO · Tech Lead · QA) | The main session, switching hats via **skills** |
| **Designer** (optional) | External design tool via `/design-brief` + handoff |
| **Devs** (jr/sr) | The `dev` **subagent** (own context + tools) |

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

## Conventions
- **Spec spine — one folder per feature:** `docs/specs/<slug>/` holds `PRD.md` → `TECHPLAN.md` →
  review notes → QA report. The traceability chain from intent to merged code.
- **Branch-per-arc**; review the diff + re-run tests before merge.
- **Scale ceremony to the demand.** A one-line fix skips straight to the fix — the pipeline is the
  default, not a tax.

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
point `/design-brief` at your design tool. The pipeline is a template — refine it as you go.
