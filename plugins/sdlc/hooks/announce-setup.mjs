#!/usr/bin/env node
// SDLC pipeline — SessionStart nudge. The first time a session opens in a project that
// installed the plugin but hasn't been scaffolded yet, point the user at `/sdlc-setup`.
// Goes silent once the project is configured (or inside the plugin's own dev repo).
// Never blocks a session — any error is swallowed and we exit 0.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

try {
  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();

  // Don't nag inside the plugin's own development repo.
  if (existsSync(join(root, '.claude-plugin', 'marketplace.json'))) process.exit(0);

  // Configured if the specs spine exists OR CLAUDE.md carries our sentinel.
  let configured = existsSync(join(root, 'docs', 'specs', 'README.md'));
  if (!configured) {
    try {
      configured = readFileSync(join(root, 'CLAUDE.md'), 'utf8').includes('sdlc-plugin configured');
    } catch { /* no CLAUDE.md yet */ }
  }
  if (configured) process.exit(0); // already set up — stay silent

  const msg =
    'The `sdlc` pipeline plugin is installed, but this project is not scaffolded for it yet. ' +
    'Briefly let the user know (once) that they can run the `/sdlc-setup` skill to wire it up: ' +
    'it adds an Operating-model section to CLAUDE.md and creates docs/specs/README.md (the ' +
    'traceability spine), auto-detecting the test command. After setup, start each session with ' +
    '`/orchestrate`. If they are not doing pipeline work right now, just mention it is available ' +
    'and carry on — do not push it.';

  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: msg }
  }));
} catch { /* never block a session on this hint */ }
process.exit(0);
