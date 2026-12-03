import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidTheme,
  resolveInitialTheme,
  THEME_META_COLORS,
  THEME_STORAGE_KEY,
} from './theme';

test('THEME_STORAGE_KEY and meta colors match specification', () => {
  assert.equal(THEME_STORAGE_KEY, 'dgh-theme');
  assert.equal(THEME_META_COLORS.light, '#FFF1A8');
  assert.equal(THEME_META_COLORS.dark, '#0A5C6B');
});

test('isValidTheme accepts only light and dark', () => {
  assert.equal(isValidTheme('light'), true);
  assert.equal(isValidTheme('dark'), true);
  assert.equal(isValidTheme('system'), false);
  assert.equal(isValidTheme(null), false);
});

test('resolveInitialTheme prioritizes saved choice over system preference', () => {
  assert.equal(resolveInitialTheme('light', true), 'light');
  assert.equal(resolveInitialTheme('dark', false), 'dark');
  assert.equal(resolveInitialTheme(null, true), 'dark');
  assert.equal(resolveInitialTheme(null, false), 'light');
  assert.equal(resolveInitialTheme('invalid', true), 'dark');
});
