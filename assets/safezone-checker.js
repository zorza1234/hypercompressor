import {
  CANVAS_W,
  CANVAS_H,
  PLATFORMS,
  getSafeZoneSpec,
  computeMediaPlacement,
  detectTextBoxCollision,
  drawDefaultSampleScene,
  drawDangerMaskOnCanvas,
  drawPlatformUiOnCanvas,
  drawTextBoxesOnCanvas
} from './safezone-core.js';

const $ = id => document.getElementById(id);

const ACCEPTED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const ACCEPTED_VIDEO_TYPES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);
const ACCEPTED_EXT_RE = /\.(png|jpe?g|webp|mp4|webm|mov)$/i;

const state = {
  mediaType: 'sample', // 'sample' | 'image' | 'video'
  objectUrl: null,
  fileName: '',
  mediaW: CANVAS_W,
  mediaH: CANVAS_H,
  fitMode: 'fill', // 'fill' | 'fit'
  panX: 0,
  panY: 0,
  platform: 'reels', // 'reels' | 'shorts' | 'tiktok' | 'universal'
  mode: 'organic', // 'organic' | 'strict'
  captionLength: 'short', // 'short' | 'long'
  reelsGridCrop: false,
  overlayMode: 'both', // 'ui' | 'mask' | 'both'
  overlayOpacity: 85,
  textBoxes: [],
  selectedBoxId: null,
  nextBoxId: 1,
  mobileTab: 'platform'
};

function fmtTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function showError(msg) {
  const el = $('sz-error');
  if (!el) return;
  el.textContent = msg || '';
  el.hidden = !msg;
}

function setStatus(msg) {
  const el = $('sz-status');
  if (el) el.textContent = msg || '';
}

function releaseObjectUrl() {
  if (state.objectUrl) {
    URL.revokeObjectURL(state.objectUrl);
    state.objectUrl = null;
  }
}

function renderSampleCanvas() {
  const c = $('sz-sample-canvas');
  if (!c) return;
  c.width = CANVAS_W;
  c.height = CANVAS_H;
  const ctx = c.getContext('2d');
  drawDefaultSampleScene(ctx);
}

function currentPlacement() {
  return computeMediaPlacement(state.mediaW, state.mediaH, state.fitMode, state.panX, state.panY);
}

function updateMediaLayer() {
  const sampleEl = $('sz-sample-canvas');
  const imgEl = $('sz-img');
  const vidEl = $('sz-video');
  const wrap = $('sz-media-layer');
  if (!wrap) return;

  sampleEl.hidden = state.mediaType !== 'sample';
  imgEl.hidden = state.mediaType !== 'image';
  vidEl.hidden = state.mediaType !== 'video';
  $('sz-video-bar').hidden = state.mediaType !== 'video';

  const placement = currentPlacement();
  const activeEl = state.mediaType === 'image' ? imgEl : state.mediaType === 'video' ? vidEl : sampleEl;

  activeEl.style.left = `${(placement.drawX / CANVAS_W) * 100}%`;
  activeEl.style.top = `${(placement.drawY / CANVAS_H) * 100}%`;
  activeEl.style.width = `${(placement.drawW / CANVAS_W) * 100}%`;
  activeEl.style.height = `${(placement.drawH / CANVAS_H) * 100}%`;

  const non916 = state.mediaType !== 'sample' && !placement.isNineSixteen;
  $('sz-ratio-controls').hidden = state.mediaType === 'sample';
  $('sz-aspect-badge').textContent = state.mediaType === 'sample'
    ? '9:16 Sample'
    : placement.isNineSixteen
      ? `Exact 9:16 (${state.mediaW}×${state.mediaH})`
      : `Non-9:16 detected (${state.mediaW}×${state.mediaH})`;
  $('sz-aspect-badge').classList.toggle('is-warn', non916);

  const canDrag = state.mediaType !== 'sample' && (
    Math.abs(placement.drawW - CANVAS_W) > 1 || Math.abs(placement.drawH - CANVAS_H) > 1
  );
  wrap.classList.toggle('can-drag', canDrag);
  $('sz-drag-hint').hidden = !canDrag;

  for (const btn of document.querySelectorAll('[data-sz-fit]')) {
    const on = btn.dataset.szFit === state.fitMode;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  }
}

function buildMaskOverlay(spec) {
  const maskLayer = $('sz-mask-layer');
  if (!maskLayer) return;

  const showMask = state.overlayMode === 'mask' || state.overlayMode === 'both';
  maskLayer.hidden = !showMask;
  maskLayer.style.opacity = String(state.overlayOpacity / 100);
  if (!showMask) return;

  const topPct = (spec.effective.top / CANVAS_H) * 100;
  const botPct = (spec.effective.bottom / CANVAS_H) * 100;
  const leftPct = (spec.effective.left / CANVAS_W) * 100;
  const rightPct = (spec.effective.right / CANVAS_W) * 100;
  const baseBotPct = (spec.base.bottom / CANVAS_H) * 100;

  const safeW = Math.round(spec.activeSafeRect.width);
  const safeH = Math.round(spec.activeSafeRect.height);

  maskLayer.innerHTML = `
    <svg class="sz-mask-svg" viewBox="0 0 1080 1920" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id="sz-hatch-pat" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="24" stroke="rgba(229,115,115,0.42)" stroke-width="4" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="1080" height="${spec.effective.top}" fill="rgba(179,57,57,0.26)"/>
      <rect x="0" y="0" width="1080" height="${spec.effective.top}" fill="url(#sz-hatch-pat)"/>
      <rect x="0" y="${CANVAS_H - spec.effective.bottom}" width="1080" height="${spec.effective.bottom}" fill="rgba(179,57,57,0.26)"/>
      <rect x="0" y="${CANVAS_H - spec.effective.bottom}" width="1080" height="${spec.effective.bottom}" fill="url(#sz-hatch-pat)"/>
      <rect x="0" y="${spec.effective.top}" width="${spec.effective.left}" height="${Math.max(0, CANVAS_H - spec.effective.top - spec.effective.bottom)}" fill="rgba(179,57,57,0.26)"/>
      <rect x="0" y="${spec.effective.top}" width="${spec.effective.left}" height="${Math.max(0, CANVAS_H - spec.effective.top - spec.effective.bottom)}" fill="url(#sz-hatch-pat)"/>
      <rect x="${CANVAS_W - spec.effective.right}" y="${spec.effective.top}" width="${spec.effective.right}" height="${Math.max(0, CANVAS_H - spec.effective.top - spec.effective.bottom)}" fill="rgba(179,57,57,0.26)"/>
      <rect x="${CANVAS_W - spec.effective.right}" y="${spec.effective.top}" width="${spec.effective.right}" height="${Math.max(0, CANVAS_H - spec.effective.top - spec.effective.bottom)}" fill="url(#sz-hatch-pat)"/>
      ${spec.captionExtra > 0 ? `<rect x="${spec.effective.left}" y="${CANVAS_H - spec.effective.bottom}" width="${safeW}" height="${spec.captionExtra}" fill="rgba(200,100,40,0.28)"/><line x1="${spec.effective.left}" y1="${CANVAS_H - spec.base.bottom}" x2="${CANVAS_W - spec.effective.right}" y2="${CANVAS_H - spec.base.bottom}" stroke="#e58b54" stroke-width="3" stroke-dasharray="14 8"/>` : ''}
      ${spec.gridCrop > 0 ? `<rect x="0" y="0" width="1080" height="${spec.gridCrop}" fill="rgba(15,23,42,0.34)"/><rect x="0" y="${CANVAS_H - spec.gridCrop}" width="1080" height="${spec.gridCrop}" fill="rgba(15,23,42,0.34)"/><line x1="0" y1="${spec.gridCrop}" x2="1080" y2="${spec.gridCrop}" stroke="#e58b54" stroke-width="4" stroke-dasharray="16 10"/><line x1="0" y1="${CANVAS_H - spec.gridCrop}" x2="1080" y2="${CANVAS_H - spec.gridCrop}" stroke="#e58b54" stroke-width="4" stroke-dasharray="16 10"/>` : ''}
      <rect x="${spec.effective.left}" y="${spec.effective.top}" width="${safeW}" height="${safeH}" fill="none" stroke="#5dc28b" stroke-width="5"/>
    </svg>
    <span class="sz-dim-pill sz-dim-top" style="top:${Math.max(2, topPct / 2)}%">Top ${spec.effective.top}px</span>
    <span class="sz-dim-pill sz-dim-bottom" style="bottom:${Math.max(2, (spec.captionExtra > 0 ? baseBotPct : botPct) / 2)}%">${spec.captionExtra > 0 ? `Bottom ${spec.base.bottom}px + ${spec.captionExtra}px caption` : `Bottom ${spec.effective.bottom}px`}</span>
    <span class="sz-dim-pill sz-dim-left" style="left:${Math.min(18, leftPct + 1)}%">L ${spec.effective.left}px</span>
    <span class="sz-dim-pill sz-dim-right" style="right:${Math.min(22, rightPct + 1)}%">R ${spec.effective.right}px</span>
    <span class="sz-safe-badge" style="top:${topPct + 1.5}%">Safe: ${safeW}×${safeH}px</span>
    ${spec.gridCrop > 0 ? `<span class="sz-grid-badge" style="top:12.8%">3:4 Profile Grid Crop (1080×1440)</span>` : ''}
  `;
}

function svgIcon(name) {
  const icons = {
    heart: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
    comment: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    dots: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    thumbUp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>',
    thumbDown: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10zM17 2h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/></svg>',
    remix: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>',
    music: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>'
  };
  return icons[name] || '';
}

function buildUiOverlay(spec) {
  const uiLayer = $('sz-ui-layer');
  if (!uiLayer) return;

  const showUi = state.overlayMode === 'ui' || state.overlayMode === 'both';
  uiLayer.hidden = !showUi;
  uiLayer.style.opacity = String(state.overlayOpacity / 100);
  if (!showUi) return;

  const plat = PLATFORMS[state.platform] || PLATFORMS.reels;
  const isLong = state.captionLength === 'long';
  const captionText = isLong ? plat.captionLong : plat.captionShort;
  const isTiktok = state.platform === 'tiktok';
  const isShorts = state.platform === 'shorts';
  const isUniversal = state.platform === 'universal';

  const topHtml = isTiktok
    ? `<div class="sz-ui-top sz-ui-top-center"><span>Following</span><span class="is-on">For You</span><i class="sz-ui-ico sz-ui-top-r">${svgIcon('search')}</i></div>`
    : isShorts
      ? `<div class="sz-ui-top"><strong>Shorts</strong><span class="sz-ui-top-icons">${svgIcon('search')}${svgIcon('dots')}</span></div>`
      : `<div class="sz-ui-top"><strong>${isUniversal ? 'Reels · Shorts · TikTok' : 'Reels'}</strong><span class="sz-ui-top-icons">${svgIcon('camera')}</span></div>`;

  const railButtons = isShorts
    ? [
        [svgIcon('thumbUp'), '128K'],
        [svgIcon('thumbDown'), 'Dislike'],
        [svgIcon('comment'), '1.4K'],
        [svgIcon('share'), 'Share'],
        [svgIcon('remix'), 'Remix']
      ]
    : isTiktok
      ? [
          [svgIcon('heart'), '245K'],
          [svgIcon('comment'), '3.1K'],
          [svgIcon('bookmark'), '18K'],
          [svgIcon('share'), '4.2K']
        ]
      : [
          [svgIcon('heart'), '84.2K'],
          [svgIcon('comment'), '1.2K'],
          [svgIcon('share'), '4.8K'],
          [svgIcon('dots'), '']
        ];

  const railHtml = `
    <div class="sz-ui-rail ${isTiktok ? 'is-tiktok' : ''}">
      ${isTiktok ? '<div class="sz-ui-tt-avatar"><span>H</span><em>+</em></div>' : ''}
      ${railButtons.map(([ico, lbl]) => `<div class="sz-ui-action">${ico}${lbl ? `<span>${lbl}</span>` : ''}</div>`).join('')}
      <div class="sz-ui-disc" aria-hidden="true">${svgIcon('music')}</div>
    </div>
  `;

  const bottomHtml = `
    <div class="sz-ui-bottom ${isTiktok ? 'is-tiktok' : ''} ${isLong ? 'is-long' : ''}">
      <div class="sz-ui-creator">
        <span class="sz-ui-avatar">H</span>
        <strong>${plat.handle}</strong>
        <span class="sz-ui-follow">${isShorts ? 'Subscribe' : 'Follow'}</span>
      </div>
      <p class="sz-ui-caption">${captionText}</p>
      <div class="sz-ui-audio">${svgIcon('music')}<span>${plat.audio}</span></div>
    </div>
    ${isTiktok ? '<div class="sz-ui-tt-tabs"><span>Home</span><span>Friends</span><span class="sz-tt-plus">+</span><span>Inbox</span><span>Profile</span></div>' : ''}
  `;

  uiLayer.innerHTML = `<div class="sz-ui-chrome ${isLong ? 'is-expanded' : ''}">${topHtml}${railHtml}${bottomHtml}</div>`;
}

function renderTextBoxesAndCollisions(spec) {
  const layer = $('sz-text-layer');
  const statusEl = $('sz-collision-status');
  const inspEl = $('sz-text-inspector');
  if (!layer || !statusEl) return;

  layer.innerHTML = '';
  const allIssues = [];

  for (const box of state.textBoxes) {
    const col = detectTextBoxCollision(box, spec);
    if (!col.safe) {
      allIssues.push({
        label: box.text.slice(0, 18) || `Box #${box.id}`,
        details: col.details
      });
    }

    const el = document.createElement('div');
    el.className = `sz-text-box ${box.id === state.selectedBoxId ? 'is-selected' : ''} ${col.safe ? 'is-safe' : 'is-clipped'}`;
    el.dataset.boxId = String(box.id);
    el.style.left = `${(box.x / CANVAS_W) * 100}%`;
    el.style.top = `${(box.y / CANVAS_H) * 100}%`;
    el.style.width = `${(box.width / CANVAS_W) * 100}%`;
    el.style.height = `${(box.height / CANVAS_H) * 100}%`;
    el.style.background = box.bgColor === 'transparent' ? 'rgba(15,23,42,0.28)' : box.bgColor;
    el.style.color = box.textColor;

    const span = document.createElement('span');
    span.className = 'sz-text-content';
    span.textContent = box.text;
    // Scale font size visually proportional to 1080 width
    const stageW = $('sz-phone-screen')?.clientWidth || 320;
    span.style.fontSize = `${Math.max(10, (box.fontSize * stageW) / CANVAS_W)}px`;

    const badge = document.createElement('em');
    badge.className = 'sz-box-flag';
    badge.textContent = col.safe ? 'SAFE' : `CLIPPED: ${col.edges.join(', ')}`;

    const handle = document.createElement('span');
    handle.className = 'sz-resize-handle';
    handle.title = 'Drag to resize box';
    handle.dataset.resizeId = String(box.id);

    el.append(span, badge, handle);
    layer.appendChild(el);
  }

  if (!state.textBoxes.length) {
    statusEl.className = 'sz-collision-banner is-neutral';
    statusEl.textContent = 'Collision detector active · Click “Add Test Text” to drop a subtitle or hook box.';
  } else if (!allIssues.length) {
    statusEl.className = 'sz-collision-banner is-safe';
    statusEl.textContent = `Safe · All ${state.textBoxes.length} test text box${state.textBoxes.length > 1 ? 'es fit' : ' fits'} cleanly inside safe margins.`;
  } else {
    statusEl.className = 'sz-collision-banner is-clipped';
    const summary = allIssues
      .map(i => `${i.details.map(d => `${d.edge} (${d.px}px)`).join(', ')}`)
      .join(' | ');
    statusEl.textContent = `Clipped by UI · Overlapping edge${allIssues.length > 1 ? 's' : ''}: ${summary}`;
  }

  const sel = state.textBoxes.find(b => b.id === state.selectedBoxId);
  if (inspEl) {
    inspEl.hidden = !sel;
    if (sel) {
      if ($('sz-box-text').value !== sel.text) $('sz-box-text').value = sel.text;
      $('sz-box-size').value = String(sel.fontSize);
      $('sz-box-bg').value = sel.bgColor;
    }
  }
}

function updateReadout(spec) {
  const el = $('sz-margin-readout');
  if (!el) return;
  const safeW = Math.round(spec.activeSafeRect.width);
  const safeH = Math.round(spec.activeSafeRect.height);
  el.textContent = `Top ${spec.effective.top}px · Bottom ${spec.effective.bottom}px · Left ${spec.effective.left}px · Right ${spec.effective.right}px · Safe ${safeW}×${safeH}px`;
}

function refreshAll() {
  const spec = getSafeZoneSpec({
    platform: state.platform,
    mode: state.mode,
    captionLength: state.captionLength,
    reelsGridCrop: state.reelsGridCrop
  });

  $('sz-reels-grid-wrap').hidden = state.platform !== 'reels';
  $('sz-strict-btn').textContent = (PLATFORMS[state.platform] || PLATFORMS.reels).strictLabel;

  for (const btn of document.querySelectorAll('[data-sz-platform]')) {
    const on = btn.dataset.szPlatform === state.platform;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  }
  for (const btn of document.querySelectorAll('[data-sz-mode]')) {
    const on = btn.dataset.szMode === state.mode;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  }
  for (const btn of document.querySelectorAll('[data-sz-overlay]')) {
    const on = btn.dataset.szOverlay === state.overlayMode;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  }
  for (const btn of document.querySelectorAll('[data-sz-caption]')) {
    const on = btn.dataset.szCaption === state.captionLength;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  }

  updateMediaLayer();
  buildMaskOverlay(spec);
  buildUiOverlay(spec);
  renderTextBoxesAndCollisions(spec);
  updateReadout(spec);
}

async function handleFile(file) {
  if (!file) return;
  showError('');
  const isImage = ACCEPTED_IMAGE_TYPES.has(file.type) || /\.(png|jpe?g|webp)$/i.test(file.name);
  const isVideo = ACCEPTED_VIDEO_TYPES.has(file.type) || /\.(mp4|webm|mov)$/i.test(file.name);

  if (!isImage && !isVideo && !ACCEPTED_EXT_RE.test(file.name)) {
    showError('Please choose a PNG, JPG, WebP image or MP4, WebM, MOV video.');
    return;
  }

  releaseObjectUrl();
  const objUrl = URL.createObjectURL(file);
  state.objectUrl = objUrl;
  state.fileName = file.name;
  state.panX = 0;
  state.panY = 0;

  if (isImage) {
    const imgEl = $('sz-img');
    imgEl.onload = () => {
      state.mediaType = 'image';
      state.mediaW = imgEl.naturalWidth || CANVAS_W;
      state.mediaH = imgEl.naturalHeight || CANVAS_H;
      const p = computeMediaPlacement(state.mediaW, state.mediaH, 'fill');
      state.fitMode = p.isNineSixteen ? 'fill' : 'fit';
      $('sz-selected-info').textContent = `${file.name} · ${state.mediaW}×${state.mediaH}px`;
      $('sz-selected-bar').hidden = false;
      setStatus('Image loaded locally in your browser.');
      refreshAll();
    };
    imgEl.onerror = () => {
      releaseObjectUrl();
      showError('Could not read that image file.');
    };
    imgEl.src = objUrl;
  } else {
    const vidEl = $('sz-video');
    vidEl.onloadedmetadata = () => {
      state.mediaType = 'video';
      state.mediaW = vidEl.videoWidth || CANVAS_W;
      state.mediaH = vidEl.videoHeight || CANVAS_H;
      const p = computeMediaPlacement(state.mediaW, state.mediaH, 'fill');
      state.fitMode = p.isNineSixteen ? 'fill' : 'fit';
      vidEl.muted = true;
      $('sz-mute-btn').textContent = 'Unmute';
      $('sz-play-btn').textContent = 'Play';
      $('sz-seek').max = String(vidEl.duration || 0);
      $('sz-seek').value = '0';
      $('sz-time-label').textContent = `0:00 / ${fmtTime(vidEl.duration)}`;
      $('sz-selected-info').textContent = `${file.name} · ${state.mediaW}×${state.mediaH}px · ${fmtTime(vidEl.duration)}`;
      $('sz-selected-bar').hidden = false;
      setStatus('Video loaded locally via Object URL (zero upload).');
      refreshAll();
      vidEl.play().then(() => {
        $('sz-play-btn').textContent = 'Pause';
      }).catch(() => {});
    };
    vidEl.onerror = () => {
      releaseObjectUrl();
      showError('Your browser could not decode this video format. Try MP4 (H.264) or WebM.');
    };
    vidEl.src = objUrl;
  }
}

function resetToSample() {
  const vid = $('sz-video');
  if (vid && !vid.paused) vid.pause();
  vid?.removeAttribute('src');
  $('sz-img')?.removeAttribute('src');
  releaseObjectUrl();
  state.mediaType = 'sample';
  state.fileName = '';
  state.mediaW = CANVAS_W;
  state.mediaH = CANVAS_H;
  state.fitMode = 'fill';
  state.panX = 0;
  state.panY = 0;
  $('sz-selected-bar').hidden = true;
  if ($('sz-file')) $('sz-file').value = '';
  showError('');
  setStatus('Restored built-in 9:16 sample grid.');
  refreshAll();
}

function addTestTextBox() {
  const id = state.nextBoxId++;
  const offset = ((id - 1) % 4) * 55;
  const box = {
    id,
    text: id === 1 ? 'Hook headline or subtitle' : `Caption line #${id}`,
    x: 165,
    y: Math.min(1380, 1220 + offset),
    width: 750,
    height: 150,
    fontSize: 48,
    bgColor: 'rgba(19, 93, 102, 0.88)',
    textColor: '#f7f8f8'
  };
  state.textBoxes.push(box);
  state.selectedBoxId = id;
  refreshAll();
}

function downloadCanvasPng(canvas, filename) {
  canvas.toBlob(blob => {
    if (!blob) return;
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = dlUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
  }, 'image/png');
}

function exportTransparentTemplate() {
  const spec = getSafeZoneSpec({
    platform: state.platform,
    mode: state.mode,
    captionLength: state.captionLength,
    reelsGridCrop: state.reelsGridCrop
  });
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext('2d');
  drawDangerMaskOnCanvas(ctx, spec, { opacity: 1, forTemplate: true });
  const name = `hypercompressor-${state.platform}-${state.mode}-safe-zone-1080x1920.png`;
  downloadCanvasPng(canvas, name);
  setStatus(`Downloaded transparent 1080×1920 template (${name}).`);
}

function drawBaseMediaToExportCanvas(ctx) {
  ctx.fillStyle = '#0b0f12';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const placement = currentPlacement();
  if (state.mediaType === 'image') {
    const img = $('sz-img');
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, placement.drawX, placement.drawY, placement.drawW, placement.drawH);
      return;
    }
  } else if (state.mediaType === 'video') {
    const vid = $('sz-video');
    if (vid && vid.readyState >= 2) {
      ctx.drawImage(vid, placement.drawX, placement.drawY, placement.drawW, placement.drawH);
      return;
    }
  }
  drawDefaultSampleScene(ctx);
}

function exportPreviewSnapshot() {
  const spec = getSafeZoneSpec({
    platform: state.platform,
    mode: state.mode,
    captionLength: state.captionLength,
    reelsGridCrop: state.reelsGridCrop
  });
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext('2d');

  drawBaseMediaToExportCanvas(ctx);
  drawTextBoxesOnCanvas(ctx, state.textBoxes);

  const opacity = state.overlayOpacity / 100;
  if (state.overlayMode === 'ui' || state.overlayMode === 'both') {
    drawPlatformUiOnCanvas(ctx, spec, { opacity });
  }
  if (state.overlayMode === 'mask' || state.overlayMode === 'both') {
    drawDangerMaskOnCanvas(ctx, spec, { opacity, forTemplate: false });
  }

  const name = `hypercompressor-${state.platform}-${state.mode}-preview-1080x1920.png`;
  downloadCanvasPng(canvas, name);
  setStatus(`Exported preview snapshot PNG (${name}).`);
}

function exportRawVideoFrame() {
  if (state.mediaType !== 'video') return;
  const vid = $('sz-video');
  if (!vid || vid.readyState < 2) {
    showError('Wait for the video frame to load before taking a snapshot.');
    return;
  }
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext('2d');
  drawBaseMediaToExportCanvas(ctx);
  const sec = Math.round((vid.currentTime || 0) * 10) / 10;
  downloadCanvasPng(canvas, `video-frame-${sec}s-1080x1920.png`);
  setStatus(`Captured clean frame at ${fmtTime(vid.currentTime)} as 1080×1920 PNG.`);
}

function initInteractions() {
  const screen = $('sz-phone-screen');
  if (!screen) return;

  let dragState = null;

  screen.addEventListener('pointerdown', e => {
    const resizeTarget = e.target.closest('[data-resize-id]');
    const boxTarget = e.target.closest('[data-box-id]');

    if (resizeTarget) {
      e.preventDefault();
      const id = Number(resizeTarget.dataset.resizeId);
      const box = state.textBoxes.find(b => b.id === id);
      if (!box) return;
      state.selectedBoxId = id;
      dragState = {
        kind: 'resize',
        box,
        startX: e.clientX,
        startY: e.clientY,
        origW: box.width,
        origH: box.height
      };
      screen.setPointerCapture(e.pointerId);
      refreshAll();
      return;
    }

    if (boxTarget) {
      e.preventDefault();
      const id = Number(boxTarget.dataset.boxId);
      const box = state.textBoxes.find(b => b.id === id);
      if (!box) return;
      state.selectedBoxId = id;
      dragState = {
        kind: 'move-box',
        box,
        startX: e.clientX,
        startY: e.clientY,
        origX: box.x,
        origY: box.y
      };
      screen.setPointerCapture(e.pointerId);
      refreshAll();
      return;
    }

    if (state.mediaType !== 'sample') {
      const placement = currentPlacement();
      if (Math.abs(placement.drawW - CANVAS_W) > 1 || Math.abs(placement.drawH - CANVAS_H) > 1) {
        e.preventDefault();
        dragState = {
          kind: 'pan-media',
          startX: e.clientX,
          startY: e.clientY,
          origPanX: state.panX,
          origPanY: state.panY
        };
        screen.setPointerCapture(e.pointerId);
      }
    }
  });

  screen.addEventListener('pointermove', e => {
    if (!dragState) return;
    const rect = screen.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const dx = (e.clientX - dragState.startX) * scaleX;
    const dy = (e.clientY - dragState.startY) * scaleY;

    if (dragState.kind === 'move-box') {
      const b = dragState.box;
      b.x = Math.max(0, Math.min(CANVAS_W - b.width, dragState.origX + dx));
      b.y = Math.max(0, Math.min(CANVAS_H - b.height, dragState.origY + dy));
      const spec = getSafeZoneSpec({
        platform: state.platform,
        mode: state.mode,
        captionLength: state.captionLength,
        reelsGridCrop: state.reelsGridCrop
      });
      renderTextBoxesAndCollisions(spec);
    } else if (dragState.kind === 'resize') {
      const b = dragState.box;
      b.width = Math.max(160, Math.min(CANVAS_W - b.x, dragState.origW + dx));
      b.height = Math.max(70, Math.min(CANVAS_H - b.y, dragState.origH + dy));
      const spec = getSafeZoneSpec({
        platform: state.platform,
        mode: state.mode,
        captionLength: state.captionLength,
        reelsGridCrop: state.reelsGridCrop
      });
      renderTextBoxesAndCollisions(spec);
    } else if (dragState.kind === 'pan-media') {
      state.panX = Math.max(-1, Math.min(1, dragState.origPanX + (e.clientX - dragState.startX) / (rect.width * 0.45)));
      state.panY = Math.max(-1, Math.min(1, dragState.origPanY + (e.clientY - dragState.startY) / (rect.height * 0.45)));
      updateMediaLayer();
    }
  });

  const endDrag = () => { dragState = null; };
  screen.addEventListener('pointerup', endDrag);
  screen.addEventListener('pointercancel', endDrag);
}

function setMobileTab(tab) {
  state.mobileTab = tab;
  for (const btn of document.querySelectorAll('[data-sz-tab]')) {
    const on = btn.dataset.szTab === tab;
    btn.classList.toggle('is-active', on);
    btn.setAttribute('aria-pressed', String(on));
  }
  for (const sec of document.querySelectorAll('[data-sz-panel]')) {
    sec.classList.toggle('is-tab-open', sec.dataset.szPanel === tab);
  }
}

function init() {
  if (!$('sz-tool')) return;

  renderSampleCanvas();
  initInteractions();
  setMobileTab(state.mobileTab);
  refreshAll();

  // Drop zone & file input & clipboard paste
  const drop = $('sz-drop');
  const fileInput = $('sz-file');
  fileInput?.addEventListener('change', () => {
    if (fileInput.files?.[0]) handleFile(fileInput.files[0]);
  });

  drop?.addEventListener('dragover', e => {
    e.preventDefault();
    drop.classList.add('dragging');
  });
  drop?.addEventListener('dragleave', () => drop.classList.remove('dragging'));
  drop?.addEventListener('drop', e => {
    e.preventDefault();
    drop.classList.remove('dragging');
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  });

  window.addEventListener('paste', e => {
    const items = [...(e.clipboardData?.items || [])];
    const mediaItem = items.find(i => i.kind === 'file');
    const f = mediaItem?.getAsFile();
    if (f) handleFile(f);
  });

  $('sz-reset-sample')?.addEventListener('click', resetToSample);

  for (const btn of document.querySelectorAll('[data-sz-fit]')) {
    btn.addEventListener('click', () => {
      state.fitMode = btn.dataset.szFit;
      state.panX = 0;
      state.panY = 0;
      refreshAll();
    });
  }
  $('sz-center-pan')?.addEventListener('click', () => {
    state.panX = 0;
    state.panY = 0;
    updateMediaLayer();
  });

  // Video custom playback controls
  const vid = $('sz-video');
  const playBtn = $('sz-play-btn');
  const muteBtn = $('sz-mute-btn');
  const seek = $('sz-seek');

  playBtn?.addEventListener('click', () => {
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      playBtn.textContent = 'Pause';
    } else {
      vid.pause();
      playBtn.textContent = 'Play';
    }
  });
  muteBtn?.addEventListener('click', () => {
    if (!vid) return;
    vid.muted = !vid.muted;
    muteBtn.textContent = vid.muted ? 'Unmute' : 'Mute';
  });
  vid?.addEventListener('timeupdate', () => {
    if (!seek || !vid.duration) return;
    seek.value = String(vid.currentTime);
    $('sz-time-label').textContent = `${fmtTime(vid.currentTime)} / ${fmtTime(vid.duration)}`;
  });
  seek?.addEventListener('input', () => {
    if (!vid) return;
    vid.currentTime = Number(seek.value) || 0;
  });
  $('sz-frame-snap')?.addEventListener('click', exportRawVideoFrame);

  // Platform, Mode, Reels grid, Overlay, Opacity, Caption controls
  for (const btn of document.querySelectorAll('[data-sz-platform]')) {
    btn.addEventListener('click', () => {
      state.platform = btn.dataset.szPlatform;
      refreshAll();
    });
  }
  for (const btn of document.querySelectorAll('[data-sz-mode]')) {
    btn.addEventListener('click', () => {
      state.mode = btn.dataset.szMode;
      refreshAll();
    });
  }
  $('sz-reels-grid')?.addEventListener('change', e => {
    state.reelsGridCrop = e.target.checked;
    refreshAll();
  });
  for (const btn of document.querySelectorAll('[data-sz-overlay]')) {
    btn.addEventListener('click', () => {
      state.overlayMode = btn.dataset.szOverlay;
      refreshAll();
    });
  }
  $('sz-opacity')?.addEventListener('input', e => {
    state.overlayOpacity = Number(e.target.value);
    $('sz-opacity-val').textContent = `${state.overlayOpacity}%`;
    refreshAll();
  });
  for (const btn of document.querySelectorAll('[data-sz-caption]')) {
    btn.addEventListener('click', () => {
      state.captionLength = btn.dataset.szCaption;
      refreshAll();
    });
  }

  // Test text box controls
  $('sz-add-text')?.addEventListener('click', addTestTextBox);
  $('sz-box-text')?.addEventListener('input', e => {
    const sel = state.textBoxes.find(b => b.id === state.selectedBoxId);
    if (!sel) return;
    sel.text = e.target.value;
    refreshAll();
  });
  $('sz-box-size')?.addEventListener('input', e => {
    const sel = state.textBoxes.find(b => b.id === state.selectedBoxId);
    if (!sel) return;
    sel.fontSize = Math.max(20, Math.min(110, Number(e.target.value) || 48));
    refreshAll();
  });
  $('sz-box-bg')?.addEventListener('change', e => {
    const sel = state.textBoxes.find(b => b.id === state.selectedBoxId);
    if (!sel) return;
    sel.bgColor = e.target.value;
    refreshAll();
  });
  $('sz-box-del')?.addEventListener('click', () => {
    state.textBoxes = state.textBoxes.filter(b => b.id !== state.selectedBoxId);
    state.selectedBoxId = state.textBoxes[state.textBoxes.length - 1]?.id || null;
    refreshAll();
  });

  // One-click exports
  $('sz-dl-template')?.addEventListener('click', exportTransparentTemplate);
  $('sz-dl-preview')?.addEventListener('click', exportPreviewSnapshot);

  // Mobile tabs
  for (const btn of document.querySelectorAll('[data-sz-tab]')) {
    btn.addEventListener('click', () => setMobileTab(btn.dataset.szTab));
  }

  window.addEventListener('resize', () => refreshAll());
}

init();
