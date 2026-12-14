import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_CALCULATOR_STATE, stepCalculator } from './calculator';
import { getAccentPalette, getWallpaperUrl } from './sections';
import {
  filterProjects,
  getAdjacentGalleryId,
  validateContactForm,
} from './sectionsContent';

test('stepCalculator handles arithmetic, decimals, percent, and division by zero', () => {
  let state = INITIAL_CALCULATOR_STATE;
  for (const key of ['1', '2', '+', '8', '='] as const) {
    state = stepCalculator(state, key);
  }
  assert.equal(state.display, '20');

  state = stepCalculator(state, '/');
  state = stepCalculator(state, '0');
  state = stepCalculator(state, '=');
  assert.equal(state.display, 'Error');
  assert.equal(state.error, true);

  state = stepCalculator(state, '5');
  assert.equal(state.display, '5');
  assert.equal(state.error, false);

  state = stepCalculator(state, 'percent');
  assert.equal(state.display, '0.05');
});

test('validateContactForm rejects invalid inputs and accepts valid submissions', () => {
  const bad = validateContactForm({ name: 'A', email: 'invalid', message: 'hi' });
  assert.equal(bad.valid, false);
  assert.equal(bad.errors.name, 'required');
  assert.equal(bad.errors.email, 'invalid');
  assert.equal(bad.errors.message, 'short');

  const good = validateContactForm({
    name: 'Azizbek',
    email: 'azizbek@example.com',
    message: 'Assalomu alaykum, hamkorlik haqida yozmoqchi edim.',
  });
  assert.equal(good.valid, true);
});

test('filterProjects and getAdjacentGalleryId navigate cleanly', () => {
  assert.equal(filterProjects('all').length, 4);
  assert.equal(filterProjects('mobile').length, 2);

  const nextId = getAdjacentGalleryId('gal-titanium', 'next');
  assert.equal(nextId, 'gal-orb');
  const wrappedPrev = getAdjacentGalleryId('gal-titanium', 'prev');
  assert.equal(wrappedPrev, 'gal-obsidian');
});

test('getWallpaperUrl and getAccentPalette resolve valid visual tokens', () => {
  assert.ok(getWallpaperUrl('aurora', 'dark').includes('wallpaper_aurora_glass'));
  assert.ok(getWallpaperUrl('classic', 'light').includes('liquid_glass_light_wallpaper'));
  assert.equal(getAccentPalette('violet').id, 'violet');
});
