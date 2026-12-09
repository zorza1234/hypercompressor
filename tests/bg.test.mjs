import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { validateBgInput, extractAlphaBytes, applyMaskToRgba, resolveBgColor } from '../assets/bg-core.js';

test('validateBgInput rejects unsupported formats and oversized images', () => {
  assert.throws(() => validateBgInput({ type: 'image/gif', size: 1000 }, 500, 500));
  assert.throws(() => validateBgInput({ type: 'image/jpeg', size: 21 * 1024 * 1024 }, 500, 500));
  assert.throws(() => validateBgInput({ type: 'image/jpeg', size: 1000 }, 9000, 100));
  assert.doesNotThrow(() => validateBgInput({ type: 'image/png', size: 50000 }, 1200, 900));
});

test('extractAlphaBytes handles 1-channel and 4-channel segmentation outputs', () => {
  const m1 = extractAlphaBytes(Uint8Array.from([0, 128, 255, 64]), 2, 2, 1);
  assert.deepEqual([...m1], [0, 128, 255, 64]);

  const rgba = Uint8Array.from([10, 20, 30, 0, 10, 20, 30, 255]);
  const m4 = extractAlphaBytes(rgba, 2, 1, 4);
  assert.deepEqual([...m4], [0, 255]);

  // Opaque alpha fallback reads luminance channel
  const opaque = Uint8Array.from([0, 0, 0, 255, 220, 220, 220, 255]);
  assert.deepEqual([...extractAlphaBytes(opaque, 2, 1, 4)], [0, 220]);
});

test('applyMaskToRgba scales mask cleanly onto full-resolution source RGBA', () => {
  const src = new Uint8ClampedArray(4 * 4 * 4);
  for (let i = 0; i < 16; i++) {
    src[i * 4] = 200;
    src[i * 4 + 1] = 100;
    src[i * 4 + 2] = 50;
    src[i * 4 + 3] = 255;
  }
  // 2x2 mask: top row transparent (0), bottom row opaque (255)
  const mask = Uint8ClampedArray.from([0, 0, 255, 255]);
  const out = applyMaskToRgba(src, 4, 4, mask, 2, 2);
  assert.equal(out[3], 0); // top-left pixel transparent
  assert.equal(out[15 * 4 + 3], 255); // bottom-right pixel opaque
  assert.equal(out[15 * 4], 200); // RGB untouched
});

test('resolveBgColor returns null for transparent and validates hex colors', () => {
  assert.equal(resolveBgColor('transparent', '#123456'), null);
  assert.equal(resolveBgColor('white', '#123456'), '#ffffff');
  assert.equal(resolveBgColor('custom', '#00aaff'), '#00aaff');
  assert.equal(resolveBgColor('custom', 'invalid'), '#ffffff');
});

test('AI Free Background Remover page, FAQPage schema, article and sitemap build together', () => {
  const html = fs.readFileSync('public/ai-free-background-remover.html', 'utf8');
  for (const needle of ['FAQPage', 'WebApplication', '/assets/bg-remover.js', 'bg-submit', 'bg-choice', 'Free']) {
    assert.ok(html.includes(needle), 'missing ' + needle);
  }
  assert.ok(fs.readFileSync('public/index.html', 'utf8').includes('/ai-free-background-remover'));
  assert.ok(fs.readFileSync('sitemap.xml', 'utf8').includes('/ai-free-background-remover</loc>'));
  const blogHtml = fs.readFileSync('public/blog/free-ai-background-remover-without-signup-or-limits.html', 'utf8');
  assert.ok(blogHtml.includes('BlogPosting'));
  assert.ok(blogHtml.includes('href="/ai-free-background-remover"'));
  assert.ok(fs.readFileSync('sitemap.xml', 'utf8').includes('/blog/free-ai-background-remover-without-signup-or-limits</loc>'));
});

test('every $(' + 'id) lookup in bg-remover.js exists in public/ai-free-background-remover.html', () => {
  const html = fs.readFileSync('public/ai-free-background-remover.html', 'utf8');
  const js = fs.readFileSync('assets/bg-remover.js', 'utf8');
  const ids = new Set([...js.matchAll(/\$\(\s*['"]([a-z0-9-]+)['"]\s*\)/g)].map(m => 'bg-' + m[1]));
  assert.ok(ids.size > 15);
  for (const id of ids) {
    assert.ok(html.includes(`id="${id}"`), `Missing DOM element id="${id}" in ai-free-background-remover.html`);
  }
});
