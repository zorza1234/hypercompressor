import { encode } from './engine.js';
import { validatePdfFile, isPdfBytes, buildQpdfOptimizeArgs, pdfScaleAttempts } from './pdf-core.js';
import { runQpdf } from './qpdf-client.js';

const $ = id => document.getElementById('pc-' + id);
const PDFJS_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
const PDFJS_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
const PDFLIB_URL = 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.esm.min.js';

let currentFile = null;
let currentBytes = null;
let outputUrl = null;
let previewObjUrl = null;
let busy = false;
let revision = 0;

let pdfjsLib = null;
let pdfLibMod = null;

const bytesLabel = n => n >= 1000000 ? `${(n / 1000000).toFixed(2)} MB` : `${(n / 1000).toFixed(2)} KB`;

function track(name) {
  if (typeof window.gtag === 'function') window.gtag('event', name, { tool: 'free-pdf-compressor' });
}
function setStatus(msg) { $('status').textContent = msg; }
function showError(msg) { $('error').textContent = msg; $('error').hidden = false; }
function clearError() { $('error').hidden = true; $('error').textContent = ''; }

function clearResult() {
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  if (previewObjUrl) URL.revokeObjectURL(previewObjUrl);
  outputUrl = null;
  previewObjUrl = null;
  $('result').hidden = true;
  $('preview-wrap').hidden = true;
  $('download').removeAttribute('href');
}

function resetAll() {
  revision++;
  clearResult();
  clearError();
  currentFile = null;
  currentBytes = null;
  $('selected').hidden = true;
  $('submit').disabled = true;
  $('file').value = '';
  setStatus('');
}

function syncQuickButtons() {
  const val = String($('target').value || '').trim();
  for (const b of document.querySelectorAll('[data-pdf-kb]')) {
    const on = b.dataset.pdfKb === val;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', String(on));
  }
}

async function getPdfLibraries() {
  if (!pdfjsLib) {
    setStatus('Loading PDF renderer in your browser (first run only)…');
    pdfjsLib = await import(PDFJS_URL);
    pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
  }
  if (!pdfLibMod) {
    pdfLibMod = await import(PDFLIB_URL);
  }
  return { pdfjs: pdfjsLib, PDFLib: pdfLibMod };
}

async function renderAllPages(pdfDoc, scale, progressPrefix) {
  const pages = [];
  for (let i = 1; i <= pdfDoc.numPages; i++) {
    setStatus(`${progressPrefix} (page ${i} of ${pdfDoc.numPages})…`);
    const page = await pdfDoc.getPage(i);
    const vp = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(vp.width));
    canvas.height = Math.max(1, Math.round(vp.height));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    pages.push({ canvas, widthPt: page.view[2] - page.view[0], heightPt: page.view[3] - page.view[1] });
  }
  return pages;
}

async function assembleJpgPdf(PDFLib, renderedPages, quality) {
  const outDoc = await PDFLib.PDFDocument.create();
  for (const p of renderedPages) {
    const jpgBlob = await encode(p.canvas, 'image/jpeg', quality);
    const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
    const img = await outDoc.embedJpg(jpgBytes);
    const page = outDoc.addPage([p.widthPt || img.width, p.heightPt || img.height]);
    page.drawImage(img, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() });
  }
  return await outDoc.save();
}

async function selectFile(file) {
  if (!file || busy) return;
  clearResult();
  clearError();
  try {
    validatePdfFile(file);
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!isPdfBytes(bytes)) throw new Error('This file does not appear to be a valid PDF (%PDF header missing).');
    currentFile = file;
    currentBytes = bytes;
    $('filename').textContent = file.name;
    $('original-details').textContent = `${bytesLabel(file.size)} · Ready to compress`;
    $('selected').hidden = false;
    $('submit').disabled = false;
    setStatus('PDF loaded. Choose a mode or target KB limit and click Compress.');
    track('image_selected');
  } catch (e) {
    showError(e.message);
    setStatus('');
  }
}

async function compressPdf(e) {
  e?.preventDefault();
  if (!currentFile || !currentBytes || busy) return;
  const token = ++revision;
  clearResult();
  clearError();
  busy = true;
  $('submit').disabled = true;
  $('settings').disabled = true;
  $('file').disabled = true;
  $('submit').textContent = 'Compressing PDF…';

  try {
    const mode = $('mode').value;
    const targetKb = Number($('target').value) || 0;
    const maxBytes = targetKb > 0 ? targetKb * 1000 : 0;

    let finalBytes = null;
    let pageCountLabel = 'Preserved';
    let previewUrl = null;

    if (mode === 'lossless') {
      setStatus('Running lossless PDF optimization on your device…');
      finalBytes = await runQpdf(currentBytes, buildQpdfOptimizeArgs);
      if (token !== revision) return;
      if (maxBytes && finalBytes.length > maxBytes) {
        throw new Error(`Lossless mode kept text crisp (${bytesLabel(finalBytes.length)}) but could not fit under ${targetKb} KB. Switch to "Compact scan" mode to hit ${targetKb} KB.`);
      }
      $('note').textContent = finalBytes.length < currentBytes.length
        ? 'Lossless optimization kept selectable text and vector fonts intact.'
        : 'This PDF is already tightly compressed losslessly. Try "Compact scan" mode for smaller scanned files.';
    } else {
      const { pdfjs, PDFLib } = await getPdfLibraries();
      if (token !== revision) return;

      let pdfDoc;
      try {
        pdfDoc = await pdfjs.getDocument({ data: currentBytes.slice() }).promise;
      } catch (err) {
        if (err?.name === 'PasswordException') {
          throw new Error('This PDF is password-protected. Unlock it first using Free PDF Password Remover.');
        }
        throw new Error('Could not read this PDF. It may be corrupted.');
      }
      if (token !== revision) return;

      pageCountLabel = `${pdfDoc.numPages} page${pdfDoc.numPages === 1 ? '' : 's'}`;
      const scales = pdfScaleAttempts(mode);
      const baseQ = mode === 'high' ? 0.86 : mode === 'extreme' ? 0.62 : 0.76;

      if (!maxBytes) {
        const rendered = await renderAllPages(pdfDoc, scales[0], 'Compressing PDF');
        if (token !== revision) return;
        finalBytes = await assembleJpgPdf(PDFLib, rendered, baseQ);
        const p1Blob = await encode(rendered[0].canvas, 'image/jpeg', baseQ);
        previewUrl = URL.createObjectURL(p1Blob);
      } else {
        let bestBytes = null;
        let bestPreviewCanvas = null;

        for (const scale of scales) {
          const rendered = await renderAllPages(pdfDoc, scale, `Fitting under ${targetKb} KB`);
          if (token !== revision) return;

          // First try high quality and low quality bounds at this scale
          const highTry = await assembleJpgPdf(PDFLib, rendered, 0.88);
          if (highTry.length <= maxBytes) {
            bestBytes = highTry;
            bestPreviewCanvas = rendered[0].canvas;
            break;
          }
          const lowTry = await assembleJpgPdf(PDFLib, rendered, 0.25);
          if (lowTry.length <= maxBytes) {
            let lo = 0.25, hi = 0.88;
            bestBytes = lowTry;
            for (let step = 0; step < 5; step++) {
              const mid = (lo + hi) / 2;
              const cand = await assembleJpgPdf(PDFLib, rendered, mid);
              if (cand.length <= maxBytes) { bestBytes = cand; lo = mid; }
              else hi = mid;
            }
            bestPreviewCanvas = rendered[0].canvas;
            break;
          }
          // Keep smallest attempt so far in case all scales exceed a tiny target
          if (!bestBytes || lowTry.length < bestBytes.length) {
            bestBytes = lowTry;
            bestPreviewCanvas = rendered[0].canvas;
          }
        }

        if (!bestBytes || bestBytes.length > maxBytes) {
          throw new Error(`Could not compress this PDF below ${targetKb} KB (smallest reached was ${bytesLabel(bestBytes?.length || 0)}). Try a slightly higher KB limit.`);
        }
        finalBytes = bestBytes;
        const p1Blob = await encode(bestPreviewCanvas, 'image/jpeg', 0.8);
        previewUrl = URL.createObjectURL(p1Blob);
      }
      $('note').textContent = 'Compressed pages locally in your browser. Preview Page 1 before submitting.';
    }

    const blob = new Blob([finalBytes], { type: 'application/pdf' });
    outputUrl = URL.createObjectURL(blob);

    $('before-size').textContent = bytesLabel(currentBytes.length);
    $('after-size').textContent = bytesLabel(blob.size);
    const saved = Math.round((1 - blob.size / currentBytes.length) * 1000) / 10;
    $('savings').textContent = saved > 0 ? `${saved}% smaller` : 'Optimized';
    $('pages').textContent = pageCountLabel;

    if (previewUrl) {
      previewObjUrl = previewUrl;
      $('preview').src = previewUrl;
      $('preview-wrap').hidden = false;
    } else {
      $('preview-wrap').hidden = true;
    }

    $('download').href = outputUrl;
    $('download').download = (currentFile.name.replace(/\.pdf$/i, '') || 'document') + '-compressed.pdf';
    $('result').hidden = false;
    setStatus('Done! Check the output size and download your free compressed PDF.');
    $('result').focus();
    track('image_processed');
  } catch (err) {
    if (token === revision) {
      showError(err.message || 'Could not compress this PDF.');
      setStatus('');
    }
  } finally {
    busy = false;
    $('settings').disabled = false;
    $('file').disabled = false;
    $('submit').disabled = !currentFile;
    $('submit').textContent = 'Compress PDF free';
  }
}

$('file').addEventListener('change', e => selectFile(e.target.files[0]));
const drop = $('drop');
for (const ev of ['dragenter', 'dragover']) drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('dragging'); });
for (const ev of ['dragleave', 'drop']) drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('dragging'); });
drop.addEventListener('drop', e => selectFile(e.dataTransfer.files[0]));
window.addEventListener('dragover', e => e.preventDefault());
window.addEventListener('drop', e => e.preventDefault());

for (const btn of document.querySelectorAll('[data-pdf-kb]')) {
  btn.addEventListener('click', () => {
    $('target').value = btn.dataset.pdfKb;
    if ($('mode').value === 'lossless' && Number(btn.dataset.pdfKb) > 0) {
      $('mode').value = 'balanced';
    }
    syncQuickButtons();
  });
}
$('target').addEventListener('input', syncQuickButtons);
$('form').addEventListener('submit', compressPdf);
$('remove').addEventListener('click', () => { resetAll(); $('file').focus(); });
$('download').addEventListener('click', () => track('image_download'));
syncQuickButtons();
