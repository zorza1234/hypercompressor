import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  hexToRgb01,
  normalizeLinkUrl,
  normBoxToPdf,
  fitImageInBox,
  extractClickableTextBoxes
} from '../assets/pdf-editor-core.js';

test('hexToRgb01 and normalizeLinkUrl validate colors and safe URIs', () => {
  const c = hexToRgb01('#ff8000');
  assert.equal(c.r, 1);
  assert.ok(Math.abs(c.g - 128 / 255) < 1e-6);
  assert.equal(c.b, 0);

  assert.equal(normalizeLinkUrl('hypercompressor.online'), 'https://hypercompressor.online/');
  assert.equal(normalizeLinkUrl('mailto:help@example.com'), 'mailto:help@example.com');
  assert.throws(() => normalizeLinkUrl('javascript:alert(1)'));
  assert.throws(() => normalizeLinkUrl(''));
});

test('normBoxToPdf converts top-left normalized box to bottom-left PDF rect', () => {
  const res = normBoxToPdf({ x: 0.1, y: 0.2, w: 0.5, h: 0.3 }, 600, 800);
  assert.equal(res.x, 60);
  assert.equal(res.width, 300);
  assert.equal(res.height, 240);
  assert.equal(res.y, 400); // 800 - 160 - 240
  assert.deepEqual(res.rect, [60, 400, 360, 640]);
});

test('fitImageInBox handles fit, crop, and stretch accurately', () => {
  const fit = fitImageInBox(1000, 500, 0, 0, 200, 200, 'fit');
  assert.equal(fit.dw, 200);
  assert.equal(fit.dh, 100);
  assert.equal(fit.dy, 50);

  const crop = fitImageInBox(1000, 500, 10, 20, 200, 200, 'crop');
  assert.equal(crop.sw, 500);
  assert.equal(crop.sx, 250);
  assert.equal(crop.dx, 10);
  assert.equal(crop.dw, 200);

  const stretch = fitImageInBox(1000, 500, 0, 0, 200, 200, 'stretch');
  assert.equal(stretch.dw, 200);
  assert.equal(stretch.dh, 200);
});

test('extractClickableTextBoxes groups adjacent spans on the same baseline', () => {
  const boxes = extractClickableTextBoxes([
    { str: 'Hello', transform: [12, 0, 0, 12, 50, 700], width: 30, height: 12 },
    { str: 'World', transform: [12, 0, 0, 12, 84, 700], width: 34, height: 12 },
    { str: 'Second line', transform: [14, 0, 0, 14, 50, 660], width: 70, height: 14 }
  ], 600, 800);
  assert.equal(boxes.length, 2);
  assert.equal(boxes[0].str, 'Hello World');
  assert.equal(boxes[1].str, 'Second line');
});

test('local qrcode.mjs module generates valid QR matrix', async () => {
  const { qrcode } = await import('../public/assets/vendor/qrcode.mjs');
  qrcode.stringToBytes = s => Array.from(new TextEncoder().encode(s));
  const qr = qrcode(0, 'M');
  qr.addData('https://www.hypercompressor.online/free-pdf-editor', 'Byte');
  qr.make();
  assert.ok(qr.getModuleCount() >= 21);
  assert.equal(qr.isDark(0, 0), true); // top-left finder corner is always dark
});

test('Free PDF Editor page, DOM IDs, vendor QR, article and sitemap build cleanly', () => {
  assert.ok(fs.existsSync('public/assets/vendor/qrcode.mjs'));
  const html = fs.readFileSync('public/free-pdf-editor.html', 'utf8');
  for (const needle of ['FAQPage', 'WebApplication', '/assets/pdf-editor.js', 'pe-toolbar', 'pe-stage', 'pe-add-qr-btn']) {
    assert.ok(html.includes(needle), 'missing ' + needle);
  }

  const js = fs.readFileSync('assets/pdf-editor.js', 'utf8');
  const ids = new Set([...js.matchAll(/\$\(\s*['"]([a-z0-9-]+)['"]\s*\)/g)].map(m => 'pe-' + m[1]));
  assert.ok(ids.size > 25);
  for (const id of ids) {
    assert.ok(html.includes(`id="${id}"`), `Missing DOM element id="${id}" in free-pdf-editor.html`);
  }

  assert.ok(fs.readFileSync('sitemap.xml', 'utf8').includes('/free-pdf-editor</loc>'));
  const blogHtml = fs.readFileSync('public/blog/free-pdf-editor-edit-text-replace-photo-qr-links.html', 'utf8');
  assert.ok(blogHtml.includes('BlogPosting'));
  assert.ok(blogHtml.includes('href="/free-pdf-editor"'));
});
