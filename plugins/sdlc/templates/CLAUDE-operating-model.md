<!-- Paste this section into your project's CLAUDE.md (tune the project-specific bits). -->

## Operating model — how a session runs

This project runs on a **role-based SDLC pipeline** (the `sdlc` plugin). Stakeholder states a demand →
PO `/intake` (PRD) → TL `/techplan` → `/design-brief` (if UI) → `/delegate` to the `dev` subagent →
`/code-review`+`/simplify` → `/verify`+`qa` → Stakeholder sign-off. Artifacts live in
`docs/specs/<slug>/` (the traceability spine). Three human gates (approve PRD · pick design · final
sign-off); everything else runs agent-to-agent. A verify-before-commit hook blocks committing broken
code. **Scale the ceremony to the demand** — a one-line fix skips straight to the fix.

<!-- Project-specific (fill in):
- Test command: <e.g. npm test> ; typecheck/lint: <...>
- Reuse-these helpers the dev/TL should grep for first: <names>
- Design tool + repo for /design-brief: <...>
-->
