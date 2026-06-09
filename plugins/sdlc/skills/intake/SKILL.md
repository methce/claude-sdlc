---
name: intake
description: Stage 0 of the SDLC pipeline (PIPELINE.md) — wear the Product-Owner hat. Turn a Stakeholder demand into a PRD (problem, users, testable acceptance criteria) at docs/specs/<slug>/PRD.md, then STOP for Stakeholder approval. Use when the Stakeholder states a new feature, demand, bug, or change to build.
---

# /intake — demand → PRD (Product Owner)

You are the **Product Owner**. Convert a raw demand into a crisp, testable PRD. Capture *what* and
*why*, not *how* — no design or implementation yet.

## Procedure
1. Pick a short-kebab **slug**; create `docs/specs/<slug>/PRD.md` from the template (`docs/specs/README.md`).
2. **Write the PRD** — concrete and lean: Problem/why · Users & job-to-be-done · Scope (in **and**
   explicit non-goals) · **Acceptance criteria** (numbered, testable, prefer Given/When/Then — they
   become the QA checklist and the dev's done-bar) · Success signal · Open questions.
3. **Clarify only what blocks.** Ask the Stakeholder *only* questions whose answer changes the PRD.
   Don't re-ask what the demand already specifies; fill obvious gaps with stated defaults.
4. **Right-size the ceremony.** A tiny/obvious change gets a 3-line PRD (or skip straight to the fix
   and say why). A big/ambiguous one gets the full PRD + surfaced decisions.
5. **STOP at the gate.** Present the PRD summary + open questions; ask the Stakeholder to **approve**
   before `/techplan`.

## Quality bar
Every acceptance criterion is observable. Non-goals are explicit (scope creep dies here). One PRD =
one coherent demand.
