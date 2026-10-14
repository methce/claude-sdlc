# claude-sdlc

A **role-based agentic SDLC pipeline** for Claude Code, packaged as an installable plugin.
Turn ad-hoc "vibe coding" into a repeatable operating model: the **Stakeholder** states a
demand, agents move it through stages between a few human gates, and every step leaves an
artifact that traces back to intent.

Extracted from a real project and generalized. v0.5 — refine per project.

## The actors → Claude Code primitives

| Actor | Implemented as |
|---|---|
| **Stakeholder** (you) | Human approval **gates** (≈3 checkpoints) |
| **Orchestrator** (PO · Tech Lead · Eng Manager) | The main Claude Code session — boots via `/orchestrate`, switches hats via **skills** |
| **Designer** (optional) | External design tool (e.g. Claude Design) via a `/design-brief` handoff |
| **Devs** (jr/sr) | The `dev` **subagent** (Sonnet, own context/tools) — or, on a data/UI layer split, the optional `backend` + `frontend` subagents in its place |
| **Curator** | The `curator` **subagent** — keeps docs/comments true to code, via `/curate` |
| **Staff Engineer** | The `staff-engineer` **subagent** — keeps the architecture coherent, via `/staff-review` |

## The pipeline

| # | Stage | Skill | Artifact | Gate |
|---|---|---|---|---|
| 0 | Intake (PO) | `/intake` | `docs/specs/<slug>/PRD.md` | **Stakeholder approves** |
| 1 | Tech plan (TL) | `/techplan` | `…/TECHPLAN.md` + task briefs | self-review vs PRD |
| 2 | Design (if UI) | `/design-brief` | design brief + handoff | **Stakeholder picks** |
| 3 | Build | `/delegate` → `dev` | branch + diff + tests | **tests green** (hook) |
| 4 | Review (TL) | `/code-review`, `/simplify` (built-in) | review notes | review pass |
| 5 | QA | `/verify` (built-in) + `qa` | QA report | acceptance met |
| 6 | Sign-off | merge + docs | merged | **Stakeholder final ✓** |
| — | Coherence (any time) | `/curate`, `/staff-review` | REVIEW.md | per-pass |

**Cross-cutting additions in v0.2:** `/orchestrate` boots the session and holds all gates; `/curate`
and `/staff-review` are standing coherence passes (run after pivots + at milestones). For UI work,
Stage 2 uses a **contract-first** approach: the designer produces a complete state matrix + composition
layer; build is HTML-to-HTML to the approved contract; a **screenshot-harness** captures per-state
baselines for token-free drift detection.

**v0.4:** optional **`backend` + `frontend`** subagents for a data/UI layer split (use them in place of the
single `dev` on a layered codebase); a **claim-calibration** rule baked into every agent (numbers come from
commands not memory, never call a step "green" without its exit code, a subagent's report is *evidence* the
Orchestrator re-checks); `qa` **re-validates against HEAD** (a prior GO is stale once commits land); and two
Orchestrator directives — **catch the reactive loop → escalate to design** (a 2nd+ fix to the same subsystem
means stop patching and design it) and **variable-shape real-data coverage** (fixture-green ≠ verified; gate
on multiple real entities). v0.3 added boot resume-reconcile + an already-produced design pre-check.

Full spec: [`plugins/sdlc/PIPELINE.md`](plugins/sdlc/PIPELINE.md).

## Install

```bash
# add this marketplace (from GitHub, or a local path)
claude plugin marketplace add methce/claude-sdlc
# install the pipeline (user scope = all your projects; or --scope project)
claude plugin install sdlc@claude-sdlc
```

Then, in a project, **run `/sdlc-setup` once** — it scaffolds the operating-model section into your
`CLAUDE.md` and creates `docs/specs/README.md`, auto-detecting your test command. (The first session in
an un-configured project also reminds you to run it.) Prefer to do it by hand? Paste
`plugins/sdlc/templates/CLAUDE-operating-model.md` into your `CLAUDE.md` and copy
`plugins/sdlc/templates/specs-README.md` to `docs/specs/README.md`. Either way, then boot with
`/orchestrate`.

## Skills reference

| Skill | Stage | What it does |
|---|---|---|
| `/sdlc-setup` | setup | One-time: scaffold `CLAUDE.md` operating-model + `docs/specs/README.md`, auto-detect test cmd (idempotent) |
| `/intake` | 0 | Raw demand → PRD (Product Owner hat) |
| `/techplan` | 1 | Approved PRD → TECHPLAN + task briefs (Tech Lead hat) |
| `/design-brief` | 2 | UI demand → brief the designer + run the handoff |
| `/delegate` | 3 | TECHPLAN task → `dev` subagent brief + review |
| `/orchestrate` | boot | Boot the Orchestrator; reconstruct resume point; enforce directives |
| `/curate` | cross-cutting | Docs stale-guard: run lint + judgment sweep via `curator` subagent |
| `/staff-review` | cross-cutting | Architecture coherence: patterns, entrypoints, dead code, boundaries via `staff-engineer` |

## Adapt per project (important)
The skills/agents are **generic templates** — tune them: set your **test command** (the hook
defaults to `npm test`; override via `SDLC_TEST_CMD`), name your project's **reuse-these** helpers
in the `dev` agent + `/techplan`, point `/design-brief` at your design tool/repo, set up your
**screenshot harness** for UI work (Playwright, Cypress, or any capture tool), and configure your
**stale-reference lint** (the `/curate` skill uses whatever your project provides). The pipeline
is the default, not a tax — **scale the ceremony to the demand** (a one-line fix skips straight to the fix).

## Supply-chain note
Built from our own components — no third-party code ingested. Read the source before trusting any
plugin (including this one). Prefer the official marketplace + plugins you can audit.
