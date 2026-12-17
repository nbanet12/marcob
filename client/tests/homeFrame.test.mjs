import assert from 'node:assert/strict';
import test from 'node:test';
import {
  frameLength,
  frameSources,
  heroFrameStyle,
  heroSlides,
  parseRatio,
  stickyFrameStyle,
} from '../src/lib/homeFrame.js';

test('ratio accepts width/height and rejects anything else', () => {
  assert.deepEqual(parseRatio('16/9'), [16, 9]);
  assert.deepEqual(parseRatio(' 4 / 5 '), [4, 5]);
  assert.equal(parseRatio('auto'), null);
  assert.equal(parseRatio('0/5'), null);
});

test('height uses the viewport when unset and clamps pixel values', () => {
  assert.equal(frameLength(0, '100dvh'), '100dvh');
  assert.equal(frameLength('', '920px'), '920px');
  assert.equal(frameLength(920, '100dvh'), '920px');
  assert.equal(frameLength(40, '100dvh'), '200px');
  assert.equal(frameLength(4000, '100dvh'), '1600px');
});

test('hero frame keeps web and mobile sizes apart', () => {
  const style = heroFrameStyle({
    heroMaxHeight: 880,
    heroMaxHeightMobile: 640,
    heroRatio: '16/9',
    heroRatioMobile: '3/4',
  });
  assert.equal(style['--hero-max'], '880px');
  assert.equal(style['--hero-max-mobile'], '640px');
  assert.equal(style['--hero-rw'], '16');
  assert.equal(style['--hero-rh-m'], '4');
  assert.equal(style['--hero-rw-m'], '3');
});

test('the third sticky frame keeps its own ratio', () => {
  const style = stickyFrameStyle({ stickyRatioC: '9/16' }, 'c');
  assert.equal(style['--frame-rw'], '9');
  assert.equal(style['--frame-rh'], '16');
  assert.equal(style['--frame-max'], '100dvh');
  assert.equal(style['--frame-max-mobile'], '420px');
});

test('sticky frame falls back to the screen height on the web', () => {
  const style = stickyFrameStyle({ stickyRatioB: '4/5' }, 'b');
  assert.equal(style['--frame-max'], '100dvh');
  assert.equal(style['--frame-max-mobile'], '420px');
  assert.equal(style['--frame-rw'], '4');
  assert.equal(style['--frame-rh'], '5');
});

test('hero slides keep the first pair and skip empty extras', () => {
  assert.deepEqual(heroSlides({
    heroImageUrl: '/a.jpg',
    heroImageUrlMobile: '/a-m.jpg',
    heroSlides: [
      { webUrl: '', mobileUrl: '' },
      { webUrl: '/b.jpg', mobileUrl: '' },
      { webUrl: '', mobileUrl: '/c-m.jpg' },
    ],
  }), [
    { web: '/a.jpg', mobile: '/a-m.jpg' },
    { web: '/b.jpg', mobile: '' },
    { web: '/c-m.jpg', mobile: '' },
  ]);
  assert.equal(heroSlides({ heroImageUrl: '/a.jpg' }).length, 1);
  assert.equal(heroSlides({}).length, 0);
});

test('a matching mobile url does not duplicate the image', () => {
  assert.deepEqual(frameSources('/a.jpg', ''), { web: '/a.jpg', mobile: '' });
  assert.deepEqual(frameSources('/a.jpg', '/a.jpg'), { web: '/a.jpg', mobile: '' });
  assert.deepEqual(frameSources('/a.jpg', '/b.jpg'), { web: '/a.jpg', mobile: '/b.jpg' });
  assert.deepEqual(frameSources('', '/b.jpg'), { web: '/b.jpg', mobile: '' });
});
