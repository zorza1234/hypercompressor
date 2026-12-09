export const bgRemover = {
  slug: 'ai-free-background-remover',
  name: 'AI Free Background Remover',
  title: 'AI Free Background Remover Online — Unlimited HD, No Signup',
  headline: 'Free AI background remover.\nFull HD. No signup.',
  description: '100% free AI background remover online with no watermarks, no daily credits and no server uploads. Export transparent PNG or white-background JPG privately in your browser.',
  intro: 'Remove photo backgrounds 100% free at full original resolution—no account, no paywall, and your photos never leave your device.',
  category: 'Photo preparation',
  filterGroup: 'prep',
  keywords: 'free ai background remover remove bg transparent png white background passport exam no signup unlimited hd',
  mode: 'bgremove',
  exclusive: true,
  exclusiveTag: 'Local WebGPU / WASM AI',
  exclusiveBlurb: 'Remove photo backgrounds in full HD for transparent PNG or white-background passport & exam JPGs.',
  related: ['free-passport-photo-maker', 'passport-photo-resizer', 'whatsapp-dp-maker', 'compress-to-100kb'],
  help: [
    'Unlike cloud background removers that charge for HD downloads or limit free credits, this tool runs open-source Apache-2.0 AI models (MODNet for portraits & exam photos, ORMBG for products & objects) directly inside your browser via WebGPU/WebAssembly.',
    'On your very first run, your browser downloads the lightweight AI model (~13–44 MB) into its local cache so future edits work rapidly—and your photos are never uploaded to any server. Need a pure white background for a passport, NEET, SSC or UPSC form? Switch Background to White (#FFFFFF), pick JPG, and optionally cap the KB limit.'
  ],
  specs: {
    title: 'Free export modes included in one tool',
    columns: ['Background option', 'Recommended format', 'Best use case'],
    rows: [
      ['Transparent (alpha cutout)', 'PNG (or WebP)', 'Logos, thumbnails, design overlays, stickers'],
      ['Pure White (#FFFFFF)', 'JPG (with optional KB cap)', 'Passport, visa, NEET, SSC, UPSC & ID forms'],
      ['Passport Blue / Custom color', 'JPG or PNG', 'LinkedIn avatars, e-commerce shots, profile DPs']
    ]
  },
  faq: [
    ['Is this AI background remover completely free with full HD downloads?','Yes. There are no paywalls, watermarks, login gates or daily credit limits. Full-resolution cutouts export free in PNG, JPG or WebP.'],
    ['Are my personal photos or IDs uploaded to an AI server?','No. Your browser downloads the open-source AI model locally once into browser cache and runs segmentation on your own CPU/GPU. No image leaves your device.'],
    ['Which AI mode should I pick: Portrait or Objects?','Use Portrait & Exam Photos (MODNet) for people, selfies, passport photos and hair edges; switch to Objects & Products (ORMBG) for items, cars, pets or product listings.'],
    ['Can I turn a messy room photo into a white-background passport photo?','Yes. Remove the background, switch Background to Pure White (#FFFFFF), choose JPG and set an optional maximum KB limit—or open the white-background JPG in our Passport Photo Resizer for exact dimensions.']
  ]
};

export function bgRemoverTool() {
  return `<section class="workspace" id="bg-tool" aria-label="AI free background remover">
  <div class="workspace-heading">
    <span class="step-label">01 / YOUR IMAGE</span>
    <span class="local-label"><span aria-hidden="true">●</span> Stays on your device</span>
  </div>
  <form id="bg-form">
    <div class="drop-zone" id="bg-drop">
      <span class="upload-icon" aria-hidden="true">↥</span>
      <h2>Drop a photo here (or Ctrl+V)</h2>
      <p>JPG, PNG, WebP · up to 20 MB · 100% free full HD</p>
      <label class="upload-button" for="bg-file">Choose an image</label>
      <input id="bg-file" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose an image">
      <span class="upload-hint">No signup. No watermark. Runs open-source AI locally.</span>
    </div>
    <div id="bg-selected" class="selected-file" hidden>
      <img id="bg-original-preview" alt="Original photo preview">
      <div><strong id="bg-filename"></strong><span id="bg-original-details"></span></div>
      <button type="button" id="bg-remove">Remove</button>
    </div>
    <div id="bg-error" class="error" role="alert" hidden></div>
    <fieldset id="bg-settings">
      <legend class="step-label">02 / AI &amp; BACKGROUND OPTIONS</legend>
      <label>AI subject mode
        <select id="bg-model">
          <option value="Xenova/modnet">Portrait &amp; Exam (MODNet · fast)</option>
          <option value="onnx-community/ormbg-ONNX">Objects, Products &amp; Pets (ORMBG)</option>
        </select>
      </label>
      <div class="bg-fill-group">
        <span class="field-label">Background fill <small id="bg-choice-label">Transparent (PNG)</small></span>
        <input type="hidden" id="bg-choice" value="transparent">
        <div class="bg-swatches" role="group" aria-label="Background fill color">
          <button type="button" class="bg-swatch is-active" data-bg="transparent" data-label="Transparent (PNG)" aria-pressed="true" title="Transparent">
            <span class="swatch-chip checkerboard" aria-hidden="true"></span><span>None</span>
          </button>
          <button type="button" class="bg-swatch" data-bg="white" data-label="Pure White (#FFFFFF)" aria-pressed="false" title="Pure White for passport &amp; exam photos">
            <span class="swatch-chip" style="background:#ffffff" aria-hidden="true"></span><span>White</span>
          </button>
          <button type="button" class="bg-swatch" data-bg="light-gray" data-label="Studio Grey (#F1F4F6)" aria-pressed="false" title="Soft Studio Grey">
            <span class="swatch-chip" style="background:#f1f4f6" aria-hidden="true"></span><span>Grey</span>
          </button>
          <button type="button" class="bg-swatch" data-bg="passport-blue" data-label="Passport Blue (#DCEBFF)" aria-pressed="false" title="Passport Light Blue">
            <span class="swatch-chip" style="background:#dcebff" aria-hidden="true"></span><span>Blue</span>
          </button>
          <button type="button" class="bg-swatch" data-bg="#1e3a8a" data-label="Deep Navy (#1E3A8A)" aria-pressed="false" title="Deep Navy">
            <span class="swatch-chip" style="background:#1e3a8a" aria-hidden="true"></span><span>Navy</span>
          </button>
          <button type="button" class="bg-swatch" data-bg="#111827" data-label="Charcoal (#111827)" aria-pressed="false" title="Charcoal">
            <span class="swatch-chip" style="background:#111827" aria-hidden="true"></span><span>Dark</span>
          </button>
          <label class="bg-swatch bg-swatch-picker" title="Pick any custom color">
            <input id="bg-color" type="color" value="#2563eb" aria-label="Pick custom background color">
            <span class="swatch-chip swatch-custom" id="bg-custom-chip" aria-hidden="true"></span><span>Custom</span>
          </label>
        </div>
      </div>
      <div class="control-grid" style="margin-top:14px">
        <label>Download format
          <select id="bg-format">
            <option value="image/png">PNG (keeps transparency)</option>
            <option value="image/jpeg">JPG (smaller size, solid bg)</option>
            <option value="image/webp">WebP (transparent + compact)</option>
          </select>
        </label>
        <label>Max file size (optional KB)
          <span class="input-unit"><input id="bg-max-kb" type="number" min="5" max="20000" step="1" placeholder="Full HD"><span>KB</span></span>
        </label>
      </div>
      <p class="hint">First run caches open-source AI weights locally in your browser; switching background colors afterward is instant.</p>
    </fieldset>
    <button class="primary-button" id="bg-submit" type="submit" disabled>Remove background free</button>
    <p id="bg-status" class="status" role="status" aria-live="polite"></p>
  </form>
  <section id="bg-result" class="result" tabindex="-1" hidden aria-label="Background removed preview">
    <div class="workspace-heading">
      <span class="step-label">03 / FREE HD CUTOUT READY</span>
      <span aria-hidden="true">✓</span>
    </div>
    <div class="compare-grid">
      <div class="compare-card"><span>BEFORE</span><img id="bg-before-preview" alt="Original image"><small id="bg-before-stats"></small></div>
      <div class="compare-card"><span>AFTER</span><div id="bg-output-preview-wrap" class="checkerboard-box"><img id="bg-output-preview" alt="Background removed preview"></div><small id="bg-result-size"></small></div>
    </div>
    <dl class="result-stats">
      <div><dt>Resolution</dt><dd id="bg-result-pixels"></dd></div>
      <div><dt>Cost / Credits</dt><dd>Free · Unlimited</dd></div>
    </dl>
    <a class="primary-button" id="bg-download" download>Download free HD image ↓</a>
  </section>
  <noscript><p class="error">Enable JavaScript to run local browser AI background removal.</p></noscript>
</section>`;
}
