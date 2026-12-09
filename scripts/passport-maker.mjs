import { PASSPORT_PRESETS } from '../assets/passport-core.js';

export const passportMaker = {
  slug: 'free-passport-photo-maker',
  name: 'Free Passport Photo Maker',
  title: 'Free Passport Photo Maker Online — Camera Guide, AI Align & 4×6 Sheet',
  headline: 'Free passport photo maker.\nClick or upload. Auto-aligned.',
  description: '100% free passport photo maker online with live camera outline guide, automatic head-angle correction, white background option and printable 4×6 sheets for US, India, UK & Schengen.',
  intro: 'Take a passport photo with your camera—guided by an on-screen head outline—or upload an existing portrait. Auto-levels head tilt, frames to country sizes and exports a free single photo or 4×6 print sheet.',
  category: 'Upload preparation',
  filterGroup: 'prep',
  keywords: 'free passport photo maker online camera webcam head align white background 2x2 35x45mm 4x6 print sheet',
  mode: 'passportmaker',
  exclusive: true,
  exclusiveTag: 'Camera Outline + AI Align',
  exclusiveBlurb: 'Take a guided webcam photo or upload, auto-level head tilt, add white background & export 4×6 sheets.',
  related: ['passport-photo-resizer', 'ai-free-background-remover', 'photo-upload-checker', 'compress-to-200kb'],
  help: [
    'Use the live camera option with the head-and-shoulders outline guide, or upload any front-facing photo. Local MediaPipe face detection measures eye tilt and centers your face inside the official country proportions without uploading your photo to any server.',
    'Choose "Clean White (#FFFFFF) via AI" if your wall has shadows or texture, then download either the exact single digital JPG/PNG for online forms or the 300 DPI 4×6 inch printable sheet with cut lines.'
  ],
  specs: {
    title: 'Supported free passport & visa presets (300 DPI)',
    columns: ['Country / Document', 'Single photo pixels', '4×6 print sheet', 'KB / Background'],
    rows: [
      ['India / Schengen / UK (35×45 mm)', '413 × 531 px', '8 copies (4×2)', '20–240 KB · White'],
      ['US Passport / DS-160 (2×2 in)', '600 × 600 px', '6 copies (3×2)', '≤ 240 KB · White'],
      ['UK Online Passport', '600 × 750 px', '3 copies', '50–500 KB · Light grey'],
      ['Canada IRCC / Visa', '420 × 540 px', '8 copies (4×2)', '60–240 KB · White'],
      ['3×4 cm ID / Brazil / Mexico', '354 × 472 px', '8 copies (4×2)', '≤ 150 KB · White']
    ]
  },
  faq: [
    ['Is this passport photo maker really free for downloads and 4×6 print sheets?','Yes. Single digital passport photos and 300 DPI 4×6 printable sheets are 100% free with zero watermarks, zero signup and zero credit paywalls.'],
    ['How does the camera outline and angle correction work?','When you open the camera, a head, eye-band and shoulder overlay guides your framing. After capture or upload, local browser AI detects your eye coordinates, rotates the image to level head tilt and centers your eyes to official passport proportions.'],
    ['Are my webcam photos or passport pictures uploaded to a server?','No. Camera capture, face-angle detection, background cleanup and sheet generation run entirely on your device inside your browser.'],
    ['Can I fix a cluttered wall behind me for free?','Yes. Switch Background in Step 02 to "Clean White (#FFFFFF) via AI" or "Soft Studio Grey" to replace the room background locally on your device.']
  ]
};

export function passportMakerTool() {
  return `<section class="workspace" id="pp-tool" aria-label="Free passport photo maker">
  <div class="workspace-heading">
    <span class="step-label">01 / UPLOAD OR CLICK PHOTO</span>
    <span class="local-label"><span aria-hidden="true">●</span> Stays on your device</span>
  </div>
  <form id="pp-form">
    <div class="mode-switch" role="group" aria-label="Choose photo source">
      <button type="button" id="pp-tab-upload" class="filter-chip is-active" aria-pressed="true">Upload photo</button>
      <button type="button" id="pp-tab-camera" class="filter-chip" aria-pressed="false">Take photo (Camera)</button>
    </div>

    <div id="pp-upload-panel">
      <div class="drop-zone" id="pp-drop">
        <span class="upload-icon" aria-hidden="true">↥</span>
        <h2>Drop a portrait here (or Ctrl+V)</h2>
        <p>JPG, PNG, WebP · up to 20 MB · 100% free HD &amp; 4×6 sheet</p>
        <label class="upload-button" for="pp-file">Choose an image</label>
        <input id="pp-file" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose a portrait photo">
        <span class="upload-hint">Stand against a plain wall in even light for best results.</span>
      </div>
    </div>

    <div id="pp-camera-box" class="camera-box" hidden>
      <div class="camera-stage">
        <video id="pp-video" autoplay playsinline muted></video>
        <svg class="camera-overlay" viewBox="0 0 300 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect x="10" y="10" width="280" height="360" rx="12" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.5" stroke-dasharray="6 5"/>
          <line x1="25" y1="62" x2="275" y2="62" stroke="rgba(92,184,194,0.8)" stroke-width="1.2" stroke-dasharray="4 4"/>
          <text x="150" y="54" text-anchor="middle" fill="rgba(255,255,255,0.88)" font-size="10" font-weight="600">TOP OF HEAD</text>
          <line x1="25" y1="158" x2="275" y2="158" stroke="rgba(92,184,194,0.9)" stroke-width="1.4" stroke-dasharray="4 4"/>
          <text x="150" y="150" text-anchor="middle" fill="rgba(255,255,255,0.92)" font-size="10" font-weight="600">EYE LINE</text>
          <ellipse cx="150" cy="168" rx="68" ry="92" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="2"/>
          <path d="M46 370 C54 298, 96 278, 150 278 C204 278, 246 298, 254 370" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="2" stroke-dasharray="6 4"/>
        </svg>
        <div id="pp-countdown" class="camera-countdown" hidden>3</div>
      </div>
      <p class="hint">Align eyes on the eye line and shoulders along the lower curve. Mirrored preview saves un-mirrored.</p>
      <div class="camera-actions">
        <button type="button" id="pp-cam-snap" class="primary-button">Capture photo</button>
        <button type="button" id="pp-cam-timer" class="secondary-button">3s Timer</button>
        <button type="button" id="pp-cam-flip" class="secondary-button">Flip cam</button>
        <button type="button" id="pp-cam-close" class="secondary-button">Close</button>
      </div>
    </div>

    <div id="pp-selected" class="selected-file" hidden>
      <div><strong id="pp-filename"></strong><span id="pp-original-details"></span></div>
      <button type="button" id="pp-remove">Remove</button>
    </div>
    <div id="pp-error" class="error" role="alert" hidden></div>

    <fieldset id="pp-settings">
      <legend class="step-label">02 / PASSPORT SIZE &amp; BACKGROUND</legend>
      <label class="preset-label">Country / photo size
        <select id="pp-preset">
          ${PASSPORT_PRESETS.map((p, i) => `<option value="${i}">${p.name}</option>`).join('')}
          <option value="custom">Custom size…</option>
        </select>
      </label>
      <p id="pp-size-summary" class="hint" style="margin:-10px 0 14px">3.5 × 4.5 cm · 413 × 531 px (300 DPI)</p>
      <div class="control-grid">
        <label>Background
          <select id="pp-bg">
            <option value="original">Keep original background</option>
            <option value="white">Clean White (#FFFFFF · via AI)</option>
            <option value="light-gray">Soft Studio Grey (#F1F4F6 · via AI)</option>
            <option value="passport-blue">Passport Blue (#DCEBFF · via AI)</option>
          </select>
        </label>
        <label>Format
          <select id="pp-format">
            <option value="image/jpeg">JPG (standard forms)</option>
            <option value="image/png">PNG (lossless)</option>
          </select>
        </label>
      </div>
      <div class="control-grid" style="margin-top:14px">
        <label>Max file size (KB)
          <span class="input-unit"><input id="pp-max-kb" type="number" min="10" max="10000" step="1" placeholder="No limit"><span>KB</span></span>
        </label>
        <label class="checkbox-label"><input id="pp-guides" type="checkbox" checked> Show alignment guide on preview</label>
      </div>

      <details id="pp-advanced">
        <summary>Custom dimensions, tilt angle &amp; zoom<span>+</span></summary>
        <div class="advanced">
          <div class="control-grid">
            <label>Width (px)<input id="pp-width" type="number" min="50" max="4000" step="1"></label>
            <label>Height (px)<input id="pp-height" type="number" min="50" max="4000" step="1"></label>
          </div>
          <label class="quality-label" for="pp-angle">Straighten head tilt <output id="pp-angle-val">0°</output></label>
          <input id="pp-angle" type="range" min="-20" max="20" step="0.5" value="0">
          <label class="quality-label" for="pp-zoom">Zoom <output id="pp-zoom-val">1.00×</output></label>
          <input id="pp-zoom" type="range" min="0.6" max="2.2" step="0.02" value="1">
          <div class="control-grid" style="margin-top:14px">
            <label>Horizontal shift (%)<input id="pp-pan-x" type="range" min="-35" max="35" step="1" value="0"></label>
            <label>Vertical shift (%)<input id="pp-pan-y" type="range" min="-35" max="35" step="1" value="0"></label>
          </div>
          <button type="button" id="pp-reset-align" class="secondary-button" style="margin-top:12px">Reset to AI alignment</button>
        </div>
      </details>
    </fieldset>

    <button class="primary-button" id="pp-submit" type="submit" disabled>Update passport photo</button>
    <p id="pp-status" class="status" role="status" aria-live="polite"></p>
  </form>

  <section id="pp-result" class="result" tabindex="-1" hidden aria-label="Passport photo preview">
    <div class="workspace-heading">
      <span class="step-label">03 / FREE PASSPORT PHOTO READY</span>
      <span aria-hidden="true">✓</span>
    </div>
    <p id="pp-ai-note" class="hint" style="margin-top:0"></p>
    <div class="result-preview">
      <canvas id="pp-preview-canvas" aria-label="Passport photo preview"></canvas>
    </div>
    <dl class="result-stats">
      <div><dt>Digital size</dt><dd id="pp-result-size"></dd></div>
      <div><dt>Dimensions</dt><dd id="pp-result-pixels"></dd></div>
      <div><dt>Print sheet</dt><dd id="pp-sheet-info"></dd></div>
    </dl>
    <div class="control-grid">
      <a class="primary-button" id="pp-download-single" download>Download single photo ↓</a>
      <a class="secondary-button sheet-btn" id="pp-download-sheet" download>Download 4×6 print sheet ↓</a>
    </div>
  </section>
  <noscript><p class="error">Enable JavaScript to use the camera, AI alignment and passport photo generator.</p></noscript>
</section>`;
}
