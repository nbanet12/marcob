import assert from 'node:assert/strict';
import test from 'node:test';
import {
  containRect,
  defaultOutput,
  initialCrop,
  moveCrop,
  resizeCrop,
  sizeFromHeight,
  sizeFromWidth,
} from '../src/lib/imageCrop.js';

const bounds = { width: 1000, height: 800 };

test('an unset ratio starts with the whole image', () => {
  assert.deepEqual(initialCrop(1000, 800, null), { x: 0, y: 0, w: 1000, h: 800 });
});

test('a set ratio picks the largest centered frame', () => {
  const wide = initialCrop(1000, 1000, [16, 9]);
  assert.equal(wide.x, 0);
  assert.equal(wide.w, 1000);
  assert.ok(Math.abs(wide.w / wide.h - 16 / 9) < 0.03);
  assert.ok(wide.y > 200 && wide.y < 230);

  const tall = initialCrop(1000, 500, [9, 16]);
  assert.equal(tall.y, 0);
  assert.equal(tall.h, 500);
  assert.ok(tall.x > 300);
  assert.ok(Math.abs(tall.w / tall.h - 9 / 16) < 0.03);
});

test('9:16 and 9:19 presets keep a centered tall frame inside the image', () => {
  for (const ratio of [[9, 16], [9, 19]]) {
    const crop = initialCrop(2400, 1600, ratio);
    assert.equal(crop.y, 0);
    assert.equal(crop.h, 1600);
    assert.ok(crop.x > 0);
    assert.ok(crop.x + crop.w <= 2400);
    assert.ok(Math.abs(crop.w / crop.h - ratio[0] / ratio[1]) < 0.03);
  }
  const wide = initialCrop(2400, 1600, [9, 16]);
  const taller = initialCrop(2400, 1600, [9, 19]);
  assert.ok(taller.w < wide.w);
});

test('moving the frame stays inside the image', () => {
  const crop = { x: 10, y: 10, w: 200, h: 100 };
  assert.deepEqual(moveCrop(crop, -40, 20, bounds), { x: 0, y: 30, w: 200, h: 100 });
  assert.deepEqual(moveCrop(crop, 2000, 2000, bounds), { x: 800, y: 700, w: 200, h: 100 });
});

test('resizing a corner keeps the ratio and the image bounds', () => {
  const crop = { x: 100, y: 100, w: 320, h: 180 };
  const next = resizeCrop(crop, 'se', 80, 10, bounds, [16, 9]);
  assert.ok(next.w > crop.w);
  assert.ok(Math.abs(next.w / next.h - 16 / 9) < 0.03);
  assert.ok(next.x >= 0 && next.y >= 0);
  assert.ok(next.x + next.w <= bounds.width);
  assert.ok(next.y + next.h <= bounds.height);
});

test('output size follows the selection and stays within the upload limit', () => {
  const crop = { x: 0, y: 0, w: 1600, h: 900 };
  assert.deepEqual(sizeFromHeight(crop, 920), { width: 1636, height: 920 });
  assert.deepEqual(defaultOutput(crop, 920).height, 920);
  const huge = { x: 0, y: 0, w: 6000, h: 3000 };
  const sized = sizeFromWidth(huge, 6000);
  assert.equal(sized.width, 2400);
  assert.ok(sized.height <= 2400);
  assert.equal(defaultOutput(huge, 0).width, 2400);
});

test('the preview frame letterboxes the image inside the stage', () => {
  const frame = containRect(2000, 1000, 800, 800);
  assert.equal(frame.w, 800);
  assert.equal(frame.h, 400);
  assert.equal(frame.y, 200);
  assert.equal(frame.scale, 0.4);
});
