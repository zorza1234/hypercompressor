import { loadImage, encode, encodeUnderLimit } from './engine.js';
import { validateBgInput, extractAlphaBytes, applyMaskToRgba, resolveBgColor } from './bg-core.js';

const $ = id => document.getElementById('bg-' + id);
const TRANSFORMERS_URL = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';

let currentFile = null;
let currentImage = null;
let sourceUrl = null;
let outputUrl = null;
let sourceCanvas = null;
let cutoutCanvas = null;
let cachedMask = null; // { modelId, alphaBytes, maskWidth, maskHeight }
let busy = false;
let revision = 0;

let transformersMod = null;
const pipelines = new Map();

const bytesLabel = n => n >= 1000000 ? `${(n / 1000000).toFixed(2)} MB` : `${(n / 1000).toFixed(2)} KB`;

function track(name) {
  if (typeof window.gtag === 'function') {
    window.gtag('event', name, { tool: 'ai-free-background-remover' });
  }
}

function setStatus(msg) { $('status').textContent = msg; }
function showError(msg) { $('error').textContent = msg; $('error').hidden = false; }
function clearError() { $('error').hidden = true; $('error').textContent = ''; }

function clearOutput() {
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = null;
  $('result').hidden = true;
  $('download').removeAttribute('href');
}

function resetAll() {
  revision++;
  clearOutput();
  clearError();
  if (sourceUrl) URL.revokeObjectURL(sourceUrl);
  sourceUrl = null;
  currentFile = null;
  currentImage = null;
  sourceCanvas = null;
  cutoutCanvas = null;
  cachedMask = null;
  $('selected').hidden = true;
  $('submit').disabled = true;
  $('file').value = '';
  setStatus('');
}

async function getSegmenter(modelId) {
  if (pipelines.has(modelId)) return pipelines.get(modelId);

  if (!transformersMod) {
    setStatus('Loading browser AI runtime (one-time setup)…');
    transformersMod = await import(TRANSFORMERS_URL);
    transformersMod.env.allowLocalModels = false;
    transformersMod.env.useBrowserCache = true;
  }

  let hasWebGpu = false;
  try {
    if (navigator.gpu) hasWebGpu = Boolean(await navigator.gpu.requestAdapter());
  } catch {
    hasWebGpu = false;
  }

  const attempts = hasWebGpu
    ? [{ device: 'webgpu', dtype: 'fp32' }, { device: 'wasm', dtype: 'q8' }, { device: 'wasm', dtype: 'fp32' }]
    : [{ device: 'wasm', dtype: 'q8' }, { device: 'wasm', dtype: 'fp32' }];

  const modelLabel = modelId.includes('modnet') ? 'Portrait AI (~13–26 MB)' : 'Object AI (~44 MB)';
  setStatus(`Downloading ${modelLabel} to your browser cache (first use only)…`);

  let lastErr;
  for (const opts of attempts) {
    try {
      const seg = await transformersMod.pipeline('background-removal', modelId, {
        ...opts,
        progress_callback: info => {
          if (info?.status === 'progress' && typeof info.progress === 'number') {
            setStatus(`Downloading ${modelLabel}: ${Math.round(info.progress)}%`);
          }
        }
      });
      pipelines.set(modelId, seg);
      return seg;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('Could not initialize the local AI background model.');
}

function makeSourceCanvas(img) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  c.getContext('2d').drawImage(img, 0, 0);
  return c;
}

function buildCutoutCanvas(srcCanvas, mask) {
  const { width, height } = srcCanvas;
  const ctx = srcCanvas.getContext('2d');
  const srcData = ctx.getImageData(0, 0, width, height);
  const maskedRgba = applyMaskToRgba(srcData.data, width, height, mask.alphaBytes, mask.maskWidth, mask.maskHeight);
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  c.getContext('2d').putImageData(new ImageData(maskedRgba, width, height), 0, 0);
  return c;
}

async function renderFinalOutput(token) {
  if (!cutoutCanvas || !currentFile) return;
  const bgChoice = $('choice').value;
  let format = $('format').value;
  const bgHex = resolveBgColor(bgChoice, $('color').value);

  // If user chose Transparent + JPG, switch cleanly to PNG so transparency is preserved.
  if (!bgHex && format === 'image/jpeg') {
    format = 'image/png';
    $('format').value = 'image/png';
  }

  const outCanvas = document.createElement('canvas');
  outCanvas.width = cutoutCanvas.width;
  outCanvas.height = cutoutCanvas.height;
  const ctx = outCanvas.getContext('2d');
  if (bgHex) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
  } else if (format === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
  }
  ctx.drawImage(cutoutCanvas, 0, 0);

  const maxKb = Number($('max-kb').value) || 0;
  let blob;
  if (maxKb > 0) {
    blob = await encodeUnderLimit(outCanvas, format, maxKb * 1000, 0.9, encode);
    if (!blob) {
      throw new Error('Cannot reach ' + maxKb + ' KB as ' + format.split('/')[1].toUpperCase() + '. Switch to JPG or increase the KB limit.');
    }
  } else {
    blob = await encode(outCanvas, format, 0.92);
  }
  if (token !== revision) return;

  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = URL.createObjectURL(blob);

  const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
  const baseName = (currentFile.name.replace(/\.[^.]+$/, '') || 'image') + '-no-bg.' + ext;

  $('before-preview').src = sourceUrl;
  $('before-stats').textContent = `${bytesLabel(currentFile.size)} · ${currentImage.naturalWidth} × ${currentImage.naturalHeight} px`;
  $('output-preview').src = outputUrl;
  $('output-preview-wrap').classList.toggle('checkerboard', !bgHex);
  $('result-size').textContent = `${bytesLabel(blob.size)} · ${ext.toUpperCase()}`;
  $('result-pixels').textContent = `${outCanvas.width} × ${outCanvas.height} px`;
  $('download').href = outputUrl;
  $('download').download = baseName;
  $('result').hidden = false;
  setStatus('Done! Switch background colors or download your free HD cutout.');
}

async function selectFile(file) {
  if (!file || busy) return;
  const token = ++revision;
  clearOutput();
  clearError();
  if (sourceUrl) URL.revokeObjectURL(sourceUrl);
  sourceUrl = null;
  currentFile = null;
  currentImage = null;
  sourceCanvas = null;
  cutoutCanvas = null;
  cachedMask = null;
  $('selected').hidden = true;
  $('submit').disabled = true;
  setStatus('Reading image…');

  try {
    const img = await loadImage(file);
    validateBgInput(file, img.naturalWidth, img.naturalHeight);
    if (token !== revision) return;
    currentFile = file;
    currentImage = img;
    sourceUrl = URL.createObjectURL(file);
    sourceCanvas = makeSourceCanvas(img);
    $('original-preview').src = sourceUrl;
    $('filename').textContent = file.name;
    $('original-details').textContent = `${bytesLabel(file.size)} · ${img.naturalWidth} × ${img.naturalHeight} px`;
    $('selected').hidden = false;
    $('submit').disabled = false;
    setStatus('Ready. Click "Remove background free" to run AI locally.');
    track('image_selected');
  } catch (e) {
    if (token === revision) {
      showError(e.message);
      setStatus('');
    }
  }
}

async function runRemoval(e) {
  e?.preventDefault();
  if (!currentImage || !sourceCanvas || busy) return;
  const token = ++revision;
  clearError();
  busy = true;
  $('submit').disabled = true;
  $('settings').disabled = true;
  $('file').disabled = true;
  $('submit').textContent = 'Removing background…';

  try {
    const modelId = $('model').value;
    if (!cachedMask || cachedMask.modelId !== modelId) {
      const segmenter = await getSegmenter(modelId);
      if (token !== revision) return;

      setStatus('Running AI segmentation on your device…');
      // Pass a max-1200px copy to the model for fast inference, then apply alpha mask onto full-res sourceCanvas!
      const scale = Math.min(1, 1200 / Math.max(sourceCanvas.width, sourceCanvas.height));
      let inferTarget = sourceUrl;
      let tmpUrl = null;
      if (scale < 1) {
        const tmp = document.createElement('canvas');
        tmp.width = Math.max(1, Math.round(sourceCanvas.width * scale));
        tmp.height = Math.max(1, Math.round(sourceCanvas.height * scale));
        tmp.getContext('2d').drawImage(sourceCanvas, 0, 0, tmp.width, tmp.height);
        const tmpBlob = await encode(tmp, 'image/png', 1);
        tmpUrl = URL.createObjectURL(tmpBlob);
        inferTarget = tmpUrl;
      }

      let rawOut;
      try {
        rawOut = await segmenter(inferTarget);
      } finally {
        if (tmpUrl) URL.revokeObjectURL(tmpUrl);
      }
      if (token !== revision) return;

      const rawImg = Array.isArray(rawOut) ? rawOut[0] : rawOut;
      const ch = rawImg.channels || Math.round(rawImg.data.length / (rawImg.width * rawImg.height));
      const alphaBytes = extractAlphaBytes(rawImg.data, rawImg.width, rawImg.height, ch);
      cachedMask = { modelId, alphaBytes, maskWidth: rawImg.width, maskHeight: rawImg.height };
      cutoutCanvas = buildCutoutCanvas(sourceCanvas, cachedMask);
    }

    await renderFinalOutput(token);
    if (token === revision) {
      $('result').focus();
      track('image_processed');
    }
  } catch (err) {
    if (token === revision) {
      showError(err.message || 'Background removal failed. Try a JPG/PNG photo or switch AI mode.');
      setStatus('');
    }
  } finally {
    busy = false;
    $('settings').disabled = false;
    $('file').disabled = false;
    $('submit').disabled = !currentFile;
    $('submit').textContent = 'Remove background free';
  }
}

$('file').addEventListener('change', e => selectFile(e.target.files[0]));
const drop = $('drop');
for (const ev of ['dragenter', 'dragover']) drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('dragging'); });
for (const ev of ['dragleave', 'drop']) drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('dragging'); });
drop.addEventListener('drop', e => selectFile(e.dataTransfer.files[0]));
window.addEventListener('dragover', e => e.preventDefault());
window.addEventListener('drop', e => e.preventDefault());
document.addEventListener('paste', e => {
  if (busy) return;
  const f = [...(e.clipboardData?.items || [])].find(x => x.kind === 'file')?.getAsFile();
  if (f) { e.preventDefault(); selectFile(f); }
});

$('form').addEventListener('submit', runRemoval);
$('remove').addEventListener('click', () => { resetAll(); $('file').focus(); });
$('download').addEventListener('click', () => track('image_download'));

function syncBgControls() {
  const val = $('choice').value;
  $('custom-chip').style.background = val === 'custom' ? $('color').value : '';
  for (const btn of document.querySelectorAll('[data-bg]')) {
    const on = btn.dataset.bg === val;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
    if (on) $('choice-label').textContent = btn.dataset.label;
  }
  const pickerWrap = document.querySelector('.bg-swatch-picker');
  if (pickerWrap) {
    const isCustom = val === 'custom';
    pickerWrap.classList.toggle('is-active', isCustom);
    if (isCustom) $('choice-label').textContent = `Custom (${$('color').value.toUpperCase()})`;
  }
}

async function liveUpdatePreview() {
  syncBgControls();
  if (!cutoutCanvas || busy) return;
  clearError();
  try {
    await renderFinalOutput(revision);
  } catch (err) {
    showError(err.message);
  }
}

for (const btn of document.querySelectorAll('[data-bg]')) {
  btn.addEventListener('click', () => {
    $('choice').value = btn.dataset.bg;
    liveUpdatePreview();
  });
}
for (const id of ['color', 'format', 'max-kb']) {
  $(id).addEventListener('change', liveUpdatePreview);
}
$('color').addEventListener('input', () => {
  $('choice').value = 'custom';
  liveUpdatePreview();
});
syncBgControls();
