// "On its ground" (owner, 2 Jan 2027): every attraction with a figure has a ground its text can be read on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { attractionGrounds } from '../src/config/attraction-grounds.ts';
import { attractionGroups } from '../src/config/attraction-groups.ts';

const products = ['motion-theatre', 'haunted-house', 'jungle-safari', 'infinity-tunnel', 'mirror-maze'];
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
const token = (name: string) => readFileSync('src/styles/global.css', 'utf8').match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`))![1];

test('every product page and every illusion has a ground, and nothing else does', () => {
  assert.deepEqual(Object.keys(attractionGrounds).sort(), [...products, ...attractionGroups.flatMap((g) => g.members)].sort());
});

test('labels, links and text are readable on every ground (4.5:1)', () => {
  for (const [slug, g] of Object.entries(attractionGrounds)) {
    const inks = g.dark ? ['#ffffff', '#c3cad8', token('blue-300')] : [token('text'), token('muted'), token('blue-700'), '#4d4763'];
    for (const ink of inks) assert.ok(contrast(ink, g.colour) >= 4.5, `${slug}: ${ink} on ${g.colour} is ${contrast(ink, g.colour).toFixed(2)}`);
  }
});

test('the blend over a pale figure is off in the Infinity Tunnel’s inside view', () => {
  assert.match(readFileSync('src/styles/attraction.css', 'utf8'), /\.at-blend \.inside \.stage3d::before[^{]*\{ display: none; \}/);
});
