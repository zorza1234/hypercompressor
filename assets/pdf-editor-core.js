/** Convert #rrggbb hex string to 0..1 RGB tuple for pdf-lib. */
export function hexToRgb01(hex) {
  const clean = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!clean) return { r: 0, g: 0, b: 0 };
  const n = parseInt(clean[1], 16);
  return {
    r: ((n >> 16) & 255) / 255,
    g: ((n >> 8) & 255) / 255,
    b: (n & 255) / 255
  };
}

/** Validate and normalize a clickable PDF link URI (http, https, mailto). */
export function normalizeLinkUrl(raw) {
  const s = String(raw || '').trim();
  if (!s) throw new Error('Enter a link URL (for example https://example.com).');
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(s)) return s;
  const candidate = /^https?:\/\//i.test(s) ? s : `https://${s}`;
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error('Enter a valid URL starting with https://, http:// or mailto:.');
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Only http://, https:// and mailto: links are allowed.');
  }
  return parsed.toString();
}

/**
 * Convert normalized [0..1] page box { x, y, w, h } (top-left origin)
 * into PDF bottom-left coordinates { x, y, width, height, rect: [x1,y1,x2,y2] }.
 */
export function normBoxToPdf(box, pageW, pageH) {
  const x = box.x * pageW;
  const width = box.w * pageW;
  const height = box.h * pageH;
  const y = pageH - (box.y * pageH) - height;
  return {
    x,
    y,
    width,
    height,
    rect: [x, y, x + width, y + height]
  };
}

/**
 * Compute image placement inside a target box { x, y, width, height }
 * according to fitMode: 'fit' | 'crop' | 'stretch'.
 */
export function fitImageInBox(imgW, imgH, boxX, boxY, boxW, boxH, fitMode = 'fit') {
  if (imgW <= 0 || imgH <= 0 || boxW <= 0 || boxH <= 0) {
    throw new Error('Image and target box must have positive dimensions.');
  }
  if (fitMode === 'stretch') {
    return { dx: boxX, dy: boxY, dw: boxW, dh: boxH, sx: 0, sy: 0, sw: imgW, sh: imgH };
  }
  if (fitMode === 'crop') {
    const imgRatio = imgW / imgH;
    const boxRatio = boxW / boxH;
    let sx = 0, sy = 0, sw = imgW, sh = imgH;
    if (imgRatio > boxRatio) {
      sw = imgH * boxRatio;
      sx = (imgW - sw) / 2;
    } else {
      sh = imgW / boxRatio;
      sy = (imgH - sh) / 2;
    }
    return { dx: boxX, dy: boxY, dw: boxW, dh: boxH, sx, sy, sw, sh };
  }
  // 'fit' preserves full image centered inside the box
  const scale = Math.min(boxW / imgW, boxH / imgH);
  const dw = imgW * scale;
  const dh = imgH * scale;
  return {
    dx: boxX + (boxW - dw) / 2,
    dy: boxY + (boxH - dh) / 2,
    dw,
    dh,
    sx: 0,
    sy: 0,
    sw: imgW,
    sh: imgH
  };
}

/**
 * Convert PDF.js text items into normalized [0..1] clickable boxes for "Edit Text".
 * Merges horizontally adjacent runs on the same baseline into natural editable spans.
 */
export function extractClickableTextBoxes(items, pageW, pageH) {
  if (!Array.isArray(items) || pageW <= 0 || pageH <= 0) return [];
  const raw = [];
  for (const it of items) {
    const str = (it.str || '').replace(/\s+$/g, '');
    if (!str.trim() || !Array.isArray(it.transform)) continue;
    const tx = it.transform[4];
    const ty = it.transform[5];
    const fontSize = Math.max(6, Math.hypot(it.transform[0], it.transform[1]) || it.height || 12);
    const w = Math.max(4, it.width || str.length * fontSize * 0.5);
    const h = Math.max(fontSize * 1.15, it.height || fontSize * 1.15);
    // PDF origin is bottom-left; convert to top-left normalized [0..1]
    const topY = pageH - ty - fontSize * 0.92;
    raw.push({
      str,
      fontSize,
      xPt: tx,
      yPt: ty,
      x: Math.max(0, tx / pageW),
      y: Math.max(0, topY / pageH),
      w: Math.min(1, w / pageW),
      h: Math.min(1, h / pageH)
    });
  }

  // Merge spans sitting on the same baseline within 1.2 * fontSize horizontally
  raw.sort((a, b) => Math.abs(a.yPt - b.yPt) < 3 ? a.xPt - b.xPt : b.yPt - a.yPt);
  const merged = [];
  for (const box of raw) {
    const prev = merged[merged.length - 1];
    if (
      prev &&
      Math.abs(prev.yPt - box.yPt) <= Math.max(3, prev.fontSize * 0.35) &&
      box.x - (prev.x + prev.w) <= (prev.fontSize * 1.3) / pageW &&
      box.x >= prev.x
    ) {
      const gap = box.x - (prev.x + prev.w) > (prev.fontSize * 0.25) / pageW ? ' ' : '';
      const newRight = Math.max(prev.x + prev.w, box.x + box.w);
      prev.str += gap + box.str;
      prev.w = newRight - prev.x;
      prev.h = Math.max(prev.h, box.h);
      prev.y = Math.min(prev.y, box.y);
      prev.fontSize = Math.round((prev.fontSize + box.fontSize) * 5) / 10;
    } else {
      merged.push({ ...box });
    }
  }
  return merged;
}
