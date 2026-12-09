import { validatePdfFile, isPdfBytes } from './pdf-core.js';
import {
  hexToRgb01,
  normalizeLinkUrl,
  normBoxToPdf,
  fitImageInBox,
  extractClickableTextBoxes
} from './pdf-editor-core.js';
import { qrcode } from './vendor/qrcode.mjs';

// Enable full UTF-8 strings in qrcode-generator
qrcode.stringToBytes = s => Array.from(new TextEncoder().encode(s));

const $ = id => document.getElementById('pe-' + id);
const PDFJS_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
const PDFJS_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
const PDFLIB_URL = 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.esm.min.js';

let pdfjsLib = null;
let pdfLibMod = null;
let pdfDocJs = null;

let currentFile = null;
let currentBytes = null;
let outputUrl = null;
let numPages = 0;
let currentPage = 1;
let zoom = 1;
let activeTool = 'select'; // 'select'|'edit-text'|'add-text'|'cover'|'link'|'draw'|'eyedrop'
let eyedropTarget = null; // 'cover' | 'text-bg'

// Edits per 1-based page number; mediaStore holds binary assets by assetId
let editsByPage = {};
const mediaStore = new Map();
const textBoxesByPage = new Map();
const pageSizeByNum = new Map();
const renderedPageCache = new Map();

let selectedId = null;
let undoStack = [];
let redoStack = [];
let uidCounter = 1;
let dragState = null;
let drawStroke = null;
let busy = false;

const bytesLabel = n => n >= 1000000 ? `${(n / 1000000).toFixed(2)} MB` : `${(n / 1000).toFixed(2)} KB`;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

function track(name) {
  if (typeof window.gtag === 'function') window.gtag('event', name, { tool: 'free-pdf-editor' });
}
function setStatus(msg) { $('status').textContent = msg; }
function showError(msg) { $('error').textContent = msg; $('error').hidden = false; }
function clearError() { $('error').hidden = true; $('error').textContent = ''; }

function snapshotState() {
  return JSON.stringify(editsByPage);
}
function pushHistory() {
  undoStack.push(snapshotState());
  if (undoStack.length > 40) undoStack.shift();
  redoStack = [];
  syncHistoryButtons();
}
function syncHistoryButtons() {
  $('undo').disabled = undoStack.length === 0;
  $('redo').disabled = redoStack.length === 0;
}

function getPageEdits(p = currentPage) {
  if (!editsByPage[p]) editsByPage[p] = [];
  return editsByPage[p];
}
function getSelectedItem() {
  return getPageEdits().find(item => item.id === selectedId) || null;
}

async function getLibs() {
  if (!pdfjsLib) {
    setStatus('Loading local PDF editor libraries…');
    pdfjsLib = await import(PDFJS_URL);
    pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
  }
  if (!pdfLibMod) pdfLibMod = await import(PDFLIB_URL);
  return { pdfjs: pdfjsLib, PDFLib: pdfLibMod };
}

function makeQrCanvas(text, fg = '#000000', bg = '#ffffff', size = 400) {
  const qr = qrcode(0, 'M');
  qr.addData(text || 'https://www.hypercompressor.online', 'Byte');
  qr.make();
  const count = qr.getModuleCount();
  const quiet = 2;
  const total = count + quiet * 2;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = fg;
  const cell = size / total;
  for (let r = 0; r < count; r++) {
    for (let col = 0; col < count; col++) {
      if (qr.isDark(r, col)) {
        ctx.fillRect(Math.floor((col + quiet) * cell), Math.floor((r + quiet) * cell), Math.ceil(cell), Math.ceil(cell));
      }
    }
  }
  return c;
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error('Could not decode image.'));
    im.src = src;
  });
}

async function ensureBaseRendered() {
  if (!pdfDocJs) return;
  const baseCanvas = $('base');
  const overlay = $('overlay');
  const cacheKey = `${currentPage}@${zoom}`;

  const page = await pdfDocJs.getPage(currentPage);
  const rawVp = page.getViewport({ scale: 1 });
  pageSizeByNum.set(currentPage, { widthPt: rawVp.width, heightPt: rawVp.height });

  if (!textBoxesByPage.has(currentPage)) {
    const tc = await page.getTextContent();
    textBoxesByPage.set(currentPage, extractClickableTextBoxes(tc.items, rawVp.width, rawVp.height));
  }

  const stageW = Math.min(820, Math.max(300, ($('stage-wrap').clientWidth || 760) - 8)) * zoom;
  const renderScale = (stageW / rawVp.width) * (window.devicePixelRatio > 1 ? 1.5 : 1.25);
  const vp = page.getViewport({ scale: renderScale });

  baseCanvas.width = Math.round(vp.width);
  baseCanvas.height = Math.round(vp.height);
  baseCanvas.style.width = `${Math.round(stageW)}px`;
  baseCanvas.style.height = `${Math.round((rawVp.height / rawVp.width) * stageW)}px`;

  overlay.width = baseCanvas.width;
  overlay.height = baseCanvas.height;
  overlay.style.width = baseCanvas.style.width;
  overlay.style.height = baseCanvas.style.height;

  const ctx = baseCanvas.getContext('2d');
  if (renderedPageCache.has(cacheKey)) {
    ctx.drawImage(renderedPageCache.get(cacheKey), 0, 0, baseCanvas.width, baseCanvas.height);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, baseCanvas.width, baseCanvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    const snap = document.createElement('canvas');
    snap.width = baseCanvas.width;
    snap.height = baseCanvas.height;
    snap.getContext('2d').drawImage(baseCanvas, 0, 0);
    renderedPageCache.set(cacheKey, snap);
  }
  renderOverlay();
}

function drawWrappedText(ctx, text, x, y, maxW, fontPx, lineHeight) {
  const paragraphs = String(text || '').split('\n');
  let curY = y;
  for (const para of paragraphs) {
    const words = para.split(/\s+/);
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, curY);
        line = word;
        curY += lineHeight;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
}

function renderOverlay() {
  const overlay = $('overlay');
  const ctx = overlay.getContext('2d');
  const W = overlay.width, H = overlay.height;
  const pageInfo = pageSizeByNum.get(currentPage) || { widthPt: 595, heightPt: 842 };
  const ptToCanvas = W / pageInfo.widthPt;
  ctx.clearRect(0, 0, W, H);

  // Show clickable text boxes gently in edit-text mode
  if (activeTool === 'edit-text') {
    const boxes = textBoxesByPage.get(currentPage) || [];
    ctx.save();
    ctx.strokeStyle = 'rgba(19, 93, 102, 0.42)';
    ctx.fillStyle = 'rgba(19, 93, 102, 0.06)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    for (const b of boxes) {
      ctx.fillRect(b.x * W, b.y * H, b.w * W, b.h * H);
      ctx.strokeRect(b.x * W, b.y * H, b.w * W, b.h * H);
    }
    ctx.restore();
  }

  for (const item of getPageEdits()) {
    const bx = item.x * W, by = item.y * H, bw = item.w * W, bh = item.h * H;
    ctx.save();

    if (item.type === 'cover') {
      ctx.fillStyle = item.bgColor || '#ffffff';
      ctx.fillRect(bx, by, bw, bh);
    } else if (item.type === 'image') {
      if (item.coverBg) {
        ctx.fillStyle = item.coverBg;
        ctx.fillRect(bx, by, bw, bh);
      }
      const asset = mediaStore.get(item.assetId);
      if (asset?.img) {
        const f = fitImageInBox(asset.img.naturalWidth, asset.img.naturalHeight, bx, by, bw, bh, item.fit || 'fit');
        ctx.save();
        ctx.beginPath();
        ctx.rect(bx, by, bw, bh);
        ctx.clip();
        ctx.drawImage(asset.img, f.sx, f.sy, f.sw, f.sh, f.dx, f.dy, f.dw, f.dh);
        ctx.restore();
      }
    } else if (item.type === 'qr') {
      if (item.bg !== 'transparent') {
        ctx.fillStyle = item.bg || '#ffffff';
        ctx.fillRect(bx, by, bw, bh);
      }
      const qrSize = item.label ? bh * 0.82 : bh;
      const qrX = bx + (bw - qrSize) / 2;
      const qrCanvas = makeQrCanvas(item.value, item.fg || '#000000', item.bg || '#ffffff', 256);
      ctx.drawImage(qrCanvas, qrX, by, qrSize, qrSize);
      if (item.label) {
        const lblPx = Math.max(10, Math.round(bh * 0.11));
        ctx.fillStyle = item.fg || '#000000';
        ctx.font = `600 ${lblPx}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(item.label, bx + bw / 2, by + qrSize + 2, bw);
      }
    } else if (item.type === 'text') {
      if (item.bgColor) {
        ctx.fillStyle = item.bgColor;
        ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
      }
      const fontPx = Math.max(8, (item.fontSize || 14) * ptToCanvas);
      const fam = item.fontFamily === 'Times' ? 'Georgia, serif' : item.fontFamily === 'Courier' ? 'monospace' : 'Helvetica, Arial, sans-serif';
      ctx.font = `${item.bold ? 'bold ' : ''}${fontPx}px ${fam}`;
      ctx.fillStyle = item.color || '#111827';
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      drawWrappedText(ctx, item.text, bx, by, Math.max(20, bw), fontPx, fontPx * 1.18);
    } else if (item.type === 'link') {
      if (item.style === 'box') {
        ctx.fillStyle = 'rgba(37, 99, 235, 0.08)';
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 3]);
        ctx.strokeRect(bx, by, bw, bh);
      } else if (item.style === 'underline') {
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = Math.max(1.5, ptToCanvas * 1.2);
        ctx.beginPath();
        ctx.moveTo(bx, by + bh);
        ctx.lineTo(bx + bw, by + bh);
        ctx.stroke();
      } else {
        // Light editor-only dashed hint so invisible links are still easy to spot while editing
        ctx.strokeStyle = 'rgba(37, 99, 235, 0.4)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(bx, by, bw, bh);
      }
      if (item.label) {
        const fontPx = Math.max(10, Math.min(bh * 0.72, 14 * ptToCanvas));
        ctx.fillStyle = '#1d4ed8';
        ctx.font = `600 ${fontPx}px Helvetica, Arial, sans-serif`;
        ctx.textBaseline = 'middle';
        ctx.fillText(item.label, bx + 2, by + bh / 2, Math.max(10, bw - 4));
      }
    } else if (item.type === 'draw' && item.points?.length > 1) {
      ctx.strokeStyle = item.color || '#111827';
      ctx.lineWidth = (item.lineWidth || 2) * ptToCanvas;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(item.points[0].x * W, item.points[0].y * H);
      for (let i = 1; i < item.points.length; i++) {
        ctx.lineTo(item.points[i].x * W, item.points[i].y * H);
      }
      ctx.stroke();
    }

    if (item.id === selectedId) {
      ctx.strokeStyle = '#135d66';
      ctx.lineWidth = 2;
      ctx.setLineDash([]);
      ctx.strokeRect(bx - 2, by - 2, bw + 4, bh + 4);
      // Bottom-right resize handle
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#135d66';
      ctx.fillRect(bx + bw - 5, by + bh - 5, 11, 11);
      ctx.strokeRect(bx + bw - 5, by + bh - 5, 11, 11);
    }
    ctx.restore();
  }

  if (drawStroke && drawStroke.points.length > 1) {
    ctx.save();
    ctx.strokeStyle = drawStroke.color;
    ctx.lineWidth = drawStroke.lineWidth * ptToCanvas;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(drawStroke.points[0].x * W, drawStroke.points[0].y * H);
    for (let i = 1; i < drawStroke.points.length; i++) {
      ctx.lineTo(drawStroke.points[i].x * W, drawStroke.points[i].y * H);
    }
    ctx.stroke();
    ctx.restore();
  }
}

function setTool(tool) {
  activeTool = tool;
  for (const btn of document.querySelectorAll('[data-pe-tool]')) {
    const on = btn.dataset.peTool === tool;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  }
  const hints = {
    select: 'Click any item to move or resize. Drag bottom-right square to resize.',
    'edit-text': 'Click any highlighted text on the PDF to edit/replace words.',
    'add-text': 'Click anywhere on the PDF page to insert new text.',
    cover: 'Drag or click on the page to place a whiteout / cover box.',
    link: 'Click or drag on the page to add a clickable URL link.',
    draw: 'Draw a signature or mark directly on the PDF.',
    eyedrop: 'Click anywhere on the PDF page to match its exact paper color.'
  };
  $('tool-hint').textContent = hints[tool] || '';
  $('overlay').style.cursor = tool === 'draw' || tool === 'eyedrop' ? 'crosshair' : tool === 'add-text' ? 'text' : 'default';
  renderOverlay();
}

function syncInspector() {
  const item = getSelectedItem();
  $('inspector').hidden = !item;
  for (const panel of ['text', 'image', 'qr', 'link', 'cover']) {
    $('insp-' + panel).hidden = !item || item.type !== panel;
  }
  if (!item) return;

  if (item.type === 'text') {
    $('text-val').value = item.text || '';
    $('text-font').value = item.fontFamily || 'Helvetica';
    $('text-size').value = item.fontSize || 14;
    $('text-bold').checked = Boolean(item.bold);
    $('text-color').value = item.color || '#111827';
    $('text-bg-on').checked = Boolean(item.bgColor);
    $('text-bg').value = item.bgColor || '#ffffff';
  } else if (item.type === 'image') {
    $('img-fit').value = item.fit || 'fit';
    $('img-cover-on').checked = Boolean(item.coverBg);
    $('img-cover').value = item.coverBg || '#ffffff';
  } else if (item.type === 'qr') {
    $('qr-val').value = item.value || '';
    $('qr-label').value = item.label || '';
    $('qr-fg').value = item.fg || '#000000';
    $('qr-bg').value = item.bg || '#ffffff';
    $('qr-clickable').checked = Boolean(item.clickable);
  } else if (item.type === 'link') {
    $('link-url').value = item.url || '';
    $('link-label').value = item.label || '';
    $('link-style').value = item.style || 'underline';
  } else if (item.type === 'cover') {
    $('cover-color').value = item.bgColor || '#ffffff';
  }
}

function pointerNorm(e) {
  const rect = $('overlay').getBoundingClientRect();
  return {
    x: clamp((e.clientX - rect.left) / rect.width, 0, 1),
    y: clamp((e.clientY - rect.top) / rect.height, 0, 1),
    rect
  };
}

function hitTestHandle(item, nx, ny, rect) {
  const tolX = 14 / rect.width;
  const tolY = 14 / rect.height;
  return Math.abs(nx - (item.x + item.w)) <= tolX && Math.abs(ny - (item.y + item.h)) <= tolY;
}

function hitTestItem(nx, ny) {
  const list = getPageEdits();
  for (let i = list.length - 1; i >= 0; i--) {
    const it = list[i];
    if (nx >= it.x - 0.01 && nx <= it.x + it.w + 0.01 && ny >= it.y - 0.01 && ny <= it.y + it.h + 0.01) {
      return it;
    }
  }
  return null;
}

function addNewItem(item) {
  pushHistory();
  getPageEdits().push(item);
  selectedId = item.id;
  syncInspector();
  renderOverlay();
}

$('overlay').addEventListener('pointerdown', e => {
  if (!pdfDocJs || busy) return;
  const { x, y, rect } = pointerNorm(e);

  if (activeTool === 'eyedrop') {
    const base = $('base');
    const px = clamp(Math.floor(x * base.width), 0, base.width - 1);
    const py = clamp(Math.floor(y * base.height), 0, base.height - 1);
    const d = base.getContext('2d').getImageData(px, py, 1, 1).data;
    const hex = '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('');
    const sel = getSelectedItem();
    if (sel) {
      pushHistory();
      if (sel.type === 'cover') sel.bgColor = hex;
      else if (sel.type === 'text') sel.bgColor = hex;
      else if (sel.type === 'image') sel.coverBg = hex;
      syncInspector();
    }
    setTool('select');
    return;
  }

  if (activeTool === 'draw') {
    $('overlay').setPointerCapture(e.pointerId);
    drawStroke = {
      id: 'd-' + (uidCounter++),
      type: 'draw',
      x, y, w: 0.01, h: 0.01,
      points: [{ x, y }],
      color: '#111827',
      lineWidth: 2
    };
    return;
  }

  const sel = getSelectedItem();
  if (sel && hitTestHandle(sel, x, y, rect)) {
    $('overlay').setPointerCapture(e.pointerId);
    pushHistory();
    dragState = { mode: 'resize', item: sel, startX: x, startY: y, origW: sel.w, origH: sel.h };
    return;
  }

  const hit = hitTestItem(x, y);
  if (hit && (activeTool === 'select' || hit.type !== 'cover')) {
    selectedId = hit.id;
    syncInspector();
    renderOverlay();
    $('overlay').setPointerCapture(e.pointerId);
    pushHistory();
    dragState = { mode: 'move', item: hit, startX: x, startY: y, origX: hit.x, origY: hit.y };
    return;
  }

  if (activeTool === 'edit-text') {
    const boxes = textBoxesByPage.get(currentPage) || [];
    const matched = boxes.find(b => x >= b.x - 0.008 && x <= b.x + b.w + 0.008 && y >= b.y - 0.008 && y <= b.y + b.h + 0.008);
    if (matched) {
      addNewItem({
        id: 't-' + (uidCounter++),
        type: 'text',
        x: matched.x,
        y: matched.y,
        w: Math.max(0.12, matched.w + 0.03),
        h: Math.max(0.025, matched.h),
        text: matched.str,
        fontFamily: 'Helvetica',
        fontSize: Math.round(matched.fontSize * 10) / 10,
        bold: false,
        color: '#111827',
        bgColor: '#ffffff'
      });
      setTool('select');
      $('text-val').focus();
    } else {
      setStatus('Click directly on a highlighted word/line, or switch to Add Text.');
    }
    return;
  }

  if (activeTool === 'add-text') {
    addNewItem({
      id: 't-' + (uidCounter++),
      type: 'text',
      x: clamp(x, 0, 0.72),
      y: clamp(y, 0, 0.92),
      w: 0.28,
      h: 0.045,
      text: 'New text',
      fontFamily: 'Helvetica',
      fontSize: 14,
      bold: false,
      color: '#111827',
      bgColor: ''
    });
    setTool('select');
    $('text-val').focus();
    return;
  }

  if (activeTool === 'cover') {
    addNewItem({
      id: 'c-' + (uidCounter++),
      type: 'cover',
      x: clamp(x - 0.08, 0, 0.8),
      y: clamp(y - 0.02, 0, 0.92),
      w: 0.18,
      h: 0.05,
      bgColor: '#ffffff'
    });
    setTool('select');
    return;
  }

  if (activeTool === 'link') {
    addNewItem({
      id: 'l-' + (uidCounter++),
      type: 'link',
      x: clamp(x - 0.05, 0, 0.75),
      y: clamp(y - 0.02, 0, 0.94),
      w: 0.24,
      h: 0.04,
      url: 'https://www.hypercompressor.online',
      label: 'Click here',
      style: 'underline'
    });
    setTool('select');
    $('link-url').focus();
    return;
  }

  selectedId = null;
  syncInspector();
  renderOverlay();
});

$('overlay').addEventListener('pointermove', e => {
  if (!pdfDocJs) return;
  const { x, y } = pointerNorm(e);
  if (drawStroke) {
    drawStroke.points.push({ x, y });
    renderOverlay();
    return;
  }
  if (!dragState) return;
  const it = dragState.item;
  if (dragState.mode === 'move') {
    it.x = clamp(dragState.origX + (x - dragState.startX), 0, 1 - it.w);
    it.y = clamp(dragState.origY + (y - dragState.startY), 0, 1 - it.h);
  } else if (dragState.mode === 'resize') {
    const newW = clamp(dragState.origW + (x - dragState.startX), 0.03, 1 - it.x);
    let newH = clamp(dragState.origH + (y - dragState.startY), 0.02, 1 - it.y);
    if (it.type === 'qr') {
      const pageInfo = pageSizeByNum.get(currentPage) || { widthPt: 595, heightPt: 842 };
      const sidePt = newW * pageInfo.widthPt;
      newH = clamp(sidePt / pageInfo.heightPt, 0.03, 1 - it.y);
    }
    it.w = newW;
    it.h = newH;
  }
  renderOverlay();
});

for (const ev of ['pointerup', 'pointercancel']) {
  $('overlay').addEventListener(ev, () => {
    if (drawStroke && drawStroke.points.length > 1) {
      let minX = 1, minY = 1, maxX = 0, maxY = 0;
      for (const p of drawStroke.points) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }
      drawStroke.x = minX;
      drawStroke.y = minY;
      drawStroke.w = Math.max(0.02, maxX - minX);
      drawStroke.h = Math.max(0.02, maxY - minY);
      pushHistory();
      getPageEdits().push(drawStroke);
      selectedId = drawStroke.id;
      syncInspector();
    }
    drawStroke = null;
    dragState = null;
    renderOverlay();
  });
}

async function openPdfFile(file) {
  if (!file || busy) return;
  clearError();
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = null;
  $('result').hidden = true;
  try {
    validatePdfFile(file);
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!isPdfBytes(bytes)) throw new Error('This file is not a valid PDF.');
    const { pdfjs } = await getLibs();

    let doc;
    try {
      doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
    } catch (err) {
      if (err?.name === 'PasswordException') {
        throw new Error('This PDF is password-locked. Unlock it first with Free PDF Password Remover.');
      }
      throw new Error('Could not open this PDF.');
    }

    currentFile = file;
    currentBytes = bytes;
    pdfDocJs = doc;
    numPages = doc.numPages;
    currentPage = 1;
    editsByPage = {};
    mediaStore.clear();
    textBoxesByPage.clear();
    renderedPageCache.clear();
    selectedId = null;
    undoStack = [];
    redoStack = [];
    syncHistoryButtons();

    $('filename').textContent = file.name;
    $('original-details').textContent = `${bytesLabel(file.size)} · ${numPages} page${numPages === 1 ? '' : 's'}`;
    $('selected').hidden = false;
    $('studio').hidden = false;
    $('drop').hidden = true;
    $('page-label').textContent = `Page 1 of ${numPages}`;
    $('prev-page').disabled = true;
    $('next-page').disabled = numPages <= 1;

    await ensureBaseRendered();
    setTool('edit-text');
    setStatus('Click any text on the page to edit it, or add a photo, QR code or link.');
    track('image_selected');
  } catch (e) {
    showError(e.message);
    setStatus('');
  }
}

async function insertPhotoFile(file) {
  if (!file || !pdfDocJs) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    showError('Choose a JPG, PNG or WebP photo to insert.');
    return;
  }
  clearError();
  const dataUrl = await new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(new Error('Could not read photo.'));
    r.readAsDataURL(file);
  });
  const img = await loadImageElement(dataUrl);
  const assetId = 'img-' + (uidCounter++);
  mediaStore.set(assetId, { img, dataUrl });

  const pageInfo = pageSizeByNum.get(currentPage) || { widthPt: 595, heightPt: 842 };
  const wNorm = 0.25;
  const hNorm = clamp((wNorm * pageInfo.widthPt * (img.naturalHeight / img.naturalWidth)) / pageInfo.heightPt, 0.06, 0.5);

  addNewItem({
    id: 'p-' + (uidCounter++),
    type: 'image',
    assetId,
    x: 0.36,
    y: 0.25,
    w: wNorm,
    h: hNorm,
    fit: 'fit',
    coverBg: '#ffffff'
  });
  setTool('select');
  setStatus('Drag and resize the photo over the area you want to replace.');
}

function insertQrCode(text) {
  if (!pdfDocJs) return;
  clearError();
  const pageInfo = pageSizeByNum.get(currentPage) || { widthPt: 595, heightPt: 842 };
  const wNorm = 0.18;
  const hNorm = clamp((wNorm * pageInfo.widthPt) / pageInfo.heightPt, 0.06, 0.45);
  addNewItem({
    id: 'q-' + (uidCounter++),
    type: 'qr',
    x: 0.41,
    y: 0.35,
    w: wNorm,
    h: hNorm,
    value: text || 'https://www.hypercompressor.online',
    label: '',
    fg: '#000000',
    bg: '#ffffff',
    clickable: true
  });
  setTool('select');
  $('qr-val').focus();
  setStatus('Drag and resize the square QR code over the old QR or anywhere on the page.');
}

async function exportEditedPdf() {
  if (!currentBytes || !pdfDocJs || busy) return;
  clearError();
  busy = true;
  $('export').disabled = true;
  $('export').textContent = 'Building PDF…';
  setStatus('Applying text, photos, QR codes and links locally…');

  try {
    const { PDFLib } = await getLibs();
    const { PDFDocument, StandardFonts, PDFName, PDFString, rgb } = PDFLib;
    const outDoc = await PDFDocument.load(currentBytes);

    const fontMap = {
      Helvetica: await outDoc.embedFont(StandardFonts.Helvetica),
      HelveticaBold: await outDoc.embedFont(StandardFonts.HelveticaBold),
      Times: await outDoc.embedFont(StandardFonts.TimesRoman),
      TimesBold: await outDoc.embedFont(StandardFonts.TimesRomanBold),
      Courier: await outDoc.embedFont(StandardFonts.Courier),
      CourierBold: await outDoc.embedFont(StandardFonts.CourierBold)
    };

    const pages = outDoc.getPages();
    let totalEdits = 0;

    for (let pNum = 1; pNum <= pages.length; pNum++) {
      const list = editsByPage[pNum];
      if (!list || !list.length) continue;
      const page = pages[pNum - 1];
      const { width: pageW, height: pageH } = page.getSize();

      for (const item of list) {
        totalEdits++;
        const box = normBoxToPdf(item, pageW, pageH);

        if (item.type === 'cover') {
          const c = hexToRgb01(item.bgColor || '#ffffff');
          page.drawRectangle({ x: box.x, y: box.y, width: box.width, height: box.height, color: rgb(c.r, c.g, c.b) });
        } else if (item.type === 'image') {
          if (item.coverBg) {
            const c = hexToRgb01(item.coverBg);
            page.drawRectangle({ x: box.x, y: box.y, width: box.width, height: box.height, color: rgb(c.r, c.g, c.b) });
          }
          const asset = mediaStore.get(item.assetId);
          if (asset?.img) {
            // Render cleanly fitted/cropped PNG onto canvas at 2x pt resolution for crisp PDF output
            const cw = Math.max(10, Math.round(box.width * 2));
            const ch = Math.max(10, Math.round(box.height * 2));
            const tmp = document.createElement('canvas');
            tmp.width = cw;
            tmp.height = ch;
            const tctx = tmp.getContext('2d');
            if (item.coverBg) {
              tctx.fillStyle = item.coverBg;
              tctx.fillRect(0, 0, cw, ch);
            }
            const f = fitImageInBox(asset.img.naturalWidth, asset.img.naturalHeight, 0, 0, cw, ch, item.fit || 'fit');
            tctx.drawImage(asset.img, f.sx, f.sy, f.sw, f.sh, f.dx, f.dy, f.dw, f.dh);
            const pngBlob = await new Promise(r => tmp.toBlob(r, 'image/png'));
            const embedded = await outDoc.embedPng(new Uint8Array(await pngBlob.arrayBuffer()));
            page.drawImage(embedded, { x: box.x, y: box.y, width: box.width, height: box.height });
          }
        } else if (item.type === 'qr') {
          if (item.bg && item.bg !== 'transparent') {
            const c = hexToRgb01(item.bg);
            page.drawRectangle({ x: box.x, y: box.y, width: box.width, height: box.height, color: rgb(c.r, c.g, c.b) });
          }
          const qrCanvas = makeQrCanvas(item.value, item.fg || '#000000', item.bg || '#ffffff', 512);
          const qrBlob = await new Promise(r => qrCanvas.toBlob(r, 'image/png'));
          const embeddedQr = await outDoc.embedPng(new Uint8Array(await qrBlob.arrayBuffer()));
          const qrPtH = item.label ? box.height * 0.82 : box.height;
          const qrPtX = box.x + (box.width - qrPtH) / 2;
          page.drawImage(embeddedQr, {
            x: qrPtX,
            y: box.y + (item.label ? box.height * 0.18 : 0),
            width: qrPtH,
            height: qrPtH
          });
          if (item.label) {
            const lc = hexToRgb01(item.fg || '#000000');
            const fSize = Math.max(7, Math.round(box.height * 0.11));
            const tw = fontMap.HelveticaBold.widthOfTextAtSize(item.label, fSize);
            page.drawText(item.label, {
              x: box.x + Math.max(0, (box.width - tw) / 2),
              y: box.y + 3,
              size: fSize,
              font: fontMap.HelveticaBold,
              color: rgb(lc.r, lc.g, lc.b)
            });
          }
          if (item.clickable && item.value) {
            try {
              const safeUrl = normalizeLinkUrl(item.value);
              const linkAnnot = outDoc.context.obj({
                Type: 'Annot',
                Subtype: 'Link',
                Rect: box.rect,
                Border: [0, 0, 0],
                A: { Type: 'Action', S: 'URI', URI: PDFString.of(safeUrl) }
              });
              const ref = outDoc.context.register(linkAnnot);
              let annots = page.node.lookup(PDFName.of('Annots'));
              if (!annots) page.node.set(PDFName.of('Annots'), outDoc.context.obj([ref]));
              else annots.push(ref);
            } catch {}
          }
        } else if (item.type === 'text') {
          if (item.bgColor) {
            const bgc = hexToRgb01(item.bgColor);
            page.drawRectangle({ x: box.x - 2, y: box.y - 2, width: box.width + 4, height: box.height + 4, color: rgb(bgc.r, bgc.g, bgc.b) });
          }
          const key = (item.fontFamily || 'Helvetica') + (item.bold ? 'Bold' : '');
          const font = fontMap[key] || fontMap.Helvetica;
          const fSize = Number(item.fontSize) || 14;
          const tc = hexToRgb01(item.color || '#111827');
          page.drawText(String(item.text || ''), {
            x: box.x,
            y: box.y + box.height - fSize * 0.9,
            size: fSize,
            font,
            color: rgb(tc.r, tc.g, tc.b),
            maxWidth: Math.max(20, box.width),
            lineHeight: fSize * 1.18
          });
        } else if (item.type === 'link') {
          const safeUrl = normalizeLinkUrl(item.url);
          if (item.label) {
            const fSize = Math.max(8, Math.min(14, box.height * 0.65));
            page.drawText(item.label, {
              x: box.x + 2,
              y: box.y + (box.height - fSize) / 2,
              size: fSize,
              font: fontMap.HelveticaBold,
              color: rgb(0.11, 0.3, 0.85)
            });
          }
          if (item.style === 'underline') {
            page.drawLine({
              start: { x: box.x, y: box.y },
              end: { x: box.x + box.width, y: box.y },
              thickness: 1.2,
              color: rgb(0.11, 0.3, 0.85)
            });
          }
          const linkAnnot = outDoc.context.obj({
            Type: 'Annot',
            Subtype: 'Link',
            Rect: box.rect,
            Border: item.style === 'box' ? [0, 0, 1] : [0, 0, 0],
            C: [0.15, 0.39, 0.92],
            A: { Type: 'Action', S: 'URI', URI: PDFString.of(safeUrl) }
          });
          const ref = outDoc.context.register(linkAnnot);
          let annots = page.node.lookup(PDFName.of('Annots'));
          if (!annots) page.node.set(PDFName.of('Annots'), outDoc.context.obj([ref]));
          else annots.push(ref);
        } else if (item.type === 'draw' && item.points?.length > 1) {
          const dc = hexToRgb01(item.color || '#111827');
          for (let i = 1; i < item.points.length; i++) {
            const p0 = item.points[i - 1], p1 = item.points[i];
            page.drawLine({
              start: { x: p0.x * pageW, y: (1 - p0.y) * pageH },
              end: { x: p1.x * pageW, y: (1 - p1.y) * pageH },
              thickness: item.lineWidth || 2,
              color: rgb(dc.r, dc.g, dc.b)
            });
          }
        }
      }
    }

    const savedBytes = await outDoc.save();
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    const blob = new Blob([savedBytes], { type: 'application/pdf' });
    outputUrl = URL.createObjectURL(blob);

    $('out-size').textContent = bytesLabel(blob.size);
    $('out-edits').textContent = `${totalEdits} edit${totalEdits === 1 ? '' : 's'} applied`;
    $('download').href = outputUrl;
    $('download').download = (currentFile.name.replace(/\.pdf$/i, '') || 'document') + '-edited.pdf';
    $('result').hidden = false;
    $('result').focus();
    setStatus('PDF exported! Download your edited file below.');
    track('image_processed');
  } catch (err) {
    showError(err.message || 'Could not export edited PDF.');
    setStatus('');
  } finally {
    busy = false;
    $('export').disabled = false;
    $('export').textContent = 'Download edited PDF free ↓';
  }
}

// Toolbar & file wiring
$('file').addEventListener('change', e => openPdfFile(e.target.files[0]));
const drop = $('drop');
for (const ev of ['dragenter', 'dragover']) drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('dragging'); });
for (const ev of ['dragleave', 'drop']) drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('dragging'); });
drop.addEventListener('drop', e => openPdfFile(e.dataTransfer.files[0]));
window.addEventListener('dragover', e => e.preventDefault());
window.addEventListener('drop', e => e.preventDefault());

for (const btn of document.querySelectorAll('[data-pe-tool]')) {
  btn.addEventListener('click', () => setTool(btn.dataset.peTool));
}
$('add-photo-btn').addEventListener('click', () => $('photo-input').click());
$('photo-input').addEventListener('change', e => {
  if (e.target.files[0]) insertPhotoFile(e.target.files[0]);
  e.target.value = '';
});
$('add-qr-btn').addEventListener('click', () => insertQrCode('https://www.hypercompressor.online'));

$('prev-page').addEventListener('click', async () => {
  if (currentPage <= 1) return;
  currentPage--;
  selectedId = null;
  syncInspector();
  $('page-label').textContent = `Page ${currentPage} of ${numPages}`;
  $('prev-page').disabled = currentPage <= 1;
  $('next-page').disabled = currentPage >= numPages;
  await ensureBaseRendered();
});
$('next-page').addEventListener('click', async () => {
  if (currentPage >= numPages) return;
  currentPage++;
  selectedId = null;
  syncInspector();
  $('page-label').textContent = `Page ${currentPage} of ${numPages}`;
  $('prev-page').disabled = currentPage <= 1;
  $('next-page').disabled = currentPage >= numPages;
  await ensureBaseRendered();
});
$('zoom').addEventListener('change', async () => {
  zoom = Number($('zoom').value) || 1;
  await ensureBaseRendered();
});

$('undo').addEventListener('click', () => {
  if (!undoStack.length) return;
  redoStack.push(snapshotState());
  editsByPage = JSON.parse(undoStack.pop());
  selectedId = null;
  syncInspector();
  syncHistoryButtons();
  renderOverlay();
});
$('redo').addEventListener('click', () => {
  if (!redoStack.length) return;
  undoStack.push(snapshotState());
  editsByPage = JSON.parse(redoStack.pop());
  selectedId = null;
  syncInspector();
  syncHistoryButtons();
  renderOverlay();
});

$('del-item').addEventListener('click', () => {
  if (!selectedId) return;
  pushHistory();
  editsByPage[currentPage] = getPageEdits().filter(x => x.id !== selectedId);
  selectedId = null;
  syncInspector();
  renderOverlay();
});
$('dup-item').addEventListener('click', () => {
  const item = getSelectedItem();
  if (!item) return;
  const copy = { ...item, id: 'c-' + (uidCounter++), x: clamp(item.x + 0.03, 0, 1 - item.w), y: clamp(item.y + 0.03, 0, 1 - item.h) };
  addNewItem(copy);
});

// Inspector field bindings
for (const [elId, prop, cast] of [
  ['text-val', 'text', String],
  ['text-font', 'fontFamily', String],
  ['text-size', 'fontSize', Number],
  ['text-color', 'color', String],
  ['img-fit', 'fit', String],
  ['qr-val', 'value', String],
  ['qr-label', 'label', String],
  ['qr-fg', 'fg', String],
  ['qr-bg', 'bg', String],
  ['link-url', 'url', String],
  ['link-label', 'label', String],
  ['link-style', 'style', String],
  ['cover-color', 'bgColor', String]
]) {
  $(elId).addEventListener('input', () => {
    const item = getSelectedItem();
    if (!item) return;
    item[prop] = cast($(elId).value);
    renderOverlay();
  });
}
$('text-bold').addEventListener('change', () => {
  const item = getSelectedItem();
  if (item) { item.bold = $('text-bold').checked; renderOverlay(); }
});
$('text-bg-on').addEventListener('change', () => {
  const item = getSelectedItem();
  if (item) { item.bgColor = $('text-bg-on').checked ? $('text-bg').value : ''; renderOverlay(); }
});
$('text-bg').addEventListener('input', () => {
  const item = getSelectedItem();
  if (item && $('text-bg-on').checked) { item.bgColor = $('text-bg').value; renderOverlay(); }
});
$('img-cover-on').addEventListener('change', () => {
  const item = getSelectedItem();
  if (item) { item.coverBg = $('img-cover-on').checked ? $('img-cover').value : ''; renderOverlay(); }
});
$('img-cover').addEventListener('input', () => {
  const item = getSelectedItem();
  if (item && $('img-cover-on').checked) { item.coverBg = $('img-cover').value; renderOverlay(); }
});
$('qr-clickable').addEventListener('change', () => {
  const item = getSelectedItem();
  if (item) { item.clickable = $('qr-clickable').checked; }
});
$('eyedrop-btn').addEventListener('click', () => setTool('eyedrop'));

$('export').addEventListener('click', exportEditedPdf);
$('download').addEventListener('click', () => track('image_download'));
$('remove').addEventListener('click', () => {
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = null;
  currentFile = null;
  currentBytes = null;
  pdfDocJs = null;
  editsByPage = {};
  mediaStore.clear();
  selectedId = null;
  $('selected').hidden = true;
  $('studio').hidden = true;
  $('result').hidden = true;
  $('drop').hidden = false;
  $('file').value = '';
  setStatus('');
});

document.addEventListener('keydown', e => {
  if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
    e.preventDefault();
    $('del-item').click();
  }
});
