/**
 * Pure 1080x1920 safe-zone calculations, media Fit/Fill placement,
 * text bounding-box collision detection, and offscreen PNG canvas renderers.
 * 100% client-side, zero external dependencies.
 */

export const CANVAS_W = 1080;
export const CANVAS_H = 1920;

export const REELS_GRID_CROP_PX = 240; // 1920 - 480 = 1440 (3:4 profile grid 1080x1440)

export const CAPTION_EXTRA_PX = {
  short: 0,
  long: 140
};

export const PLATFORMS = {
  reels: {
    id: 'reels',
    label: 'Instagram Reels',
    shortLabel: 'Reels',
    handle: '@hypercreator',
    captionShort: 'Quick tutorial for clean 9:16 exports ✨ #reels',
    captionLong: 'Full breakdown on keeping captions, hooks & B-roll out of the UI margins so nothing gets covered on mobile screens... more',
    audio: 'Original audio · hypercreator studio',
    strictLabel: 'Strict / Ad Mode',
    organic: { top: 210, bottom: 440, left: 35, right: 120 },
    strict: { top: 269, bottom: 672, left: 65, right: 65 }
  },
  shorts: {
    id: 'shorts',
    label: 'YouTube Shorts',
    shortLabel: 'Shorts',
    handle: '@HyperCreator',
    captionShort: 'How to frame Shorts without UI overlap #shorts',
    captionLong: 'Stop losing views from covered subtitles: keep your hook & captions inside the clean YouTube Shorts safe zone even when titles expand... more',
    audio: 'Original Sound · Studio Mix',
    strictLabel: 'Strict / Ad Mode',
    organic: { top: 288, bottom: 380, left: 60, right: 120 },
    strict: { top: 288, bottom: 672, left: 48, right: 192 }
  },
  tiktok: {
    id: 'tiktok',
    label: 'TikTok',
    shortLabel: 'TikTok',
    handle: '@hypercreator',
    captionShort: 'Clean 9:16 framing check for TikTok FYP #fyp',
    captionLong: 'Keep your hook clear of the right action buttons, top Following/For You bar, and expanded multi-line TikTok description area... more',
    audio: 'Original sound - hypercreator',
    strictLabel: 'Strict / Spark Ad Mode',
    organic: { top: 150, bottom: 320, left: 60, right: 120 },
    strict: { top: 240, bottom: 660, left: 120, right: 180 }
  },
  universal: {
    id: 'universal',
    label: 'Universal (All 3)',
    shortLabel: 'Universal',
    handle: '@creator · Cross-Post',
    captionShort: 'Universal safe frame across Reels, Shorts & TikTok',
    captionLong: 'Combined strictest intersection across Instagram Reels, YouTube Shorts & TikTok including expanded multi-line caption clearance... more',
    audio: 'Universal Cross-Platform Safe Margin',
    strictLabel: 'Strict / Ad Mode',
    organic: null,
    strict: null
  }
};

/**
 * Compute base platform margins on the 1080x1920 reference canvas.
 */
export function getBaseMargins(platform = 'reels', mode = 'organic') {
  const tier = mode === 'strict' ? 'strict' : 'organic';
  if (platform === 'universal') {
    const list = [PLATFORMS.reels[tier], PLATFORMS.shorts[tier], PLATFORMS.tiktok[tier]];
    return {
      top: Math.max(...list.map(m => m.top)),
      bottom: Math.max(...list.map(m => m.bottom)),
      left: Math.max(...list.map(m => m.left)),
      right: Math.max(...list.map(m => m.right))
    };
  }
  const spec = PLATFORMS[platform] || PLATFORMS.reels;
  return { ...spec[tier] };
}

/**
 * Compute active margins, expanded caption adjustments, Reels 3:4 crop,
 * and normalized 1080x1920 safe rectangle.
 */
export function getSafeZoneSpec({
  platform = 'reels',
  mode = 'organic',
  captionLength = 'short',
  reelsGridCrop = false
} = {}) {
  const base = getBaseMargins(platform, mode);
  const captionExtra = CAPTION_EXTRA_PX[captionLength] || 0;
  const gridCrop = platform === 'reels' && Boolean(reelsGridCrop) ? REELS_GRID_CROP_PX : 0;

  const effectiveBottom = Math.min(CANVAS_H - 200, base.bottom + captionExtra);
  const effectiveTop = Math.max(base.top, gridCrop);

  const safeRect = {
    left: base.left,
    top: base.top,
    right: CANVAS_W - base.right,
    bottom: CANVAS_H - base.bottom,
    width: CANVAS_W - base.left - base.right,
    height: CANVAS_H - base.top - base.bottom
  };

  const activeSafeRect = {
    left: base.left,
    top: effectiveTop,
    right: CANVAS_W - base.right,
    bottom: CANVAS_H - effectiveBottom,
    width: CANVAS_W - base.left - base.right,
    height: Math.max(0, CANVAS_H - effectiveTop - effectiveBottom)
  };

  return {
    platform,
    mode,
    captionLength,
    captionExtra,
    gridCrop,
    base,
    effective: {
      top: effectiveTop,
      bottom: effectiveBottom,
      left: base.left,
      right: base.right
    },
    safeRect,
    activeSafeRect
  };
}

/**
 * Compute Fit (letterbox) or Fill (cover 9:16 crop) placement rectangle in 1080x1920 coordinates.
 * panX / panY are normalized shifts in [-1, 1].
 */
export function computeMediaPlacement(mediaW, mediaH, fitMode = 'fill', panX = 0, panY = 0) {
  const w = Math.max(1, Number(mediaW) || CANVAS_W);
  const h = Math.max(1, Number(mediaH) || CANVAS_H);
  const targetRatio = CANVAS_W / CANVAS_H;
  const mediaRatio = w / h;
  const isNineSixteen = Math.abs(mediaRatio - targetRatio) <= 0.015;

  const scale = fitMode === 'fit'
    ? Math.min(CANVAS_W / w, CANVAS_H / h)
    : Math.max(CANVAS_W / w, CANVAS_H / h);

  const drawW = w * scale;
  const drawH = h * scale;
  const clampedPanX = Math.max(-1, Math.min(1, Number(panX) || 0));
  const clampedPanY = Math.max(-1, Math.min(1, Number(panY) || 0));

  let x = (CANVAS_W - drawW) / 2;
  let y = (CANVAS_H - drawH) / 2;

  if (fitMode === 'fill') {
    const overflowX = Math.max(0, drawW - CANVAS_W);
    const overflowY = Math.max(0, drawH - CANVAS_H);
    x += (clampedPanX * overflowX) / 2;
    y += (clampedPanY * overflowY) / 2;
  } else {
    const slackX = Math.max(0, CANVAS_W - drawW);
    const slackY = Math.max(0, CANVAS_H - drawH);
    x += (clampedPanX * slackX) / 2;
    y += (clampedPanY * slackY) / 2;
  }

  return {
    isNineSixteen,
    mediaRatio,
    fitMode,
    drawX: Math.round(x * 100) / 100,
    drawY: Math.round(y * 100) / 100,
    drawW: Math.round(drawW * 100) / 100,
    drawH: Math.round(drawH * 100) / 100
  };
}

/**
 * Bounding-box collision check for a text overlay box against the active safe zone.
 * Expects box: { x, y, width, height } in 1080x1920 coordinates.
 */
export function detectTextBoxCollision(box, safeZoneSpec) {
  const active = safeZoneSpec.activeSafeRect || safeZoneSpec;
  const bx1 = Number(box.x) || 0;
  const by1 = Number(box.y) || 0;
  const bx2 = bx1 + Math.max(1, Number(box.width) || 0);
  const by2 = by1 + Math.max(1, Number(box.height) || 0);

  const overlaps = {
    top: Math.max(0, Math.round(active.top - by1)),
    bottom: Math.max(0, Math.round(by2 - active.bottom)),
    left: Math.max(0, Math.round(active.left - bx1)),
    right: Math.max(0, Math.round(bx2 - active.right))
  };

  const clippedEdges = [];
  if (overlaps.top > 0) {
    const reason = safeZoneSpec.gridCrop && safeZoneSpec.gridCrop >= (safeZoneSpec.base?.top || 0) && by1 < safeZoneSpec.gridCrop
      ? 'Top / 3:4 Grid'
      : 'Top';
    clippedEdges.push({ edge: reason, px: overlaps.top });
  }
  if (overlaps.bottom > 0) {
    let reason = 'Bottom';
    if (safeZoneSpec.captionExtra > 0 && by2 > (safeZoneSpec.safeRect?.bottom ?? Infinity) - safeZoneSpec.captionExtra) {
      reason = 'Bottom UI / Caption';
    } else if (safeZoneSpec.gridCrop && by2 > CANVAS_H - safeZoneSpec.gridCrop) {
      reason = 'Bottom / 3:4 Grid';
    }
    clippedEdges.push({ edge: reason, px: overlaps.bottom });
  }
  if (overlaps.left > 0) clippedEdges.push({ edge: 'Left', px: overlaps.left });
  if (overlaps.right > 0) clippedEdges.push({ edge: 'Right', px: overlaps.right });

  return {
    safe: clippedEdges.length === 0,
    edges: clippedEdges.map(e => e.edge),
    details: clippedEdges,
    overlaps
  };
}

/**
 * Draw default interactive sample canvas scene (for first-load usability before upload).
 */
export function drawDefaultSampleScene(ctx) {
  const g = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
  g.addColorStop(0, '#102127');
  g.addColorStop(0.45, '#135d66');
  g.addColorStop(1, '#18242b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle geometric grid
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.lineWidth = 2;
  for (let x = 120; x < CANVAS_W; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, CANVAS_H);
    ctx.stroke();
  }
  for (let y = 120; y < CANVAS_H; y += 120) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_W, y);
    ctx.stroke();
  }

  // Soft studio spotlight circles
  const r1 = ctx.createRadialGradient(540, 680, 40, 540, 680, 520);
  r1.addColorStop(0, 'rgba(92,184,194,0.34)');
  r1.addColorStop(1, 'rgba(92,184,194,0)');
  ctx.fillStyle = r1;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subject framing silhouette hint
  ctx.save();
  ctx.fillStyle = 'rgba(247,248,248,0.12)';
  ctx.beginPath();
  ctx.arc(540, 650, 145, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(310, 825, 460, 460, [180, 180, 48, 48]);
  ctx.fill();
  ctx.restore();

  // Center guide label
  ctx.fillStyle = 'rgba(247,248,248,0.88)';
  ctx.font = '700 44px "Space Grotesk", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('1080 × 1920 (9:16)', 540, 1015);
  ctx.fillStyle = 'rgba(223,228,230,0.72)';
  ctx.font = '500 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Interactive sample frame · Upload video or photo anytime', 540, 1068);
}

/**
 * Create a diagonal hatch pattern for danger-zone masks on Canvas.
 */
function makeHatchPattern(ctx, color = 'rgba(220, 38, 38, 0.34)') {
  const tile = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  if (!tile) return color;
  tile.width = 24;
  tile.height = 24;
  const tctx = tile.getContext('2d');
  tctx.strokeStyle = color;
  tctx.lineWidth = 3;
  tctx.beginPath();
  tctx.moveTo(-6, 18);
  tctx.lineTo(18, -6);
  tctx.moveTo(0, 24);
  tctx.lineTo(24, 0);
  tctx.moveTo(6, 30);
  tctx.lineTo(30, 6);
  tctx.stroke();
  return ctx.createPattern(tile, 'repeat');
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * Draw danger-zone hatches, edge labels, safe border, and optional 3:4 grid crop on a 1080x1920 canvas.
 */
export function drawDangerMaskOnCanvas(ctx, spec, { opacity = 1, forTemplate = false } = {}) {
  ctx.save();
  ctx.globalAlpha = opacity;

  const { base, effective, captionExtra, gridCrop } = spec;
  const safeLeft = base.left;
  const safeTop = effective.top;
  const safeRight = CANVAS_W - base.right;
  const safeBottom = CANVAS_H - effective.bottom;

  // Fill danger strips (excluding center safe rect cleanly without overlapping alpha)
  const fillDanger = (rgbaFill, hatchColor) => {
    ctx.fillStyle = rgbaFill;
    // Top band
    ctx.fillRect(0, 0, CANVAS_W, safeTop);
    // Bottom band
    ctx.fillRect(0, safeBottom, CANVAS_W, CANVAS_H - safeBottom);
    // Left band (middle)
    ctx.fillRect(0, safeTop, safeLeft, safeBottom - safeTop);
    // Right band (middle)
    ctx.fillRect(safeRight, safeTop, CANVAS_W - safeRight, safeBottom - safeTop);

    const pattern = makeHatchPattern(ctx, hatchColor);
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, CANVAS_W, safeTop);
    ctx.fillRect(0, safeBottom, CANVAS_W, CANVAS_H - safeBottom);
    ctx.fillRect(0, safeTop, safeLeft, safeBottom - safeTop);
    ctx.fillRect(safeRight, safeTop, CANVAS_W - safeRight, safeBottom - safeTop);
  };

  fillDanger('rgba(179, 57, 57, 0.24)', 'rgba(229, 115, 115, 0.36)');

  // Highlight extra expanded caption zone if long caption is active
  if (captionExtra > 0) {
    const baseBottomY = CANVAS_H - base.bottom;
    ctx.fillStyle = 'rgba(200, 100, 40, 0.28)';
    ctx.fillRect(safeLeft, safeBottom, safeRight - safeLeft, baseBottomY - safeBottom);
    ctx.strokeStyle = 'rgba(229, 139, 84, 0.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.moveTo(safeLeft, baseBottomY);
    ctx.lineTo(safeRight, baseBottomY);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Highlight Reels 3:4 Profile Grid crop lines if active
  if (gridCrop > 0) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
    ctx.fillRect(0, 0, CANVAS_W, gridCrop);
    ctx.fillRect(0, CANVAS_H - gridCrop, CANVAS_W, gridCrop);
    ctx.strokeStyle = 'rgba(229, 139, 84, 0.95)';
    ctx.lineWidth = 4;
    ctx.setLineDash([16, 10]);
    ctx.beginPath();
    ctx.moveTo(0, gridCrop);
    ctx.lineTo(CANVAS_W, gridCrop);
    ctx.moveTo(0, CANVAS_H - gridCrop);
    ctx.lineTo(CANVAS_W, CANVAS_H - gridCrop);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Safe zone border
  ctx.strokeStyle = '#5dc28b';
  ctx.lineWidth = 5;
  ctx.strokeRect(safeLeft, safeTop, safeRight - safeLeft, safeBottom - safeTop);

  // Corner ticks & label pills
  const drawPill = (text, cx, cy, bg = 'rgba(20, 23, 25, 0.85)', border = 'rgba(255,255,255,0.22)') => {
    ctx.font = '700 24px "Space Grotesk", system-ui, sans-serif';
    const w = ctx.measureText(text).width + 28;
    const h = 42;
    drawRoundedRectPath(ctx, cx - w / 2, cy - h / 2, w, h, 21);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#f7f8f8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 1);
  };

  drawPill(`TOP ${effective.top}px`, CANVAS_W / 2, Math.max(36, safeTop / 2));
  drawPill(
    captionExtra > 0 ? `BOTTOM ${base.bottom}px + ${captionExtra}px CAPTION` : `BOTTOM ${effective.bottom}px`,
    CANVAS_W / 2,
    Math.min(CANVAS_H - 36, safeBottom + (CANVAS_H - safeBottom) / 2)
  );
  drawPill(`L ${effective.left}px`, Math.max(76, safeLeft + 68), CANVAS_H / 2 - 40);
  drawPill(`R ${effective.right}px`, Math.min(CANVAS_W - 84, safeRight - 72), CANVAS_H / 2 + 40);

  if (forTemplate) {
    const platName = (PLATFORMS[spec.platform]?.label || 'Safe Zone').toUpperCase();
    const modeName = spec.mode === 'strict' ? 'STRICT / AD' : 'ORGANIC';
    const safeW = Math.round(safeRight - safeLeft);
    const safeH = Math.round(safeBottom - safeTop);
    drawPill(`${platName} · ${modeName} · SAFE ${safeW}×${safeH}px`, CANVAS_W / 2, safeTop + 42, 'rgba(19, 93, 102, 0.92)', '#5dc28b');
  }

  ctx.restore();
}

/**
 * Draw crisp realistic platform UI chrome onto a 1080x1920 export canvas
 * (so "Download Preview Snapshot" produces a clean standalone PNG with zero DOM capture hacks).
 */
export function drawPlatformUiOnCanvas(ctx, spec, { opacity = 1 } = {}) {
  const plat = PLATFORMS[spec.platform] || PLATFORMS.reels;
  const isLong = spec.captionLength === 'long';
  const isTiktok = spec.platform === 'tiktok';
  const isShorts = spec.platform === 'shorts';
  const isUniversal = spec.platform === 'universal';

  ctx.save();
  ctx.globalAlpha = opacity;

  // Top & bottom subtle readability gradients like real short-form feeds
  const topGrad = ctx.createLinearGradient(0, 0, 0, 300);
  topGrad.addColorStop(0, 'rgba(0,0,0,0.52)');
  topGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, CANVAS_W, 300);

  const bottomGradH = spec.effective.bottom + 140;
  const botGrad = ctx.createLinearGradient(0, CANVAS_H - bottomGradH, 0, CANVAS_H);
  botGrad.addColorStop(0, 'rgba(0,0,0,0)');
  botGrad.addColorStop(0.55, 'rgba(0,0,0,0.58)');
  botGrad.addColorStop(1, 'rgba(0,0,0,0.82)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, CANVAS_H - bottomGradH, CANVAS_W, bottomGradH);

  // Top header bar
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  if (isTiktok) {
    ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.fillText('Following', CANVAS_W / 2 - 110, 108);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('For You', CANVAS_W / 2 + 92, 108);
    ctx.fillRect(CANVAS_W / 2 + 52, 134, 80, 5);
  } else if (isShorts) {
    ctx.font = '700 38px "Space Grotesk", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Shorts', 56, 112);
  } else {
    ctx.font = '700 38px "Space Grotesk", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(isUniversal ? 'Reels · Shorts · TikTok' : 'Reels', 56, 112);
  }

  // Right engagement stack
  const railX = CANVAS_W - 86;
  const actions = isShorts
    ? ['128K', 'Dislike', '1.4K', 'Share', 'Remix']
    : isTiktok
      ? ['245K', '3.1K', '18K', 'Share']
      : ['84.2K', '1.2K', '4.8K', '•••'];

  const startY = isTiktok ? 980 : 1060;
  actions.forEach((lbl, idx) => {
    const cy = startY + idx * 145;
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(railX, cy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(lbl, railX, cy + 56);
  });

  // Spinning audio badge
  drawRoundedRectPath(ctx, railX - 30, startY + actions.length * 145 - 10, 60, 60, 14);
  ctx.fillStyle = 'rgba(20,23,25,0.88)';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Bottom creator metadata & caption
  const leftX = Math.max(48, spec.base.left + 12);
  const maxCaptionW = CANVAS_W - leftX - spec.base.right - 36;
  const audioY = CANVAS_H - (isTiktok ? 185 : 105);
  const captionBottomY = audioY - 56;
  const captionLines = isLong
    ? [
        plat.captionLong.slice(0, 44),
        plat.captionLong.slice(44, 88),
        plat.captionLong.slice(88)
      ].filter(Boolean)
    : [plat.captionShort];

  const lineH = 38;
  const headerY = captionBottomY - captionLines.length * lineH - 44;

  // Avatar circle + handle + Follow/Subscribe pill
  ctx.fillStyle = '#135d66';
  ctx.beginPath();
  ctx.arc(leftX + 32, headerY, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 29px "Space Grotesk", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(plat.handle, leftX + 80, headerY);

  const handleW = ctx.measureText(plat.handle).width;
  const pillX = leftX + 98 + handleW;
  if (pillX + 145 < CANVAS_W - spec.base.right) {
    drawRoundedRectPath(ctx, pillX, headerY - 22, 136, 44, 10);
    ctx.strokeStyle = 'rgba(255,255,255,0.82)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isShorts ? 'Subscribe' : 'Follow', pillX + 68, headerY + 1);
  }

  // Caption lines
  ctx.textAlign = 'left';
  ctx.font = '500 27px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  captionLines.forEach((line, i) => {
    ctx.fillText(line.slice(0, 56), leftX, headerY + 56 + i * lineH, maxCaptionW);
  });

  // Audio line
  ctx.font = '500 23px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.fillText(`♪  ${plat.audio}`, leftX, audioY, maxCaptionW);

  // TikTok bottom tab bar cue
  if (isTiktok) {
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(0, CANVAS_H - 120, CANVAS_W, 120);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ['Home', 'Friends', '+', 'Inbox', 'Profile'].forEach((tab, idx) => {
      ctx.fillText(tab, 108 + idx * 216, CANVAS_H - 58);
    });
  }

  ctx.restore();
}

/**
 * Draw user text boxes onto 1080x1920 export canvas.
 */
export function drawTextBoxesOnCanvas(ctx, boxes = []) {
  for (const b of boxes) {
    ctx.save();
    if (b.bgColor && b.bgColor !== 'transparent') {
      drawRoundedRectPath(ctx, b.x, b.y, b.width, b.height, 16);
      ctx.fillStyle = b.bgColor;
      ctx.fill();
    }
    ctx.fillStyle = b.textColor || '#ffffff';
    ctx.font = `700 ${Math.round(b.fontSize || 48)}px "Space Grotesk", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lines = String(b.text || '').split('\n');
    const lineH = (b.fontSize || 48) * 1.2;
    const totalH = lines.length * lineH;
    const startY = b.y + b.height / 2 - totalH / 2 + lineH / 2;
    lines.forEach((line, idx) => {
      ctx.fillText(line, b.x + b.width / 2, startY + idx * lineH, b.width - 28);
    });
    ctx.restore();
  }
}
