// Single easy-to-edit backend API URL (paste your live Render URL below once deployed)
export const VIDEO_API_URL = 'https://hypercompressor.onrender.com';

import qrcode from './vendor/qrcode.mjs';
import {
  isValidHttpUrl,
  detectVideoPlatform,
  formatFileSize,
  pickPrimaryDownloadUrl,
  isConfiguredApiUrl,
  formatSpeed,
  formatEta,
  sanitizeDownloadFilename
} from './video-core.js';

const $ = id => document.getElementById(id);

function resolveApiBase() {
  try {
    const param = new URLSearchParams(location.search).get('api');
    if (param && param.startsWith('http')) {
      localStorage.setItem('hc-video-api', param.replace(/\/+$/, ''));
    }
    const stored = localStorage.getItem('hc-video-api');
    if (stored && isConfiguredApiUrl(stored)) return stored.replace(/\/+$/, '');
  } catch {}
  return VIDEO_API_URL.replace(/\/+$/, '');
}

function showError(msg) {
  const box = $('vd-error');
  if (!box) return;
  box.textContent = msg || '';
  box.hidden = !msg;
}

function setLoading(isLoading, statusMsg = '') {
  const btn = $('vd-submit');
  const loader = $('vd-loader');
  const status = $('vd-status');
  if (btn) btn.disabled = isLoading;
  if (loader) loader.hidden = !isLoading;
  if (status) status.textContent = statusMsg;
}

function renderQrCode(targetUrl) {
  const panel = $('vd-qr-panel');
  const wrap = $('vd-qr-wrap');
  const qrNote = $('vd-qr-url');
  if (!wrap) return;
  wrap.innerHTML = '';
  if (!targetUrl) {
    if (panel) panel.hidden = true;
    return;
  }
  if (panel) panel.hidden = false;

  for (const ecc of ['M', 'L']) {
    try {
      const qr = qrcode(0, ecc);
      qr.addData(targetUrl);
      qr.make();
      wrap.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
      if (qrNote) qrNote.textContent = 'Scan with phone camera to open & save directly';
      return;
    } catch {
      // retry with lower ECC or fallback
    }
  }
  if (qrNote) qrNote.textContent = 'Use the Download MP4 button above (link too long for QR).';
}

let activeDownloadController = null;
let prepTickTimer = null;

function stopDownloadProgress(hide = true) {
  if (activeDownloadController) {
    activeDownloadController.abort();
    activeDownloadController = null;
  }
  clearInterval(prepTickTimer);
  prepTickTimer = null;
  const box = $('vd-dl-progress');
  if (box && hide) {
    box.hidden = true;
    box.classList.remove('is-done');
  }
}

async function startInPageDownload(url, labelText, filename) {
  if (!url) return;
  stopDownloadProgress(false);

  const box = $('vd-dl-progress');
  const label = $('vd-dl-label');
  const barWrap = $('vd-dl-bar-wrap');
  const fill = $('vd-dl-fill');
  const bytesEl = $('vd-dl-bytes');
  const etaEl = $('vd-dl-eta');
  const cancelBtn = $('vd-dl-cancel');

  if (!box || !fill) {
    window.open(url, '_blank', 'noopener');
    return;
  }

  activeDownloadController = new AbortController();
  const startedAt = performance.now();

  box.hidden = false;
  box.classList.remove('is-done');
  fill.classList.add('is-indeterminate');
  fill.style.width = '38%';
  barWrap?.setAttribute('aria-valuenow', '0');
  if (cancelBtn) cancelBtn.hidden = false;
  if (label) label.textContent = `Preparing ${labelText || 'MP4'}…`;
  if (bytesEl) bytesEl.textContent = 'Connecting & preparing stream on server…';
  if (etaEl) etaEl.textContent = '0s elapsed';

  prepTickTimer = setInterval(() => {
    const sec = Math.floor((performance.now() - startedAt) / 1000);
    if (etaEl) etaEl.textContent = `${sec}s elapsed`;
    if (sec >= 4 && bytesEl) {
      bytesEl.textContent = 'Preparing HD audio & video stream… stay on this page';
    }
  }, 1000);

  try {
    const res = await fetch(url, { signal: activeDownloadController.signal });
    if (!res.ok) throw new Error(`Download failed (status ${res.status})`);

    clearInterval(prepTickTimer);
    prepTickTimer = null;

    if (!res.body) {
      const blob = await res.blob();
      saveBlob(blob, filename);
      markDone(blob.size);
      return;
    }

    const totalBytes = Number(res.headers.get('Content-Length')) || 0;
    const reader = res.body.getReader();
    const chunks = [];
    let received = 0;
    const streamStart = performance.now();

    if (totalBytes > 0) {
      fill.classList.remove('is-indeterminate');
    }
    if (label) label.textContent = `Downloading ${labelText || 'MP4'}…`;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.byteLength;

      const elapsedSec = Math.max(0.15, (performance.now() - streamStart) / 1000);
      const speed = received / elapsedSec;
      const speedStr = formatSpeed(speed);

      if (totalBytes > 0) {
        const pct = Math.min(100, Math.round((received / totalBytes) * 100));
        fill.style.width = `${pct}%`;
        barWrap?.setAttribute('aria-valuenow', String(pct));
        const remSec = speed > 0 ? (totalBytes - received) / speed : 0;
        if (bytesEl) bytesEl.textContent = `${pct}% · ${formatFileSize(received)} / ${formatFileSize(totalBytes)}${speedStr ? ` · ${speedStr}` : ''}`;
        if (etaEl) etaEl.textContent = formatEta(remSec);
      } else {
        if (bytesEl) bytesEl.textContent = `Downloaded ${formatFileSize(received)}${speedStr ? ` · ${speedStr}` : ''}`;
        if (etaEl) etaEl.textContent = `${Math.round(elapsedSec)}s`;
      }
    }

    const blob = new Blob(chunks, { type: 'video/mp4' });
    saveBlob(blob, filename);
    markDone(blob.size);
  } catch (err) {
    clearInterval(prepTickTimer);
    prepTickTimer = null;
    if (err?.name === 'AbortError') {
      if (label) label.textContent = 'Download cancelled.';
      if (bytesEl) bytesEl.textContent = 'Pick another quality or try again anytime.';
      if (etaEl) etaEl.textContent = '';
      fill.classList.remove('is-indeterminate');
      fill.style.width = '0%';
      if (cancelBtn) cancelBtn.hidden = true;
      return;
    }
    // Fallback to browser download if fetch blocked by third-party CDN CORS
    if (label) label.textContent = 'Starting direct browser download…';
    if (bytesEl) bytesEl.textContent = 'Opening direct stream fallback.';
    if (etaEl) etaEl.textContent = '';
    fill.classList.remove('is-indeterminate');
    if (cancelBtn) cancelBtn.hidden = true;
    window.open(url, '_blank', 'noopener');
  } finally {
    activeDownloadController = null;
  }

  function saveBlob(blob, outName) {
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = outName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
  }

  function markDone(finalBytes) {
    box.classList.add('is-done');
    fill.classList.remove('is-indeterminate');
    fill.style.width = '100%';
    barWrap?.setAttribute('aria-valuenow', '100');
    if (label) label.textContent = 'Download complete!';
    if (bytesEl) bytesEl.textContent = `Saved ${formatFileSize(finalBytes)} (${filename})`;
    if (etaEl) etaEl.textContent = '✓ Done';
    if (cancelBtn) cancelBtn.hidden = true;
  }
}

function renderResult(data) {
  const result = $('vd-result');
  if (!result) return;
  stopDownloadProgress(true);

  const formats = Array.isArray(data.formats) ? data.formats : [];
  const activeTitle = data.title || 'Downloaded Video';
  const outFilename = sanitizeDownloadFilename(activeTitle, 'mp4');
  const primaryUrl = pickPrimaryDownloadUrl(formats);

  const thumb = $('vd-thumb');
  if (thumb) {
    if (data.thumbnail) {
      thumb.src = data.thumbnail;
      thumb.hidden = false;
      thumb.onerror = () => { thumb.hidden = true; };
    } else {
      thumb.hidden = true;
    }
  }

  $('vd-title').textContent = activeTitle;
  const metaParts = [data.platform || 'Video'];
  if (data.duration_text) metaParts.push(data.duration_text);
  $('vd-meta').textContent = metaParts.join(' · ');

  const primaryWrap = $('vd-primary-wrap');
  const primaryDl = $('vd-primary-dl');
  if (primaryWrap && primaryDl) {
    if (primaryUrl) {
      const topFmt = formats[0];
      const topSize = formatFileSize(topFmt?.filesize);
      const topLabel = `${topFmt?.quality ? topFmt.quality + ' ' : ''}MP4`;
      primaryDl.href = primaryUrl;
      primaryDl.download = outFilename;
      primaryDl.textContent = `Download ${topLabel} ↓${topSize ? ` (${topSize})` : ''}`;
      primaryDl.onclick = e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        startInPageDownload(primaryUrl, topLabel, outFilename);
      };
      primaryWrap.hidden = false;
    } else {
      primaryWrap.hidden = true;
    }
  }

  const list = $('vd-formats');
  list.innerHTML = '';
  if (!formats.length) {
    const p = document.createElement('p');
    p.className = 'hint';
    p.textContent = 'No downloadable MP4 stream found for this post.';
    list.appendChild(p);
  } else {
    formats.forEach(fmt => {
      const href = fmt.stream_url || fmt.url || fmt.direct_url || '';
      const row = document.createElement('div');
      row.className = 'vd-format-row';

      const dl = document.createElement('a');
      dl.className = 'secondary-button vd-dl-btn';
      dl.href = href;
      dl.download = outFilename;
      const fmtLabel = fmt.label || fmt.quality || 'MP4';
      const sizeStr = formatFileSize(fmt.filesize);
      dl.textContent = `${fmtLabel}${sizeStr ? ` · ${sizeStr}` : ''}`;
      dl.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        startInPageDownload(href, fmtLabel, outFilename);
      });

      const qrPick = document.createElement('button');
      qrPick.type = 'button';
      qrPick.className = 'secondary-button vd-qr-pick';
      qrPick.textContent = 'Phone QR';
      qrPick.title = 'Generate mobile QR code for this quality';
      qrPick.addEventListener('click', () => {
        renderQrCode(href);
        $('vd-qr-panel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });

      row.append(dl, qrPick);
      list.appendChild(row);
    });
  }

  renderQrCode(primaryUrl);

  result.hidden = false;
  result.focus?.();
}

async function handleExtract(e) {
  e?.preventDefault();
  showError('');

  const input = $('vd-url');
  const cleanUrl = isValidHttpUrl(input?.value);
  if (!cleanUrl) {
    showError('Please paste a valid video URL starting with https:// (YouTube, Instagram, X, TikTok, Reddit, Facebook, or Pinterest).');
    input?.focus();
    return;
  }

  const detected = detectVideoPlatform(cleanUrl);
  const apiBase = resolveApiBase();
  if (!isConfiguredApiUrl(apiBase)) {
    showError('Video API server is not connected yet. Deploy /video-api on Render and paste your .onrender.com URL into VIDEO_API_URL in assets/video-downloader.js.');
    return;
  }

  $('vd-result').hidden = true;
  setLoading(true, `Fetching ${detected.label} formats...`);

  const wakeTimer = setTimeout(() => {
    setLoading(true, 'Connecting to media server & loading formats...');
  }, 4000);

  try {
    const res = await fetch(`${apiBase}/extract`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: cleanUrl })
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(payload.detail || `Server returned status ${res.status}`);
    }
    renderResult(payload);
    setLoading(false, 'Ready to download 100% ad-free.');
  } catch (err) {
    setLoading(false, '');
    showError(err.message || 'Failed to reach the video server. Please retry in a few seconds.');
  } finally {
    clearTimeout(wakeTimer);
  }
}

function init() {
  const form = $('vd-form');
  if (!form) return;

  const input = $('vd-url');
  const badge = $('vd-detected');

  input?.addEventListener('input', () => {
    const p = detectVideoPlatform(input.value);
    if (badge) badge.textContent = p.id === 'unknown' ? 'Auto-detects platform' : `Detected: ${p.label}`;
  });

  input?.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleExtract();
    }
  });

  form.addEventListener('submit', handleExtract);

  $('vd-paste-btn')?.addEventListener('click', async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip && input) {
        input.value = clip.trim();
        input.dispatchEvent(new Event('input'));
      }
    } catch {
      input?.focus();
    }
  });

  $('vd-dl-cancel')?.addEventListener('click', () => {
    activeDownloadController?.abort();
  });

  $('vd-clear-btn')?.addEventListener('click', () => {
    stopDownloadProgress(true);
    if (input) input.value = '';
    if (badge) badge.textContent = 'Auto-detects platform';
    showError('');
    setLoading(false, '');
    $('vd-result').hidden = true;
  });

  const apiBase = resolveApiBase();
  const apiNotice = $('vd-api-notice');
  const configured = isConfiguredApiUrl(apiBase);
  if (apiNotice) {
    apiNotice.hidden = configured;
  }
  // One-shot warm-up on real visitor page open so the backend is ready by the time they paste a link
  if (configured) {
    fetch(`${apiBase}/health`, { mode: 'cors' }).catch(() => {});
  }
}

init();
