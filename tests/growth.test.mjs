import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { unitToPixels } from '../assets/engine.js';
import { buildZip, crc32 } from '../assets/zip.js';
import { growthTools } from '../scripts/growth-tools.mjs';
import { examPrepPosts } from '../scripts/exam-prep-blog.mjs';

test('unitToPixels converts cm, mm and inches accurately at 300 DPI', () => {
  assert.equal(unitToPixels(3.5, 'cm', 300), 413);
  assert.equal(unitToPixels(4.5, 'cm', 300), 531);
  assert.equal(unitToPixels(35, 'mm', 300), 413);
  assert.equal(unitToPixels(2, 'in', 300), 600);
  assert.equal(unitToPixels(0, 'cm', 300), 0);
});

test('buildZip creates valid local file headers and deduplicates filenames', async () => {
  const data1 = new TextEncoder().encode('hello');
  const data2 = new TextEncoder().encode('world');
  assert.equal(crc32(data1), 0x3610a686);
  const blob = buildZip([
    { name: 'photo.jpg', bytes: data1 },
    { name: 'photo.jpg', bytes: data2 }
  ]);
  const buf = new Uint8Array(await blob.arrayBuffer());
  const view = new DataView(buf.buffer);
  assert.equal(view.getUint32(0, true), 0x04034b50); // PK\x03\x04
  const text = new TextDecoder().decode(buf);
  assert.ok(text.includes('photo.jpg'));
  assert.ok(text.includes('photo-2.jpg'));
  assert.equal(view.getUint32(buf.length - 22, true), 0x06054b50); // End of central directory
});

test('all growth tools build with unique FAQPage schema, specs, sitemap entries and no duplicate FAQs', () => {
  const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
  const seenFaqFirstQ = new Set();
  for (const t of growthTools) {
    assert.ok(sitemap.includes('/' + t.slug + '</loc>'), t.slug);
    const html = fs.readFileSync('public/' + t.slug + '.html', 'utf8');
    assert.ok(html.includes('FAQPage'), t.slug);
    assert.ok(html.includes('WebApplication'), t.slug);
    assert.ok(html.includes('BreadcrumbList'), t.slug);
    assert.ok(!seenFaqFirstQ.has(t.faq[0][0]), 'duplicate FAQ on ' + t.slug);
    seenFaqFirstQ.add(t.faq[0][0]);
  }
});

test('all 10 NEET & JEE prep articles build with TOC, BlogPosting schema, tool links and sitemap entries', () => {
  assert.equal(examPrepPosts.length, 10);
  const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
  for (const p of examPrepPosts) {
    assert.ok(sitemap.includes('/' + p.slug + '</loc>'), p.slug);
    const html = fs.readFileSync('public/' + p.slug + '.html', 'utf8');
    assert.ok(html.includes('BlogPosting'), p.slug);
    assert.ok(html.includes('article-toc'), p.slug);
    assert.ok(p.tools.length > 0, p.slug);
    for (const t of p.tools) assert.ok(html.includes('href="/' + t + '"'), `${p.slug} missing tool ${t}`);
  }
});

test('Exclusive Tools section promotes all 5 flagship tools on homepage and in sitemaps', () => {
  const indexHtml = fs.readFileSync('public/index.html', 'utf8');
  assert.ok(indexHtml.includes('id="exclusive-tools"'));
  const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
  assert.equal(sitemap, fs.readFileSync('site.xml', 'utf8'));
  for (const slug of [
    'ai-free-background-remover',
    'free-passport-photo-maker',
    'free-pdf-compressor',
    'free-pdf-password-remover',
    'free-pdf-editor'
  ]) {
    assert.ok(indexHtml.includes(`href="/${slug}"`), slug + ' missing from index.html');
    assert.ok(sitemap.includes(`/${slug}</loc>`), slug + ' missing from sitemap.xml');
  }
});
