import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  CANVAS_W,
  CANVAS_H,
  getBaseMargins,
  getSafeZoneSpec,
  computeMediaPlacement,
  detectTextBoxCollision
} from '../assets/safezone-core.js';

test('platform safe-zone margins match 2026 1080x1920 pixel specs', () => {
  assert.deepEqual(getBaseMargins('reels', 'organic'), { top: 210, bottom: 440, left: 35, right: 120 });
  assert.deepEqual(getBaseMargins('reels', 'strict'), { top: 269, bottom: 672, left: 65, right: 65 });
  assert.deepEqual(getBaseMargins('shorts', 'organic'), { top: 288, bottom: 380, left: 60, right: 120 });
  assert.deepEqual(getBaseMargins('shorts', 'strict'), { top: 288, bottom: 672, left: 48, right: 192 });
  assert.deepEqual(getBaseMargins('tiktok', 'organic'), { top: 150, bottom: 320, left: 60, right: 120 });
  assert.deepEqual(getBaseMargins('tiktok', 'strict'), { top: 240, bottom: 660, left: 120, right: 180 });
});

test('universal safe zone takes strictest intersection across all 3 platforms', () => {
  assert.deepEqual(getBaseMargins('universal', 'organic'), { top: 288, bottom: 440, left: 60, right: 120 });
  assert.deepEqual(getBaseMargins('universal', 'strict'), { top: 288, bottom: 672, left: 120, right: 192 });

  const uOrganic = getSafeZoneSpec({ platform: 'universal', mode: 'organic' });
  assert.equal(uOrganic.activeSafeRect.width, CANVAS_W - 60 - 120);
  assert.equal(uOrganic.activeSafeRect.height, CANVAS_H - 288 - 440);
});

test('Reels 3:4 profile grid crop and Long caption simulator expand danger margins cleanly', () => {
  const withGrid = getSafeZoneSpec({ platform: 'reels', mode: 'organic', reelsGridCrop: true });
  assert.equal(withGrid.gridCrop, 240);
  assert.equal(withGrid.effective.top, 240);

  const withLongCaption = getSafeZoneSpec({ platform: 'shorts', mode: 'organic', captionLength: 'long' });
  assert.ok(withLongCaption.effective.bottom > 380);
});

test('computeMediaPlacement detects 9:16 vs non-9:16 and calculates Fit/Fill framing', () => {
  const exact = computeMediaPlacement(1080, 1920, 'fill');
  assert.equal(exact.isNineSixteen, true);
  assert.equal(exact.drawW, 1080);
  assert.equal(exact.drawH, 1920);

  const landscape = computeMediaPlacement(1920, 1080, 'fit');
  assert.equal(landscape.isNineSixteen, false);
  assert.equal(landscape.drawW, 1080);
  assert.ok(landscape.drawH < 1920);

  const cropped = computeMediaPlacement(1920, 1080, 'fill', -1, 0);
  assert.equal(cropped.drawH, 1920);
  assert.ok(cropped.drawW > 1080);
  assert.ok(cropped.drawX < 0);
});

test('detectTextBoxCollision flags safe vs overlapping edges in real time', () => {
  const spec = getSafeZoneSpec({ platform: 'tiktok', mode: 'organic', captionLength: 'short' });
  const safeBox = { x: 200, y: 400, width: 600, height: 180 };
  assert.equal(detectTextBoxCollision(safeBox, spec).safe, true);

  const badBox = { x: 20, y: 120, width: 980, height: 1550 };
  const res = detectTextBoxCollision(badBox, spec);
  assert.equal(res.safe, false);
  assert.ok(res.edges.includes('Top'));
  assert.ok(res.edges.includes('Left'));
  assert.ok(res.edges.includes('Right'));
  assert.ok(res.edges.includes('Bottom'));
});

test('safe-zone tool, Exclusive section, blog article and XML sitemaps are built', () => {
  const slug = 'reels-shorts-tiktok-safe-zone-checker';
  const articleSlug = 'blog/reels-shorts-tiktok-safe-zone-guide-2026';
  const indexHtml = fs.readFileSync('public/index.html', 'utf8');
  const toolHtml = fs.readFileSync(`public/${slug}.html`, 'utf8');
  const postHtml = fs.readFileSync(`public/${articleSlug}.html`, 'utf8');
  const sitemap = fs.readFileSync('sitemap.xml', 'utf8');

  assert.ok(indexHtml.includes('id="exclusive-tools"'));
  assert.ok(indexHtml.includes(`href="/${slug}"`));
  assert.ok(toolHtml.includes('id="sz-tool"'));
  assert.ok(toolHtml.includes('safezone-checker.js'));
  assert.ok(toolHtml.includes('FAQPage'));
  assert.ok(postHtml.includes('BlogPosting'));
  assert.ok(postHtml.includes(`href="/${slug}"`));
  assert.ok(sitemap.includes(`/${slug}</loc>`));
  assert.ok(sitemap.includes(`/${articleSlug}</loc>`));
  assert.equal(sitemap, fs.readFileSync('site.xml', 'utf8'));

  const checkerJs = fs.readFileSync('assets/safezone-checker.js', 'utf8');
  const ids = new Set([...checkerJs.matchAll(/\$\(\s*['"]([a-z0-9-]+)['"]\s*\)/g)].map(m => m[1]));
  assert.ok(ids.size > 20);
  for (const id of ids) {
    assert.ok(toolHtml.includes(`id="${id}"`), `Missing DOM element id="${id}" in ${slug}.html`);
  }
});
