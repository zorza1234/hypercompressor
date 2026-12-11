// Single easy-to-edit backend API URL (paste your live Render URL below once deployed)
export const VIDEO_API_URL = 'https://hypercompressor.onrender.com';

import qrcode from './vendor/qrcode.mjs';
import {
  isValidHttpUrl,
  detectVideoPlatform,
  formatFileSize,
  pickPrimaryDownloadUrl,
  isConfiguredApiUrl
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

function renderResult(data) {
  const result = $('vd-result');
  if (!result) return;

  const formats = Array.isArray(data.formats) ? data.formats : [];
  const activeTitle = data.title || 'Downloaded Video';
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
      primaryDl.href = primaryUrl;
      const topFmt = formats[0];
      const topSize = formatFileSize(topFmt?.filesize);
      primaryDl.textContent = `Download ${topFmt?.quality ? topFmt.quality + ' ' : ''}MP4 ↓${topSize ? ` (${topSize})` : ''}`;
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
      dl.target = '_blank';
      dl.rel = 'noopener';
      dl.setAttribute('download', '');
      const sizeStr = formatFileSize(fmt.filesize);
      dl.textContent = `${fmt.label || fmt.quality || 'MP4'}${sizeStr ? ` · ${sizeStr}` : ''}`;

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
    setLoading(true, 'Waking up the free server (takes ~30s on first use)...');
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

  $('vd-clear-btn')?.addEventListener('click', () => {
    if (input) input.value = '';
    if (badge) badge.textContent = 'Auto-detects platform';
    showError('');
    setLoading(false, '');
    $('vd-result').hidden = true;
  });

  const apiBase = resolveApiBase();
  const apiNotice = $('vd-api-notice');
  if (apiNotice) {
    apiNotice.hidden = isConfiguredApiUrl(apiBase);
  }
}

init();
