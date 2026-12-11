/**
 * Pure client-side helpers for the 100% Ad-Free Video Downloader Hub.
 */

export function isValidHttpUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) return null;
  try {
    const parsed = new URL(s);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

export function detectVideoPlatform(rawUrl) {
  const valid = isValidHttpUrl(rawUrl);
  if (!valid) return { id: 'unknown', label: 'Video Link' };
  const host = new URL(valid).hostname.toLowerCase();

  if (host.includes('youtube.com') || host === 'youtu.be' || host.endsWith('.youtu.be')) {
    return { id: 'youtube', label: 'YouTube' };
  }
  if (host.includes('instagram.com') || host === 'instagr.am') {
    return { id: 'instagram', label: 'Instagram' };
  }
  if (host === 'x.com' || host.endsWith('.x.com') || host.includes('twitter.com') || host === 't.co') {
    return { id: 'x', label: 'X (Twitter)' };
  }
  if (host.includes('tiktok.com')) {
    return { id: 'tiktok', label: 'TikTok' };
  }
  if (host.includes('reddit.com') || host === 'redd.it' || host === 'v.redd.it') {
    return { id: 'reddit', label: 'Reddit' };
  }
  if (host.includes('facebook.com') || host === 'fb.watch' || host.endsWith('.fb.watch')) {
    return { id: 'facebook', label: 'Facebook' };
  }
  if (host.includes('pinterest.') || host === 'pin.it' || host.endsWith('.pin.it')) {
    return { id: 'pinterest', label: 'Pinterest' };
  }
  return { id: 'other', label: 'Public Video' };
}

export function formatFileSize(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return '';
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(n / 1024))} KB`;
}

export function pickPrimaryDownloadUrl(formats = []) {
  if (!Array.isArray(formats) || !formats.length) return '';
  const first = formats[0];
  return first.stream_url || first.url || first.direct_url || '';
}

export function isConfiguredApiUrl(apiUrl) {
  const s = String(apiUrl || '').trim();
  return Boolean(s && s.startsWith('http') && !s.includes('YOUR-RENDER-APP'));
}

export function formatSpeed(bytesPerSec) {
  const n = Number(bytesPerSec);
  if (!Number.isFinite(n) || n <= 0) return '';
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(1)} MB/s`;
  return `${Math.max(1, Math.round(n / 1024))} KB/s`;
}

export function formatEta(seconds) {
  const n = Number(seconds);
  if (!Number.isFinite(n) || n < 0) return '';
  if (n < 1) return '< 1s left';
  const total = Math.ceil(n);
  if (total < 60) return `~${total}s left`;
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `~${m}m ${s}s left`;
}

export function sanitizeDownloadFilename(title, ext = 'mp4') {
  const clean = String(title || 'video')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^[-._]+|[-._]+$/g, '')
    .slice(0, 64);
  return `${clean || 'video'}.${ext}`;
}
