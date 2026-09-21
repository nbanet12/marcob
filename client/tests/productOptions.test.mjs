import test from 'node:test';
import assert from 'node:assert/strict';
import { configuredPrice, optionLabel, selectionSummary } from '../src/lib/productOptions.js';
import { normalizeSizeStock, stockForSize } from '../src/lib/productAvailability.js';

test('detail, set, and checkout selection prices include all three surcharges', () => {
  const product = {
    price: 100000,
    materials: [{ label: 'Gold', additionalPrice: 40000 }],
    sizes: [{ label: 'M', quantity: 0, additionalPrice: 1000, unlimited: true }],
    gemstones: [{ label: 'Ruby', additionalPrice: 5000 }],
  };
  assert.equal(configuredPrice(product, { material: 'Gold', size: 'M', gemstone: 'Ruby' }), 146000);
  assert.equal(normalizeSizeStock(product)[0].additionalPrice, 1000);
  assert.equal(stockForSize(product, 'M'), Infinity);
  assert.equal(optionLabel(product.materials[0]), 'Gold (+40,000원)');
  assert.equal(selectionSummary({ materialLabel: 'Gold', sizeLabel: 'M', gemstoneLabel: 'Ruby' }), 'Gold · M · Ruby');
  assert.equal(stockForSize({ sizes: [{ label: 'One', quantity: 999 }] }, 'One'), 999);
});
