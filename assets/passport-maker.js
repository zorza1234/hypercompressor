import { loadImage, encode, encodeUnderLimit } from './engine.js';
import { extractAlphaBytes, applyMaskToRgba, resolveBgColor } from './bg-core.js';
import { PASSPORT_PRESETS, computePassportTransform, computePrintSheetLayout } from './passport-core.js';

const $ = id => document.getElementById('pp-' + id);
const MEDIAPIPE_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/vision_bundle.mjs';
const MEDIAPIPE_WASM = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm';
const FACE_MODEL = 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite';
const TRANSFORMERS_URL = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js';

let sourceCanvas = null; // Original full-res RGB canvas
let whiteCutoutCanvas = null; // Cached AI cutout canvas (transparent foreground)
let activeCanvas = null; // Either sourceCanvas or composited-bg canvas
let currentFileName = 'passport-photo';
let detection = null;
let autoTransform = null;
let singleUrl = null;
let sheetUrl = null;
let mediaStream = null;
let facingMode = 'user';
let timerId = null;
let busy = false;
let revision = 0;

let faceDetector = null;
let modnetSeg = null;

const bytesLabel = n => n >= 1000000 ? `${(n / 1000000).toFixed(2)} MB` : `${(n / 1000).toFixed(2)} KB`;

function track(name) {
  if (typeof window.gtag === 'function') window.gtag('event', name, { tool: 'free-passport-photo-maker' });
}

function setStatus(msg) { $('status').textContent = msg; }
function showError(msg) { $('error').textContent = msg; $('error').hidden = false; }
function clearError() { $('error').hidden = true; $('error').textContent = ''; }

function clearExports() {
  if (singleUrl) URL.revokeObjectURL(singleUrl);
  if (sheetUrl) URL.revokeObjectURL(sheetUrl);
  singleUrl = null;
  sheetUrl = null;
  $('result').hidden = true;
  $('download-single').removeAttribute('href');
  $('download-sheet').removeAttribute('href');
}

function stopCamera() {
  if (timerId) { clearInterval(timerId); timerId = null; }
  $('countdown').hidden = true;
  if (mediaStream) {
    for (const t of mediaStream.getTracks()) t.stop();
    mediaStream = null;
  }
  const video = $('video');
  if (video) video.srcObject = null;
  $('camera-box').hidden = true;
}

function switchTab(mode) {
  const isCam = mode === 'camera';
  $('tab-upload').classList.toggle('is-active', !isCam);
  $('tab-upload').setAttribute('aria-pressed', String(!isCam));
  $('tab-camera').classList.toggle('is-active', isCam);
  $('tab-camera').setAttribute('aria-pressed', String(isCam));
  $('upload-panel').hidden = isCam;
  if (!isCam) stopCamera();
}

async function startCamera() {
  clearError();
  if (!navigator.mediaDevices?.getUserMedia) {
    showError('Camera capture is not supported in this browser. Please upload a photo instead.');
    return;
  }
  stopCamera();
  switchTab('camera');
  setStatus('Requesting camera permission…');
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode, width: { ideal: 1280 }, height: { ideal: 1280 } },
      audio: false
    });
    const video = $('video');
    video.srcObject = mediaStream;
    video.classList.toggle('is-mirrored', facingMode === 'user');
    $('camera-box').hidden = false;
    setStatus('Align your head and shoulders inside the outline, then capture.');
  } catch (err) {
    switchTab('upload');
    showError('Could not access camera (' + (err.message || 'permission denied') + '). You can still upload any photo.');
    setStatus('');
  }
}

async function getFaceDetector() {
  if (faceDetector) return faceDetector;
  const mp = await import(MEDIAPIPE_URL);
  const vision = await mp.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM);
  try {
    faceDetector = await mp.FaceDetector.createFromOptions(vision, {
      baseOptions: { modelAssetPath: FACE_MODEL, delegate: 'GPU' },
      runningMode: 'IMAGE',
      minDetectionConfidence: 0.45
    });
  } catch {
    faceDetector = await mp.FaceDetector.createFromOptions(vision, {
      baseOptions: { modelAssetPath: FACE_MODEL, delegate: 'CPU' },
      runningMode: 'IMAGE',
      minDetectionConfidence: 0.45
    });
  }
  return faceDetector;
}

async function detectFace(canvas) {
  try {
    setStatus('Detecting face & head angle locally…');
    const detector = await getFaceDetector();
    const res = detector.detect(canvas);
    return res?.detections?.[0] || null;
  } catch {
    return null;
  }
}

async function ensureWhiteBackground(bgChoice) {
  const hex = resolveBgColor(bgChoice, '#ffffff') || '#ffffff';
  if (!whiteCutoutCanvas) {
    setStatus('Loading local AI background model (first use only)…');
    if (!modnetSeg) {
      const tf = await import(TRANSFORMERS_URL);
      tf.env.allowLocalModels = false;
      tf.env.useBrowserCache = true;
      let hasGpu = false;
      try { if (navigator.gpu) hasGpu = Boolean(await navigator.gpu.requestAdapter()); } catch { hasGpu = false; }
      const attempts = hasGpu
        ? [{ device: 'webgpu', dtype: 'fp32' }, { device: 'wasm', dtype: 'q8' }, { device: 'wasm', dtype: 'fp32' }]
        : [{ device: 'wasm', dtype: 'q8' }, { device: 'wasm', dtype: 'fp32' }];
      let err;
      for (const opts of attempts) {
        try {
          modnetSeg = await tf.pipeline('background-removal', 'Xenova/modnet', {
            ...opts,
            progress_callback: info => {
              if (info?.status === 'progress' && typeof info.progress === 'number') {
                setStatus(`Downloading portrait AI: ${Math.round(info.progress)}%`);
              }
            }
          });
          break;
        } catch (e) { err = e; }
      }
      if (!modnetSeg) throw err || new Error('Could not load background AI.');
    }

    setStatus('Removing old background on your device…');
    const scale = Math.min(1, 1024 / Math.max(sourceCanvas.width, sourceCanvas.height));
    const tmp = document.createElement('canvas');
    tmp.width = Math.max(1, Math.round(sourceCanvas.width * scale));
    tmp.height = Math.max(1, Math.round(sourceCanvas.height * scale));
    tmp.getContext('2d').drawImage(sourceCanvas, 0, 0, tmp.width, tmp.height);
    const tmpBlob = await encode(tmp, 'image/png', 1);
    const tmpUrl = URL.createObjectURL(tmpBlob);
    let rawOut;
    try {
      rawOut = await modnetSeg(tmpUrl);
    } finally {
      URL.revokeObjectURL(tmpUrl);
    }
    const rawImg = Array.isArray(rawOut) ? rawOut[0] : rawOut;
    const ch = rawImg.channels || Math.round(rawImg.data.length / (rawImg.width * rawImg.height));
    const alphaBytes = extractAlphaBytes(rawImg.data, rawImg.width, rawImg.height, ch);
    const srcData = sourceCanvas.getContext('2d').getImageData(0, 0, sourceCanvas.width, sourceCanvas.height);
    const masked = applyMaskToRgba(srcData.data, sourceCanvas.width, sourceCanvas.height, alphaBytes, rawImg.width, rawImg.height);
    whiteCutoutCanvas = document.createElement('canvas');
    whiteCutoutCanvas.width = sourceCanvas.width;
    whiteCutoutCanvas.height = sourceCanvas.height;
    whiteCutoutCanvas.getContext('2d').putImageData(new ImageData(masked, sourceCanvas.width, sourceCanvas.height), 0, 0);
  }

  const filled = document.createElement('canvas');
  filled.width = whiteCutoutCanvas.width;
  filled.height = whiteCutoutCanvas.height;
  const ctx = filled.getContext('2d');
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, filled.width, filled.height);
  ctx.drawImage(whiteCutoutCanvas, 0, 0);
  return filled;
}

function getPreset() {
  const raw = $('preset').value;
  const idx = raw === 'custom' ? 0 : (Number(raw) || 0);
  const base = PASSPORT_PRESETS[idx] || PASSPORT_PRESETS[0];
  const w = Math.max(50, Math.min(4000, Number($('width').value) || base.width));
  const h = Math.max(50, Math.min(4000, Number($('height').value) || base.height));
  return { ...base, width: w, height: h };
}

function drawPreviewGuide(canvas, preset) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.save();
  ctx.strokeStyle = 'rgba(19, 93, 102, 0.72)';
  ctx.lineWidth = Math.max(1.5, w / 280);
  ctx.setLineDash([6, 4]);
  // Eye level band
  const eyeY = h * (preset.eyeTopRatio || 0.43);
  ctx.beginPath();
  ctx.moveTo(0, eyeY);
  ctx.lineTo(w, eyeY);
  ctx.stroke();
  // Vertical center
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, h);
  ctx.stroke();
  // Head oval guide
  ctx.beginPath();
  ctx.ellipse(w / 2, h * 0.46, w * 0.25, h * (preset.headRatio || 0.64) * 0.48, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function renderFramedPassport(src, preset) {
  const outW = preset.width, outH = preset.height;
  const tr = autoTransform || computePassportTransform(src.width, src.height, outW, outH, detection, preset);
  const zoom = Number($('zoom').value) || 1;
  const angleDeg = Number($('angle').value) || 0;
  const panX = ((Number($('pan-x').value) || 0) / 100) * outW;
  const panY = ((Number($('pan-y').value) || 0) / 100) * outH;

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  const bgVal = $('bg').value;
  ctx.fillStyle = bgVal === 'original' ? '#ffffff' : (resolveBgColor(bgVal, '#ffffff') || '#ffffff');
  ctx.fillRect(0, 0, outW, outH);

  ctx.save();
  ctx.translate(tr.targetX + panX, tr.targetY + panY);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.scale(tr.scale * zoom, tr.scale * zoom);
  ctx.drawImage(src, -tr.cx, -tr.cy);
  ctx.restore();
  return canvas;
}

function renderPrintSheet(singleCanvas) {
  const layout = computePrintSheetLayout(singleCanvas.width, singleCanvas.height, 1800, 1200);
  const sheet = document.createElement('canvas');
  sheet.width = layout.sheetW;
  sheet.height = layout.sheetH;
  const ctx = sheet.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, sheet.width, sheet.height);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1;
  for (const tile of layout.tiles) {
    ctx.drawImage(singleCanvas, tile.x, tile.y, tile.width, tile.height);
    ctx.strokeRect(tile.x - 0.5, tile.y - 0.5, tile.width + 1, tile.height + 1);
  }
  return { sheet, count: layout.tiles.length };
}

async function generateOutputs(token) {
  if (!sourceCanvas) return;
  const preset = getPreset();
  const bgChoice = $('bg').value;

  if (bgChoice === 'original') {
    activeCanvas = sourceCanvas;
  } else {
    activeCanvas = await ensureWhiteBackground(bgChoice);
  }
  if (token !== revision) return;

  const cleanPhoto = renderFramedPassport(activeCanvas, preset);
  const previewCanvas = $('preview-canvas');
  previewCanvas.width = cleanPhoto.width;
  previewCanvas.height = cleanPhoto.height;
  previewCanvas.getContext('2d').drawImage(cleanPhoto, 0, 0);
  if ($('guides').checked) drawPreviewGuide(previewCanvas, preset);

  const format = $('format').value;
  const maxKb = Number($('max-kb').value) || 0;
  let singleBlob;
  if (maxKb > 0) {
    singleBlob = await encodeUnderLimit(cleanPhoto, format, maxKb * 1000, 0.93, encode);
    if (!singleBlob) {
      throw new Error(`Cannot fit inside ${maxKb} KB as ${format.split('/')[1].toUpperCase()}. Switch to JPG or raise Max KB.`);
    }
  } else {
    singleBlob = await encode(cleanPhoto, format, 0.93);
  }

  const { sheet, count } = renderPrintSheet(cleanPhoto);
  const sheetBlob = await encode(sheet, 'image/jpeg', 0.93);
  if (token !== revision) return;

  if (singleUrl) URL.revokeObjectURL(singleUrl);
  if (sheetUrl) URL.revokeObjectURL(sheetUrl);
  singleUrl = URL.createObjectURL(singleBlob);
  sheetUrl = URL.createObjectURL(sheetBlob);

  const ext = format === 'image/png' ? 'png' : 'jpg';
  $('result-pixels').textContent = `${cleanPhoto.width} × ${cleanPhoto.height} px`;
  $('result-size').textContent = `${bytesLabel(singleBlob.size)} · ${ext.toUpperCase()}`;
  $('sheet-info').textContent = `${count} photos · 4×6 in (300 DPI)`;
  $('download-single').href = singleUrl;
  $('download-single').download = `${currentFileName}-passport.${ext}`;
  $('download-sheet').href = sheetUrl;
  $('download-sheet').download = `${currentFileName}-4x6-sheet-${count}x.jpg`;
  $('result').hidden = false;

  const angleVal = Number($('angle').value) || 0;
  $('ai-note').textContent = detection
    ? `✓ Face detected · Head tilt leveled (${angleVal > 0 ? '+' : ''}${angleVal}°) · Eyes & crown aligned`
    : 'Face auto-detection could not locate eyes clearly—use Straighten, Zoom & Position sliders below to frame inside the guide.';
  setStatus('Passport photo ready! Fine-tune sliders or download single / 4×6 print sheet.');
}

async function processSourceCanvas(canvas, labelName) {
  const token = ++revision;
  clearError();
  clearExports();
  sourceCanvas = canvas;
  whiteCutoutCanvas = null;
  activeCanvas = sourceCanvas;
  currentFileName = labelName.replace(/\.[^.]+$/, '') || 'passport-photo';
  $('filename').textContent = labelName;
  $('original-details').textContent = `${canvas.width} × ${canvas.height} px`;
  $('selected').hidden = false;
  $('submit').disabled = false;

  detection = await detectFace(sourceCanvas);
  if (token !== revision) return;

  const preset = getPreset();
  autoTransform = computePassportTransform(sourceCanvas.width, sourceCanvas.height, preset.width, preset.height, detection, preset);
  $('angle').value = autoTransform.angleDeg;
  $('angle-val').textContent = `${autoTransform.angleDeg}°`;
  $('zoom').value = 1;
  $('zoom-val').textContent = '1.00×';
  $('pan-x').value = 0;
  $('pan-y').value = 0;

  await generateOutputs(token);
  if (token === revision) {
    $('result').focus();
    track('image_processed');
  }
}

async function handleUploadedFile(file) {
  if (!file || busy) return;
  clearError();
  setStatus('Reading image…');
  try {
    const img = await loadImage(file);
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    c.getContext('2d').drawImage(img, 0, 0);
    await processSourceCanvas(c, file.name);
    track('image_selected');
  } catch (e) {
    showError(e.message);
    setStatus('');
  }
}

function snapCameraNow() {
  const video = $('video');
  if (!video.videoWidth || !video.videoHeight) return;
  const c = document.createElement('canvas');
  c.width = video.videoWidth;
  c.height = video.videoHeight;
  const ctx = c.getContext('2d');
  // Draw un-mirrored so clothing/logos stay natural in passport output
  ctx.drawImage(video, 0, 0, c.width, c.height);
  stopCamera();
  switchTab('upload');
  processSourceCanvas(c, 'camera-passport-photo.jpg');
  track('image_selected');
}

function applyPresetInputs() {
  const raw = $('preset').value;
  if (raw === 'custom') {
    $('advanced').open = true;
    $('size-summary').textContent = `Custom · ${$('width').value || 413} × ${$('height').value || 531} px`;
    return;
  }
  const idx = Number(raw) || 0;
  const p = PASSPORT_PRESETS[idx] || PASSPORT_PRESETS[0];
  $('width').value = p.width;
  $('height').value = p.height;
  $('max-kb').value = p.kb || '';
  $('size-summary').textContent = `${p.label} (300 DPI)`;
  if (sourceCanvas) {
    autoTransform = computePassportTransform(sourceCanvas.width, sourceCanvas.height, p.width, p.height, detection, p);
  }
}

async function refreshLive() {
  if (!sourceCanvas || busy) return;
  const token = ++revision;
  clearError();
  busy = true;
  $('submit').disabled = true;
  try {
    await generateOutputs(token);
  } catch (e) {
    showError(e.message);
  } finally {
    busy = false;
    $('submit').disabled = !sourceCanvas;
  }
}

// Event bindings
$('tab-upload').addEventListener('click', () => switchTab('upload'));
$('tab-camera').addEventListener('click', startCamera);
$('cam-close').addEventListener('click', () => switchTab('upload'));
$('cam-flip').addEventListener('click', () => {
  facingMode = facingMode === 'user' ? 'environment' : 'user';
  startCamera();
});
$('cam-snap').addEventListener('click', snapCameraNow);
$('cam-timer').addEventListener('click', () => {
  if (timerId) { clearInterval(timerId); timerId = null; $('countdown').hidden = true; return; }
  let left = 3;
  $('countdown').textContent = String(left);
  $('countdown').hidden = false;
  timerId = setInterval(() => {
    left--;
    if (left <= 0) {
      clearInterval(timerId);
      timerId = null;
      $('countdown').hidden = true;
      snapCameraNow();
    } else {
      $('countdown').textContent = String(left);
    }
  }, 1000);
});

$('file').addEventListener('change', e => handleUploadedFile(e.target.files[0]));
const drop = $('drop');
for (const ev of ['dragenter', 'dragover']) drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('dragging'); });
for (const ev of ['dragleave', 'drop']) drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('dragging'); });
drop.addEventListener('drop', e => handleUploadedFile(e.dataTransfer.files[0]));
window.addEventListener('dragover', e => e.preventDefault());
window.addEventListener('drop', e => e.preventDefault());
document.addEventListener('paste', e => {
  if (busy) return;
  const f = [...(e.clipboardData?.items || [])].find(x => x.kind === 'file')?.getAsFile();
  if (f) { e.preventDefault(); handleUploadedFile(f); }
});

$('preset').addEventListener('change', () => { applyPresetInputs(); refreshLive(); });
for (const id of ['width', 'height']) {
  $(id).addEventListener('change', () => {
    $('preset').value = 'custom';
    $('size-summary').textContent = `Custom · ${$('width').value || 413} × ${$('height').value || 531} px`;
    refreshLive();
  });
}
for (const id of ['bg', 'format', 'max-kb', 'guides']) {
  $(id).addEventListener('change', refreshLive);
}
for (const id of ['zoom', 'angle', 'pan-x', 'pan-y']) {
  $(id).addEventListener('input', () => {
    $('zoom-val').textContent = `${Number($('zoom').value).toFixed(2)}×`;
    $('angle-val').textContent = `${$('angle').value}°`;
    if (!sourceCanvas || busy) return;
    // Fast synchronous canvas redraw while dragging sliders
    const preset = getPreset();
    const clean = renderFramedPassport(activeCanvas || sourceCanvas, preset);
    const previewCanvas = $('preview-canvas');
    previewCanvas.width = clean.width;
    previewCanvas.height = clean.height;
    previewCanvas.getContext('2d').drawImage(clean, 0, 0);
    if ($('guides').checked) drawPreviewGuide(previewCanvas, preset);
  });
  $(id).addEventListener('change', refreshLive);
}

$('reset-align').addEventListener('click', () => {
  if (!sourceCanvas) return;
  const preset = getPreset();
  autoTransform = computePassportTransform(sourceCanvas.width, sourceCanvas.height, preset.width, preset.height, detection, preset);
  $('angle').value = autoTransform.angleDeg;
  $('angle-val').textContent = `${autoTransform.angleDeg}°`;
  $('zoom').value = 1;
  $('zoom-val').textContent = '1.00×';
  $('pan-x').value = 0;
  $('pan-y').value = 0;
  refreshLive();
});

$('form').addEventListener('submit', e => { e.preventDefault(); refreshLive(); });
$('remove').addEventListener('click', () => {
  revision++;
  stopCamera();
  clearExports();
  clearError();
  sourceCanvas = null;
  whiteCutoutCanvas = null;
  activeCanvas = null;
  detection = null;
  autoTransform = null;
  $('selected').hidden = true;
  $('submit').disabled = true;
  $('file').value = '';
  setStatus('');
});

$('download-single').addEventListener('click', () => track('image_download'));
$('download-sheet').addEventListener('click', () => track('image_download'));
window.addEventListener('pagehide', stopCamera);
applyPresetInputs();
