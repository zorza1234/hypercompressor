export const pdfEditor = {
  slug: 'free-pdf-editor',
  name: 'Free PDF Editor',
  title: 'Free PDF Editor Online — Edit Text, Replace Photos, QR Codes & Links',
  headline: 'Free PDF editor.\nEdit words, photos, QR & links.',
  description: 'Edit PDF text, replace photos with exact Fit/Crop, swap or add custom QR codes, insert clickable URL links and add whiteout or signatures 100% free in your browser—no upload.',
  intro: 'Click any word on a PDF to edit it, replace photos or QR codes so they fit cleanly, add clickable links and draw signatures—100% free on your device with zero uploads.',
  category: 'Everyday tools',
  filterGroup: 'prep',
  keywords: 'free pdf editor edit text replace photo qr code add clickable link whiteout signature online no upload',
  mode: 'pdfeditor',
  exclusive: true,
  exclusiveTag: 'Text · Photo · QR · Links',
  exclusiveBlurb: 'Edit existing PDF words, replace & fit photos, generate custom QR codes and add clickable URI links.',
  related: ['free-pdf-compressor', 'free-pdf-password-remover', 'ai-free-background-remover', 'free-passport-photo-maker'],
  help: [
    'Open any PDF up to 50 MB directly in your browser. In Edit Text mode, existing lines detected on the page highlight softly—click any line to cover and edit its wording, font, size and color, or use the Paper Color Eyedropper to match tinted scans.',
    'Need to swap a passport photo, logo or QR code inside a PDF? Use Replace / Add Photo (with Fit, Fill/Crop or Stretch and automatic background cover) or Insert QR Code (locked 1:1 square with crisp white padding and optional clickable URI link).'
  ],
  specs: {
    title: 'What you can edit inside Free PDF Editor',
    columns: ['Feature', 'How it works', 'Export behavior'],
    rows: [
      ['Edit PDF words / text', 'Click highlighted PDF text lines or add new text boxes', 'Covers original span & writes clean Helvetica / Times / Courier text'],
      ['Replace / fit photos', 'Insert JPG/PNG/WebP with Fit, Fill/Crop or Stretch + cover backdrop', 'Covers old photo area and embeds high-DPI fitted image'],
      ['Add / replace QR codes', 'Generate crisp QR from URL, UPI or ID text with optional label', '1:1 square QR + white padding + optional clickable URI link'],
      ['Clickable PDF links', 'Draw link hotspot over text, buttons or images', 'Writes native PDF Link URI annotations (works in Chrome & Acrobat)'],
      ['Whiteout & Signatures', 'Solid cover boxes (with Eyedropper) + freehand pen strokes', 'Preserves existing pages and vectors natively via pdf-lib']
    ]
  },
  faq: [
    ['Is this PDF editor really free with no watermarks or signup?','Yes. You can edit words, replace photos, generate custom QR codes, add clickable links and download your edited PDF unlimited times with zero watermarks and no account.'],
    ['Are my PDFs, resumes, certificates or IDs uploaded to a server?','Never. Rendering (PDF.js), QR generation (qrcode-generator) and native PDF saving (pdf-lib) all run inside your browser tab.'],
    ['How do I replace an existing QR code or photo in a PDF?','Click Insert QR Code (or Replace / Add Photo), type your new URL/text or pick your photo, and drag + resize the square box directly over the old QR/photo. Because white backdrop cover is enabled by default, it hides the old image cleanly.'],
    ['Do the links I add actually stay clickable in the downloaded PDF?','Yes. Links are written as real PDF URI link annotations (Subtype: Link) rather than flat text, so clicking them opens the URL in Chrome, Edge, Safari, Preview and Adobe Acrobat.']
  ]
};

export function pdfEditorTool() {
  return `<section class="workspace pe-workspace" id="pe-tool" aria-label="Free PDF editor">
  <div class="workspace-heading">
    <span class="step-label">01 / FREE PDF STUDIO</span>
    <span class="local-label"><span aria-hidden="true">●</span> Stays on your device</span>
  </div>

  <div class="drop-zone" id="pe-drop">
    <span class="upload-icon" aria-hidden="true">↥</span>
    <h2>Drop a PDF here to edit free</h2>
    <p>PDF documents · up to 50 MB · Edit text, photos, QR codes &amp; links</p>
    <label class="upload-button" for="pe-file">Choose a PDF</label>
    <input id="pe-file" type="file" accept="application/pdf,.pdf" aria-label="Choose a PDF to edit">
    <span class="upload-hint">No signup. No watermark. Zero server uploads.</span>
  </div>

  <div id="pe-selected" class="selected-file" hidden>
    <div><strong id="pe-filename"></strong><span id="pe-original-details"></span></div>
    <button type="button" id="pe-remove">Close PDF</button>
  </div>
  <div id="pe-error" class="error" role="alert" hidden></div>

  <div id="pe-studio" class="pe-studio" hidden>
    <div class="pe-toolbar" role="toolbar" aria-label="PDF editing tools">
      <button type="button" class="filter-chip" data-pe-tool="select" aria-pressed="false">Move / Resize</button>
      <button type="button" class="filter-chip is-active" data-pe-tool="edit-text" aria-pressed="true">Edit Text</button>
      <button type="button" class="filter-chip" data-pe-tool="add-text" aria-pressed="false">Add Text</button>
      <button type="button" class="filter-chip" id="pe-add-photo-btn">Replace / Add Photo</button>
      <input id="pe-photo-input" type="file" accept="image/jpeg,image/png,image/webp" hidden>
      <button type="button" class="filter-chip" id="pe-add-qr-btn">Add / Replace QR</button>
      <button type="button" class="filter-chip" data-pe-tool="link" aria-pressed="false">Add Link</button>
      <button type="button" class="filter-chip" data-pe-tool="cover" aria-pressed="false">Whiteout</button>
      <button type="button" class="filter-chip" data-pe-tool="draw" aria-pressed="false">Draw / Sign</button>
      <button type="button" class="secondary-button pe-mini" id="pe-undo" disabled title="Undo">↶ Undo</button>
      <button type="button" class="secondary-button pe-mini" id="pe-redo" disabled title="Redo">↷ Redo</button>
    </div>

    <div class="pe-subbar">
      <p id="pe-tool-hint" class="hint" style="margin:0"></p>
      <div class="pe-nav">
        <button type="button" class="secondary-button pe-mini" id="pe-prev-page" disabled>‹ Prev</button>
        <span id="pe-page-label" class="step-label">Page 1 of 1</span>
        <button type="button" class="secondary-button pe-mini" id="pe-next-page" disabled>Next ›</button>
        <select id="pe-zoom" aria-label="Page zoom">
          <option value="0.75">75%</option>
          <option value="1" selected>100%</option>
          <option value="1.25">125%</option>
          <option value="1.5">150%</option>
        </select>
      </div>
    </div>

    <div id="pe-inspector" class="pe-inspector" hidden>
      <div class="pe-insp-head">
        <span class="step-label">SELECTED ITEM SETTINGS</span>
        <div class="pe-insp-actions">
          <button type="button" id="pe-eyedrop-btn" class="secondary-button pe-mini" title="Click on PDF to match paper color">Eyedrop paper</button>
          <button type="button" id="pe-dup-item" class="secondary-button pe-mini">Duplicate</button>
          <button type="button" id="pe-del-item" class="secondary-button pe-mini check-fail">Delete</button>
        </div>
      </div>

      <div id="pe-insp-text" class="pe-insp-grid" hidden>
        <label class="pe-wide">Text content<textarea id="pe-text-val" rows="2"></textarea></label>
        <label>Font
          <select id="pe-text-font">
            <option value="Helvetica">Helvetica (Sans)</option>
            <option value="Times">Times Roman (Serif)</option>
            <option value="Courier">Courier (Mono)</option>
          </select>
        </label>
        <label>Size (pt)<input id="pe-text-size" type="number" min="6" max="96" step="0.5" value="14"></label>
        <label>Text color<input id="pe-text-color" type="color" value="#111827"></label>
        <label class="checkbox-label"><input id="pe-text-bold" type="checkbox"> Bold</label>
        <label class="checkbox-label"><input id="pe-text-bg-on" type="checkbox" checked> Cover behind text</label>
        <label>Cover color<input id="pe-text-bg" type="color" value="#ffffff"></label>
      </div>

      <div id="pe-insp-image" class="pe-insp-grid" hidden>
        <label>Fit photo inside box
          <select id="pe-img-fit">
            <option value="fit">Fit · keep full photo</option>
            <option value="crop">Fill / Crop · fill exact box</option>
            <option value="stretch">Stretch · match exact edges</option>
          </select>
        </label>
        <label class="checkbox-label"><input id="pe-img-cover-on" type="checkbox" checked> Cover old photo behind</label>
        <label>Cover color<input id="pe-img-cover" type="color" value="#ffffff"></label>
      </div>

      <div id="pe-insp-qr" class="pe-insp-grid" hidden>
        <label class="pe-wide">QR URL, UPI or text<input id="pe-qr-val" type="text" placeholder="https://example.com"></label>
        <label>Caption under QR (optional)<input id="pe-qr-label" type="text" maxlength="40" placeholder="e.g. Verify ID"></label>
        <label>QR color<input id="pe-qr-fg" type="color" value="#000000"></label>
        <label>Backdrop color<input id="pe-qr-bg" type="color" value="#ffffff"></label>
        <label class="checkbox-label"><input id="pe-qr-clickable" type="checkbox" checked> Make QR clickable link</label>
      </div>

      <div id="pe-insp-link" class="pe-insp-grid" hidden>
        <label class="pe-wide">Destination URL<input id="pe-link-url" type="url" placeholder="https://example.com"></label>
        <label>Visible label (optional)<input id="pe-link-label" type="text" placeholder="Leave blank for hotspot"></label>
        <label>Link style
          <select id="pe-link-style">
            <option value="underline">Blue underline</option>
            <option value="box">Dashed link box</option>
            <option value="invisible">Invisible clickable hotspot</option>
          </select>
        </label>
      </div>

      <div id="pe-insp-cover" class="pe-insp-grid" hidden>
        <label>Cover fill color<input id="pe-cover-color" type="color" value="#ffffff"></label>
      </div>
    </div>

    <div id="pe-stage-wrap" class="pe-stage-wrap">
      <div class="pe-stage">
        <canvas id="pe-base"></canvas>
        <canvas id="pe-overlay"></canvas>
      </div>
    </div>

    <div class="pe-export-bar">
      <button type="button" id="pe-export" class="primary-button">Download edited PDF free ↓</button>
      <p id="pe-status" class="status" role="status" aria-live="polite"></p>
    </div>
  </div>

  <section id="pe-result" class="result" tabindex="-1" hidden aria-label="Edited PDF ready">
    <div class="workspace-heading">
      <span class="step-label">02 / EDITED PDF READY</span>
      <span aria-hidden="true">✓</span>
    </div>
    <dl class="result-stats">
      <div><dt>Edited size</dt><dd id="pe-out-size"></dd></div>
      <div><dt>Changes</dt><dd id="pe-out-edits"></dd></div>
      <div><dt>Privacy</dt><dd>100% browser-local</dd></div>
    </dl>
    <a class="primary-button" id="pe-download" download>Save edited PDF free ↓</a>
  </section>

  <noscript><p class="error">Enable JavaScript to edit PDFs privately in your browser.</p></noscript>
</section>`;
}
