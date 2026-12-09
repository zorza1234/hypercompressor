import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  PASSPORT_PRESETS,
  computeHeadTiltDeg,
  computePassportTransform,
  computePrintSheetLayout
} from '../assets/passport-core.js';

test('computeHeadTiltDeg returns compensating angle to level tilted eyes', () => {
  assert.equal(computeHeadTiltDeg([{ x: 0.4, y: 0.4 }, { x: 0.6, y: 0.4 }], 1000, 1000), 0);
  // Right side of image lower than left -> negative tilt correction (counter-clockwise)
  const deg = computeHeadTiltDeg([{ x: 0.4, y: 0.4 }, { x: 0.6, y: 0.435 }], 1000, 1000);
  assert.ok(deg < -8 && deg > -12, 'expected ~ -9.9 deg, got ' + deg);
  // Extreme angle is clamped safely
  assert.equal(computeHeadTiltDeg([{ x: 0.4, y: 0.1 }, { x: 0.45, y: 0.9 }], 1000, 1000), -25);
});

test('computePassportTransform handles both face detections and fallback cover fit', () => {
  const preset = PASSPORT_PRESETS[0]; // 413x531
  const fallback = computePassportTransform(1000, 1000, 413, 531, null, preset);
  assert.equal(fallback.detected, false);
  assert.equal(fallback.angleDeg, 0);

  const det = {
    boundingBox: { originX: 350, originY: 250, width: 300, height: 340 },
    keypoints: [{ x: 0.43, y: 0.39 }, { x: 0.57, y: 0.40 }]
  };
  const aligned = computePassportTransform(1000, 1000, 413, 531, det, preset);
  assert.equal(aligned.detected, true);
  assert.ok(aligned.scale > 0.5 && aligned.scale < 1.5);
  assert.ok(aligned.angleDeg < 0);
});

test('computePrintSheetLayout packs 35x45mm (8x) and US 2x2 (4x) on 4x6 300-DPI sheet', () => {
  const india = computePrintSheetLayout(413, 531, 1800, 1200);
  assert.equal(india.tiles.length, 8);
  assert.equal(india.tileW, 413);

  const us = computePrintSheetLayout(600, 600, 1800, 1200);
  assert.equal(us.tiles.length, 4);
  assert.equal(us.tileW, 600);
});

test('Free Passport Photo Maker page, DOM IDs, camera permission, article and sitemap build cleanly', () => {
  const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
  const perm = vercel.headers[0].headers.find(h => h.key === 'Permissions-Policy').value;
  assert.ok(perm.includes('camera=(self)'), 'vercel.json must allow camera=(self)');

  const html = fs.readFileSync('public/free-passport-photo-maker.html', 'utf8');
  for (const part of ['FAQPage', 'WebApplication', '/assets/passport-maker.js', 'camera-overlay', 'pp-preview-canvas']) {
    assert.ok(html.includes(part), 'missing ' + part);
  }

  const js = fs.readFileSync('assets/passport-maker.js', 'utf8');
  const ids = new Set([...js.matchAll(/\$\(\s*['"]([a-z0-9-]+)['"]\s*\)/g)].map(m => 'pp-' + m[1]));
  assert.ok(ids.size > 25);
  for (const id of ids) {
    assert.ok(html.includes(`id="${id}"`), `Missing DOM element id="${id}" in free-passport-photo-maker.html`);
  }

  assert.ok(fs.readFileSync('sitemap.xml', 'utf8').includes('/free-passport-photo-maker</loc>'));
  const blogHtml = fs.readFileSync('public/blog/free-passport-photo-maker-online-camera-size-guide.html', 'utf8');
  assert.ok(blogHtml.includes('BlogPosting'));
  assert.ok(blogHtml.includes('href="/free-passport-photo-maker"'));
});
