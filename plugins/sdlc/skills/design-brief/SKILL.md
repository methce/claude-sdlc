---
name: design-brief
description: Stage 2 of the SDLC pipeline (PIPELINE.md) — when a task needs new or changed UI. Produce a tight design brief for your design tool (e.g. Claude Design), grounded in references, then drive the handoff back into the repo. Use when the tech plan calls for design work before building.
---

# /design-brief — brief the designer + run the handoff

The **Designer** is an external design tool (e.g. Claude Design at claude.ai/design). It ideates;
Claude Code lands the result.

## Procedure
1. **Write the brief** — the input that makes a good drop: the problem, the concrete ask, hard
   constraints to KEEP (design tokens, colour/semantics, type, structure, responsiveness), and 2–3
   directions to explore. Ground it in your reference material (in-product references, the current
   design for continuity, external inspiration). Commit the brief where the designer can read it.
2. **Hand off.** The designer produces drops; with Claude Design, export the **"Hand off to Claude
   Code"** bundle (a URL → a gzipped tar: README + chat + project). Fetch + unpack it; **read the
   README + chat first** — intent lives in the chat, not just the final files.
3. **Land it.** Preserve the drop in your repo (a folder per drop) + index it; if you have design-tool
   write access (e.g. Figma MCP), mirror it there too.
4. **STOP at the gate.** Present the directions; ask the Stakeholder to **pick** before implementation.

## Note
A web design tool is typically **read-only** for your repo and can't push commits — Claude Code is the
write-capable spoke. The handoff (download/paste, or a shared repo/canvas) is the bridge.
