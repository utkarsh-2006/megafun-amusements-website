// Scratch output must never reach production styles. Tailwind scans every file that git does not
// ignore; a preview build left in .tmp/ once added ~85 KB of unused rules to the production CSS.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('.tmp/ is git-ignored and excluded from the Tailwind scan', () => {
  const ignore = readFileSync('.gitignore', 'utf8').split(/\r?\n/).map((l) => l.trim());
  assert.ok(ignore.includes('.tmp/'), '.gitignore must list .tmp/');
  const css = readFileSync('src/styles/global.css', 'utf8');
  for (const dir of ['.tmp', 'dist', 'dist-preview']) assert.match(css, new RegExp(`@source not '\\.\\./\\.\\./${dir.replace('.', '\\.')}'`), `global.css must exclude ${dir}`);
});
