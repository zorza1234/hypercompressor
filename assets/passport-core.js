export const PASSPORT_PRESETS = [
  { id: 'india', name: 'India (3.5 × 4.5 cm)', label: '3.5 × 4.5 cm · 413 × 531 px', width: 413, height: 531, kb: 240, minKb: 20, eyeTopRatio: 0.43, headRatio: 0.65, bgDefault: 'white' },
  { id: 'us-ds160', name: 'United States / DS-160 (2 × 2 in)', label: '2 × 2 in · 600 × 600 px', width: 600, height: 600, kb: 240, minKb: 0, eyeTopRatio: 0.42, headRatio: 0.60, bgDefault: 'white' },
  { id: 'schengen-eu', name: 'Schengen / EU / Australia (35 × 45 mm)', label: '35 × 45 mm · 413 × 531 px', width: 413, height: 531, kb: 240, minKb: 0, eyeTopRatio: 0.43, headRatio: 0.65, bgDefault: 'white' },
  { id: 'uk-online', name: 'United Kingdom (35 × 45 mm · Online HD)', label: '35 × 45 mm · 600 × 750 px', width: 600, height: 750, kb: 500, minKb: 50, eyeTopRatio: 0.43, headRatio: 0.65, bgDefault: 'light-gray' },
  { id: 'canada', name: 'Canada Passport (50 × 70 mm)', label: '50 × 70 mm · 591 × 827 px', width: 591, height: 827, kb: 240, minKb: 60, eyeTopRatio: 0.43, headRatio: 0.64, bgDefault: 'white' },
  { id: 'philippines', name: 'Philippines (3.5 × 4.5 cm)', label: '3.5 × 4.5 cm · 413 × 531 px', width: 413, height: 531, kb: 200, minKb: 0, eyeTopRatio: 0.43, headRatio: 0.65, bgDefault: 'white' },
  { id: '3x4-cm', name: 'Brazil / Mexico / ID (3 × 4 cm)', label: '3 × 4 cm · 354 × 472 px', width: 354, height: 472, kb: 150, minKb: 0, eyeTopRatio: 0.43, headRatio: 0.65, bgDefault: 'white' }
];

/**
 * Compute eye-level rotation (in degrees) needed to make a tilted head level.
 * Uses MediaPipe normalized keypoints [0]=rightEye, [1]=leftEye.
 */
export function computeHeadTiltDeg(keypoints, srcW, srcH) {
  if (!Array.isArray(keypoints) || keypoints.length < 2 || srcW <= 0 || srcH <= 0) return 0;
  const p0 = { x: keypoints[0].x * srcW, y: keypoints[0].y * srcH };
  const p1 = { x: keypoints[1].x * srcW, y: keypoints[1].y * srcH };
  const left = p0.x <= p1.x ? p0 : p1;
  const right = p0.x <= p1.x ? p1 : p0;
  const dx = right.x - left.x;
  const dy = right.y - left.y;
  if (dx < 4) return 0;
  const deg = -(Math.atan2(dy, dx) * 180) / Math.PI;
  const clamped = Math.max(-25, Math.min(25, Math.round(deg * 10) / 10));
  return clamped === 0 ? 0 : clamped;
}

/**
 * Compute passport crop/alignment transform from a face detection (or fallback center fit).
 */
export function computePassportTransform(srcW, srcH, outW, outH, detection, preset = {}) {
  const eyeTopRatio = preset.eyeTopRatio || 0.43;
  const headRatio = preset.headRatio || 0.64;

  if (!detection || !detection.boundingBox) {
    const coverScale = Math.max(outW / srcW, outH / srcH);
    return {
      cx: srcW / 2,
      cy: srcH / 2,
      scale: coverScale,
      angleDeg: 0,
      targetX: outW / 2,
      targetY: outH / 2,
      detected: false
    };
  }

  const box = detection.boundingBox;
  const kps = detection.keypoints || [];
  let cx = box.originX + box.width / 2;
  let cy = box.originY + box.height * 0.42;

  if (kps.length >= 2) {
    cx = ((kps[0].x + kps[1].x) * 0.5) * srcW;
    cy = ((kps[0].y + kps[1].y) * 0.5) * srcH;
  }

  // BlazeFace box height spans roughly eyebrows-to-chin (~0.70 of full crown-to-chin height).
  const estFullHeadHeight = Math.max(20, box.height * 1.42);
  const desiredHeadHeight = outH * headRatio;
  const scale = Math.max(0.12, Math.min(6, desiredHeadHeight / estFullHeadHeight));
  const angleDeg = computeHeadTiltDeg(kps, srcW, srcH);

  return {
    cx,
    cy,
    scale,
    angleDeg,
    targetX: outW * 0.5,
    targetY: outH * eyeTopRatio,
    detected: true
  };
}

/**
 * Compute exact 300-DPI tile placement on a 4×6 inch (1800×1200 px) printable sheet.
 */
export function computePrintSheetLayout(photoW, photoH, sheetW = 1800, sheetH = 1200) {
  const fitCount = (m, g) => {
    const aw = sheetW - m * 2, ah = sheetH - m * 2;
    const c = Math.floor((aw + g) / (photoW + g));
    const r = Math.floor((ah + g) / (photoH + g));
    return { cols: Math.max(1, c), rows: Math.max(1, r), count: Math.max(0, c) * Math.max(0, r) };
  };
  const padded = fitCount(24, 18);
  const tight = fitCount(0, 0);
  const useTight = tight.count > padded.count;
  const margin = useTight ? 0 : 24;
  const gap = useTight ? 0 : 18;
  const availW = sheetW - margin * 2;
  const availH = sheetH - margin * 2;
  const cols = useTight ? tight.cols : padded.cols;
  const rows = useTight ? tight.rows : padded.rows;

  // If photo dimensions are very large (e.g. 600x750), scale proportionally only if >1 tile can't fit;
  // otherwise keep exact 300-DPI physical dimensions.
  const tileW = cols * photoW + (cols - 1) * gap <= availW ? photoW : Math.floor((availW - (cols - 1) * gap) / cols);
  const tileH = rows * photoH + (rows - 1) * gap <= availH ? photoH : Math.floor((availH - (rows - 1) * gap) / rows);

  const gridW = cols * tileW + (cols - 1) * gap;
  const gridH = rows * tileH + (rows - 1) * gap;
  const startX = Math.floor((sheetW - gridW) / 2);
  const startY = Math.floor((sheetH - gridH) / 2);

  const tiles = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      tiles.push({
        x: startX + c * (tileW + gap),
        y: startY + r * (tileH + gap),
        width: tileW,
        height: tileH
      });
    }
  }
  return { sheetW, sheetH, cols, rows, tileW, tileH, tiles };
}
