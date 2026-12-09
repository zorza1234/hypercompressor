import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import {
  validatePdfFile,
  isPdfBytes,
  buildQpdfUnlockArgs,
  buildQpdfOptimizeArgs,
  pdfScaleAttempts
} from '../assets/pdf-core.js';

const require = createRequire(import.meta.url);

// Build a byte-accurate minimal 1-page PDF so xref offsets are exact
const SAMPLE_PDF = (() => {
  const o1 = '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n';
  const o2 = '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n';
  const o3 = '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>\nendobj\n';
  const hdr = '%PDF-1.4\n';
  const off1 = hdr.length;
  const off2 = off1 + o1.length;
  const off3 = off2 + o2.length;
  const body = hdr + o1 + o2 + o3;
  const xrefOff = body.length;
  const pad = n => String(n).padStart(10, '0');
  const xref = `xref\n0 4\n0000000000 65535 f \n${pad(off1)} 00000 n \n${pad(off2)} 00000 n \n${pad(off3)} 00000 n \n`;
  const trailer = `trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n${xrefOff}\n%%EOF\n`;
  return new TextEncoder().encode(body + xref + trailer);
})();

test('validatePdfFile and isPdfBytes enforce valid PDFs', () => {
  assert.throws(() => validatePdfFile({ name: 'photo.jpg', type: 'image/jpeg', size: 1000 }));
  assert.throws(() => validatePdfFile({ name: 'empty.pdf', type: 'application/pdf', size: 0 }));
  assert.throws(() => validatePdfFile({ name: 'huge.pdf', type: 'application/pdf', size: 60 * 1024 * 1024 }));
  assert.doesNotThrow(() => validatePdfFile({ name: 'doc.pdf', type: 'application/pdf', size: 50000 }));
  assert.equal(isPdfBytes(SAMPLE_PDF), true);
  assert.equal(isPdfBytes(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d])), false);
});

test('qpdf arg builders and scale attempts produce expected commands', () => {
  assert.deepEqual(buildQpdfUnlockArgs('/in.pdf', '/out.pdf', 'abc123'), ['--password=abc123', '/in.pdf', '--decrypt', '/out.pdf']);
  assert.deepEqual(buildQpdfUnlockArgs('/in.pdf', '/out.pdf', ''), ['/in.pdf', '--decrypt', '/out.pdf']);
  assert.ok(buildQpdfOptimizeArgs('/in.pdf', '/out.pdf').includes('--recompress-flate'));
  assert.deepEqual(pdfScaleAttempts('lossless'), []);
  assert.ok(pdfScaleAttempts('balanced').length >= 4);
});

test('qpdf-wasm encrypts with a password, rejects wrong password, and decrypts cleanly', async () => {
  const createQpdf = require('@neslinesli93/qpdf-wasm');
  let errLog = '';
  const qpdf = await createQpdf({
    noInitialRun: true,
    print: () => {},
    printErr: m => { errLog += String(m) + '\n'; }
  });

  qpdf.FS.writeFile('/plain.pdf', SAMPLE_PDF);
  const encCode = qpdf.callMain(['/plain.pdf', '--encrypt', 'secret123', 'owner456', '256', '--', '/locked.pdf']);
  assert.equal(encCode, 0);
  const locked = qpdf.FS.readFile('/locked.pdf');
  assert.ok(locked.length > 0);

  // Wrong password must fail
  errLog = '';
  let wrongCode = 0;
  try {
    wrongCode = qpdf.callMain(['--password=wrong', '/locked.pdf', '--decrypt', '/bad.pdf']);
  } catch (e) {
    wrongCode = e.status || 2;
  }
  assert.ok(wrongCode !== 0 || errLog.toLowerCase().includes('password'));

  // Correct password unlocks cleanly
  errLog = '';
  const okCode = qpdf.callMain(buildQpdfUnlockArgs('/locked.pdf', '/unlocked.pdf', 'secret123'));
  assert.equal(okCode, 0);
  const unlocked = qpdf.FS.readFile('/unlocked.pdf');
  assert.equal(isPdfBytes(unlocked), true);
});

test('PDF tools, vendor WASM files, DOM IDs, articles and sitemap build together', () => {
  for (const vendor of ['public/assets/vendor/qpdf.js', 'public/assets/vendor/qpdf.wasm']) {
    assert.ok(fs.existsSync(vendor), 'missing ' + vendor);
  }

  for (const [slug, jsPath, prefix] of [
    ['free-pdf-compressor', 'assets/pdf-compressor.js', 'pc-'],
    ['free-pdf-password-remover', 'assets/pdf-unlocker.js', 'pu-']
  ]) {
    const html = fs.readFileSync(`public/${slug}.html`, 'utf8');
    assert.ok(html.includes('FAQPage'), slug);
    assert.ok(html.includes('WebApplication'), slug);
    const js = fs.readFileSync(jsPath, 'utf8');
    const ids = new Set([...js.matchAll(/\$\(\s*['"]([a-z0-9-]+)['"]\s*\)/g)].map(m => prefix + m[1]));
    for (const id of ids) {
      assert.ok(html.includes(`id="${id}"`), `Missing DOM element id="${id}" in ${slug}.html`);
    }
    assert.ok(fs.readFileSync('sitemap.xml', 'utf8').includes(`/${slug}</loc>`));
  }

  for (const post of [
    'blog/free-pdf-compressor-under-200kb-500kb-without-upload',
    'blog/free-pdf-password-remover-aadhaar-bank-statement'
  ]) {
    const html = fs.readFileSync(`public/${post}.html`, 'utf8');
    assert.ok(html.includes('BlogPosting'), post);
    assert.ok(fs.readFileSync('sitemap.xml', 'utf8').includes(`/${post}</loc>`));
  }
});
