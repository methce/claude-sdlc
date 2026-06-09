#!/usr/bin/env node
// SDLC pipeline — PreToolUse(Bash) gate. Blocks `git commit` of SOURCE changes unless the
// project's test command passes. Docs/markdown-only commits pass straight through.
//
// Test command: $SDLC_TEST_CMD (default `npm test`). Gates on EXIT CODE — works for most
// runners. If your runner exits non-zero on success (e.g. Node's --test-force-exit), set
// SDLC_TEST_CMD to a wrapper that exits 0 only when green, or fork this script to parse output.
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

let data = {};
try { data = JSON.parse(readFileSync(0, 'utf8') || '{}'); } catch {}
const cmd = (data.tool_input && data.tool_input.command) || '';
if (!/\bgit\s+commit\b/.test(cmd)) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const sh = (c) => execSync(c, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

let staged = '';
try { staged = sh('git diff --cached --name-only'); } catch { process.exit(0); }
const files = staged.split('\n').filter(Boolean);
if (files.length === 0) process.exit(0);
// docs / markdown-only commit → let it through (the gate is for code, not prose)
if (files.every((f) => /\.(md|mdx|txt)$/i.test(f) || /^docs\//.test(f))) process.exit(0);

const testCmd = process.env.SDLC_TEST_CMD || 'npm test';
try { sh(testCmd); } catch (e) {
  process.stderr.write(
    `⛔ verify-before-commit: \`${testCmd}\` failed — commit blocked (SDLC Stage-3 gate).\n` +
    'Fix the tests, then commit again. Tail:\n' +
    String((e.stdout || '') + (e.stderr || '')).split('\n').slice(-14).join('\n') + '\n'
  );
  process.exit(2); // block the commit
}
process.exit(0);
