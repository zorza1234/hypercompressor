/** Validate uploaded image dimensions and size before running local AI segmentation. */
export function validateBgInput(file, width, height) {
  if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Choose a JPG, PNG or WebP image.');
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('Choose an image smaller than 20 MB.');
  }
  if (width * height > 24000000 || Math.max(width, height) > 8000) {
    throw new Error('Choose an image up to 24 megapixels and 8,000 pixels per side.');
  }
}

/**
 * Extract an alpha byte array (0..255 per pixel) from either a 1-channel matte
 * or a 3/4-channel segmentation output returned by Transformers.js.
 */
export function extractAlphaBytes(data, width, height, channels) {
  const total = width * height;
  if (!data || data.length < total * channels) {
    throw new Error('Segmentation mask size mismatch.');
  }
  const alpha = new Uint8ClampedArray(total);
  if (channels === 1) {
    for (let i = 0; i < total; i++) alpha[i] = data[i];
    return alpha;
  }
  if (channels === 4) {
    // Check if alpha channel varies; if opaque (all 255), fall back to luminance.
    let minA = 255, maxA = 0;
    for (let i = 0; i < total; i++) {
      const a = data[i * 4 + 3];
      if (a < minA) minA = a;
      if (a > maxA) maxA = a;
      alpha[i] = a;
    }
    if (minA === 255 && maxA === 255) {
      for (let i = 0; i < total; i++) alpha[i] = data[i * 4];
    }
    return alpha;
  }
  if (channels === 3) {
    for (let i = 0; i < total; i++) alpha[i] = data[i * 3];
    return alpha;
  }
  throw new Error('Unsupported mask channel count: ' + channels);
}

/** Apply an alpha array (sized maskWidth x maskHeight) onto full-resolution source RGBA pixels with bilinear smoothing. */
export function applyMaskToRgba(sourceRgba, width, height, alphaBytes, maskWidth, maskHeight) {
  const out = new Uint8ClampedArray(sourceRgba);
  const sx = maskWidth / width;
  const sy = maskHeight / height;
  for (let y = 0; y < height; y++) {
    const gy = Math.max(0, Math.min(maskHeight - 1, (y + 0.5) * sy - 0.5));
    const y0 = Math.floor(gy);
    const y1 = Math.min(maskHeight - 1, y0 + 1);
    const fy = gy - y0;
    const rowOff = y * width;
    const r0 = y0 * maskWidth;
    const r1 = y1 * maskWidth;
    for (let x = 0; x < width; x++) {
      const gx = Math.max(0, Math.min(maskWidth - 1, (x + 0.5) * sx - 0.5));
      const x0 = Math.floor(gx);
      const x1 = Math.min(maskWidth - 1, x0 + 1);
      const fx = gx - x0;
      const top = alphaBytes[r0 + x0] * (1 - fx) + alphaBytes[r0 + x1] * fx;
      const bot = alphaBytes[r1 + x0] * (1 - fx) + alphaBytes[r1 + x1] * fx;
      const a = top * (1 - fy) + bot * fy;
      const idx = (rowOff + x) * 4;
      out[idx + 3] = Math.round((out[idx + 3] * a) / 255);
    }
  }
  return out;
}

/** Resolve background CSS hex or null for transparent export. */
export function resolveBgColor(choice, customHex) {
  if (choice === 'transparent') return null;
  if (choice === 'white') return '#ffffff';
  if (choice === 'light-gray') return '#f1f4f6';
  if (choice === 'passport-blue') return '#dcebff';
  if (/^#[0-9a-f]{6}$/i.test(choice || '')) return choice;
  return /^#[0-9a-f]{6}$/i.test(customHex || '') ? customHex : '#ffffff';
}
