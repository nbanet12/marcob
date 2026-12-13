import assert from 'node:assert/strict';
import test from 'node:test';
import { appearancePayload, readSavedMainStyle } from '../src/tweaks/settings.js';

test('saving the current main style keeps that snapshot beside the live tweaks', () => {
  const payload = appearancePayload(
    { bgColor: '#112233', shopCols: 999, gridLayout: 'editorial' },
    { bgColor: '#112233', gridLayout: 'editorial' },
  );
  assert.equal(payload.bgColor, '#112233');
  assert.equal(payload.shopCols, 6);
  assert.equal(payload.gridLayout, 'editorial');
  assert.equal(payload.savedMainStyle.bgColor, '#112233');
  assert.equal(payload.savedMainStyle.gridLayout, 'editorial');
  assert.equal(readSavedMainStyle(payload).bgColor, '#112233');
});

test('a missing main-style snapshot stays empty', () => {
  const payload = appearancePayload({ bgColor: '#abcdef' }, null);
  assert.equal(payload.savedMainStyle, null);
  assert.equal(readSavedMainStyle(payload), null);
  assert.equal(readSavedMainStyle({ savedMainStyle: [] }), null);
});
