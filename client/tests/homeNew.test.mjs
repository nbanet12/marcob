import assert from 'node:assert/strict';
import test from 'node:test';
import { visibleFrameSrc } from '../src/lib/homeFrame.js';
import { newCategoryProducts } from '../src/lib/homeNew.js';

const products = [
  { id: 'a', cat: 'Rings', stockNew: true, visible: true },
  { id: 'b', cat: 'Rings', stockNew: false, visible: true },
  { id: 'c', cat: 'Objects', stockNew: true, visible: false },
];

test('new category stays empty until the dashboard switch is on', () => {
  assert.deepEqual(newCategoryProducts(products, { homeNewVisible: false }), []);
  assert.deepEqual(
    newCategoryProducts(products, { homeNewVisible: true }).map((item) => item.id),
    ['a'],
  );
});

test('a hidden frame image is not requested', () => {
  assert.equal(visibleFrameSrc('/web.jpg', '/mobile.jpg', false), '/web.jpg');
  assert.equal(visibleFrameSrc('/web.jpg', '/mobile.jpg', true), '/mobile.jpg');
  assert.equal(visibleFrameSrc('/web.jpg', '', true), '/web.jpg');
  assert.equal(visibleFrameSrc('/same.jpg', '/same.jpg', true), '/same.jpg');
});
