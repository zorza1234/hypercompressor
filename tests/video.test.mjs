import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  isValidHttpUrl,
  detectVideoPlatform,
  formatFileSize,
  pickPrimaryDownloadUrl,
  isConfiguredApiUrl,
  formatSpeed,
  formatEta,
  sanitizeDownloadFilename
} from '../assets/video-core.js';
import { videoDownloaderPages } from '../scripts/video-downloader.mjs';

test('isValidHttpUrl accepts http(s) URLs and rejects invalid inputs', () => {
  assert.equal(isValidHttpUrl('https://x.com/user/status/123'), 'https://x.com/user/status/123');
  assert.equal(isValidHttpUrl('javascript:alert(1)'), null);
  assert.equal(isValidHttpUrl('not a url'), null);
  assert.equal(isValidHttpUrl('http://localhost/test'), null);
});

test('detectVideoPlatform identifies YouTube, Instagram, X, TikTok, Reddit, Facebook and Pinterest', () => {
  assert.equal(detectVideoPlatform('https://youtu.be/abc123').id, 'youtube');
  assert.equal(detectVideoPlatform('https://www.instagram.com/reel/xyz/').id, 'instagram');
  assert.equal(detectVideoPlatform('https://x.com/handle/status/999').id, 'x');
  assert.equal(detectVideoPlatform('https://www.tiktok.com/@a/video/1').id, 'tiktok');
  assert.equal(detectVideoPlatform('https://www.reddit.com/r/videos/comments/1/').id, 'reddit');
  assert.equal(detectVideoPlatform('https://fb.watch/abc').id, 'facebook');
  assert.equal(detectVideoPlatform('https://www.pinterest.com/pin/123456/').id, 'pinterest');
  assert.equal(detectVideoPlatform('https://pin.it/abc123').id, 'pinterest');
});

test('formatFileSize, formatSpeed, formatEta, sanitizeDownloadFilename, pickPrimaryDownloadUrl and isConfiguredApiUrl behave accurately', () => {
  assert.equal(formatFileSize(0), '');
  assert.equal(formatFileSize(512000), '500 KB');
  assert.equal(formatFileSize(5242880), '5.0 MB');
  assert.equal(formatSpeed(2097152), '2.0 MB/s');
  assert.equal(formatSpeed(512000), '500 KB/s');
  assert.equal(formatEta(0.4), '< 1s left');
  assert.equal(formatEta(14), '~14s left');
  assert.equal(formatEta(85), '~1m 25s left');
  assert.equal(sanitizeDownloadFilename('My Cool Video! #2026'), 'My-Cool-Video-2026.mp4');
  assert.equal(pickPrimaryDownloadUrl([{ url: 'https://cdn.example/v.mp4' }]), 'https://cdn.example/v.mp4');
  assert.equal(isConfiguredApiUrl('https://YOUR-RENDER-APP.onrender.com'), false);
  assert.equal(isConfiguredApiUrl('https://hc-api.onrender.com'), true);
});

test('Video Downloader Hub, all platform pages, AdSense omission, blog guide and sitemaps build', () => {
  const indexHtml = fs.readFileSync('public/index.html', 'utf8');
  const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
  assert.ok(indexHtml.includes('id="video-downloader-hub"'));
  assert.ok(indexHtml.includes('data-cat="video"'));
  assert.equal(sitemap, fs.readFileSync('site.xml', 'utf8'));

  for (const p of videoDownloaderPages) {
    const html = fs.readFileSync(`public/${p.slug}.html`, 'utf8');
    assert.ok(html.includes('id="vd-tool"'), p.slug);
    assert.ok(html.includes('/assets/video-downloader.js'), p.slug);
    assert.ok(html.includes('FAQPage'), p.slug);
    assert.ok(!html.includes('google-adsense-account'), p.slug + ' should omit adsense');
    assert.ok(sitemap.includes(`/${p.slug}</loc>`), p.slug + ' missing in sitemap');
  }

  const blogSlug = 'blog/ad-free-video-downloader-youtube-reels-x-tiktok-guide';
  const blogHtml = fs.readFileSync(`public/${blogSlug}.html`, 'utf8');
  assert.ok(blogHtml.includes('BlogPosting'));
  assert.ok(blogHtml.includes('href="/video-downloader"'));
  assert.ok(sitemap.includes(`/${blogSlug}</loc>`));
});

test('every $(id) in video-downloader.js exists in public/video-downloader.html and /video-api exists', () => {
  const html = fs.readFileSync('public/video-downloader.html', 'utf8');
  const js = fs.readFileSync('assets/video-downloader.js', 'utf8');
  const ids = new Set([...js.matchAll(/\$\(\s*['"]([a-z0-9-]+)['"]\s*\)/g)].map(m => m[1]));
  assert.ok(ids.size > 12);
  for (const id of ids) {
    assert.ok(html.includes(`id="${id}"`), `Missing id="${id}" in video-downloader.html`);
  }

  const mainPy = fs.readFileSync('video-api/main.py', 'utf8');
  assert.ok(mainPy.includes('/health'));
  assert.ok(mainPy.includes('/extract'));
  assert.ok(mainPy.includes('/stream'));
  assert.ok(mainPy.includes('download=False'));
  assert.ok(mainPy.includes('--remux-video'));
  assert.ok(mainPy.includes('expose_headers'));
  assert.ok(fs.existsSync('video-api/requirements.txt'));
  assert.ok(fs.existsSync('video-api/Dockerfile'));
});
