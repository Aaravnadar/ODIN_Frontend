import assert from 'node:assert/strict';
import { test } from 'node:test';

import { readFileSync } from 'node:fs';

import { isChristmas } from '../js/season.js';

// The theme script's own presets, read from its source, so the test follows the real colours
const source = readFileSync(new URL('../../../../assets/js/user-preferences.js', import.meta.url), 'utf8');
const presets = Object.fromEntries(
  [...source.slice(source.indexOf('const PRESETS = {'), source.indexOf('const SEASONAL_THEMES')).matchAll(
    /^\s*'?([A-Za-z ]+)'?: \{\s*bg: '(#[0-9a-fA-F]+)', text: '(#[0-9a-fA-F]+)',[\s\S]*?accent: '(#[0-9a-fA-F]+)'/gm,
  )].map(([, name, bg, text, accent]) => [name, { bg, text, accent }]),
);

// An html element with a theme's colours written on it, as the theme script writes them
function root(theme) {
  const written = theme
    ? { '--pref-bg-color': theme.bg, '--pref-text-color': theme.text, '--pref-accent-color': theme.accent }
    : {};
  return { style: { getPropertyValue: (name) => written[name] ?? '' } };
}

test('the test reads the presets of the theme script, the Christmas one among them', () => {
  assert.ok(Object.keys(presets).length >= 8, Object.keys(presets).join(', '));
  assert.ok(presets.Christmas);
});

test('the Christmas theme counts as Christmas, however its colours are written', () => {
  assert.equal(isChristmas(root(presets.Christmas), presets), true);
  const { bg, text, accent } = presets.Christmas;
  assert.equal(isChristmas(root({ bg: ` ${bg.toUpperCase()} `, text, accent }), presets), true);
});

test('no other preset counts as Christmas, and neither does a page with no theme', () => {
  for (const [name, theme] of Object.entries(presets)) {
    if (name === 'Christmas') continue;
    assert.equal(isChristmas(root(theme), presets), false, name);
  }
  assert.equal(isChristmas(root(null), presets), false);
});

test('a theme that shares only some of the Christmas colours does not count', () => {
  const { bg, text, accent } = presets.Christmas;
  assert.equal(isChristmas(root({ bg, text, accent: '#123456' }), presets), false);
  assert.equal(isChristmas(root({ bg: '#123456', text, accent }), presets), false);
  assert.equal(isChristmas(root({ bg, text: '#123456', accent }), presets), false);
});

test('without the theme script, or without a Christmas preset, nothing counts as Christmas', () => {
  assert.equal(isChristmas(root(presets.Christmas), undefined), false);
  assert.equal(isChristmas(root(presets.Christmas), { Midnight: presets.Midnight }), false);
  assert.equal(isChristmas(root(null), { Christmas: {} }), false);
});

test('the Santa script asks for the Christmas theme before it shows', () => {
  const santa = readFileSync(new URL('../js/santa.js', import.meta.url), 'utf8');
  assert.match(santa, /import \{ isChristmas \} from '\.\/season\.js';/);
  assert.match(santa, /if \(!enabled \|\| !festive\(\) \|\|/);
});
