export const pdfCompressor = {
  slug: 'free-pdf-compressor',
  name: 'Free PDF Compressor',
  title: 'Free PDF Compressor Online — Reduce PDF to 100 KB, 200 KB or 500 KB',
  headline: 'Free PDF compressor.\nSmaller PDFs. Exact KB.',
  description: 'Compress PDF files 100% free online without uploading. Reduce scanned PDFs under 100 KB, 200 KB, 500 KB or 1 MB privately in your browser—zero watermarks.',
  intro: 'Shrink heavy scanned PDFs and forms to an exact KB limit—or optimize text PDFs losslessly—directly in your browser with zero file uploads.',
  category: 'Everyday tools',
  filterGroup: 'compress',
  keywords: 'free pdf compressor reduce pdf size 100kb 200kb 500kb 1mb online no upload',
  mode: 'pdfcompress',
  exclusive: true,
  exclusiveTag: 'Exact KB + Lossless',
  exclusiveBlurb: 'Shrink scanned PDFs under 100 KB, 200 KB or 500 KB, or optimize text PDFs losslessly on-device.',
  related: ['free-pdf-editor', 'free-pdf-password-remover', 'compress-to-200kb', 'compress-to-500kb'],
  help: [
    'Use Compact Scan mode when a portal gives you a strict KB ceiling (such as 100 KB, 200 KB, 500 KB or 1 MB) for Aadhaar, marksheets, certificates or visa scans. HyperCompressor scales DPI and binary-searches JPEG quality locally until the PDF fits inside your byte limit.',
    'Use Lossless Optimize mode when you want to keep 100% selectable vector text and hyperlinks intact using local QPDF stream recompression.'
  ],
  specs: {
    title: 'Which PDF compression mode should you pick?',
    columns: ['PDF Type', 'Recommended Mode', 'What happens'],
    rows: [
      ['Scanned certificate / ID / camera PDF', 'Balanced or Extreme + Target KB', 'Fits strictly under 100 KB, 200 KB or 500 KB cleanly'],
      ['Multi-page text resume / report', 'Lossless Optimize (Keep text)', 'Recompresses internal streams without rasterizing text'],
      ['High-clarity print / visa packet', 'High Quality (500 KB–1 MB)', 'Preserves crisp small print and seals']
    ]
  },
  faq: [
    ['Is this PDF compressor free for unlimited files and pages?','Yes. There are no file limits, watermarks, signup walls or paid HD tiers. Everything runs locally on your own device.'],
    ['Are my marksheets, PAN, Aadhaar or bank PDFs uploaded anywhere?','Never. Both lossless optimization (QPDF WebAssembly) and target-KB compression (PDF.js + Canvas) execute inside your browser tab without uploading your PDF.'],
    ['How do I compress a PDF to under 200 KB or 500 KB?','Keep Compression mode on "Compact scan — Balanced" (or "Extreme" for 5+ page scans), click 200 KB or 500 KB under Quick pick, and click Compress PDF free.'],
    ['What if my PDF asks for a password before compressing?','Use our Free PDF Password Remover first to create an unlocked local copy, then compress it here.']
  ]
};

export const pdfUnlocker = {
  slug: 'free-pdf-password-remover',
  name: 'Free PDF Password Remover',
  title: 'Free PDF Password Remover — Unlock PDF Online, No Upload',
  headline: 'Free PDF password remover.\nUnlock PDFs privately.',
  description: 'Remove password protection and print/copy restrictions from PDFs 100% free in your browser. Ideal for e-Aadhaar, PAN and bank statements—zero server uploads.',
  intro: 'Remove open passwords (using your own password) and print/edit locks from PDF files locally in your browser—keeping original text, links and quality intact.',
  category: 'Upload preparation',
  filterGroup: 'prep',
  keywords: 'free pdf password remover unlock pdf aadhaar pan bank statement decrypt online no upload',
  mode: 'pdfunlock',
  exclusive: true,
  exclusiveTag: 'Local QPDF Decrypt',
  exclusiveBlurb: 'Remove PDF open passwords (with your password) and print/copy locks privately with 100% crisp text.',
  related: ['free-pdf-editor', 'free-pdf-compressor', 'pan-card-photo-resizer', 'compress-to-500kb'],
  help: [
    'Many government and banking portals refuse to accept password-protected PDFs like e-Aadhaar, e-PAN or bank statements. Enter the password you normally use to open the file once, and local QPDF WebAssembly writes a clean, unlocked copy with zero quality loss.',
    'If a PDF opens normally without prompting for a password but blocks printing or copying (owner restrictions), leave the password box blank and click Unlock PDF free. This tool never cracks or brute-forces unknown passwords—your password and document stay strictly on your device.'
  ],
  specs: {
    title: 'Common password-locked PDFs you can unlock locally',
    columns: ['Document type', 'Typical password format', 'After unlocking'],
    rows: [
      ['e-Aadhaar PDF', 'First 4 letters of name (CAPS) + birth year', 'Opens without password for exam & KYC uploads'],
      ['e-PAN PDF', 'Date of birth (DDMMYYYY)', 'Ready for portals that reject encrypted PDFs'],
      ['Bank statement / salary slip', 'Customer ID / DOB format', 'Original selectable text & tables preserved 100%'],
      ['Print / copy-locked PDF', 'Leave password blank', 'Owner restrictions stripped cleanly']
    ]
  },
  faq: [
    ['Is this PDF password remover free and safe for Aadhaar or bank statements?','Yes. It is 100% free and runs QPDF compiled to WebAssembly directly inside your browser—neither your PDF nor your password ever leaves your device.'],
    ['Does unlocking turn my PDF into blurry images?','No. Local QPDF decryption removes the encryption wrapper while preserving 100% of original vector text, fonts, form fields and page resolution.'],
    ['Can this unlock a PDF if I do not know the open password?','No. For security and privacy, PDFs locked with an open password require you to enter the authorized password. Only print/copy owner restrictions can be removed with the password field blank.'],
    ['Can I also reduce the unlocked PDF size afterward?','Yes—download the unlocked copy, then drop it into our Free PDF Compressor to shrink it under 100 KB, 200 KB or 500 KB.']
  ]
};

export function pdfCompressorTool() {
  return `<section class="workspace" id="pc-tool" aria-label="Free PDF compressor">
  <div class="workspace-heading">
    <span class="step-label">01 / YOUR PDF</span>
    <span class="local-label"><span aria-hidden="true">●</span> Stays on your device</span>
  </div>
  <form id="pc-form">
    <div class="drop-zone" id="pc-drop">
      <span class="upload-icon" aria-hidden="true">↥</span>
      <h2>Drop a PDF here</h2>
      <p>PDF documents · up to 50 MB · 100% free &amp; private</p>
      <label class="upload-button" for="pc-file">Choose a PDF</label>
      <input id="pc-file" type="file" accept="application/pdf,.pdf" aria-label="Choose a PDF file">
      <span class="upload-hint">No signup. No watermarks. Processed locally in your browser.</span>
    </div>
    <div id="pc-selected" class="selected-file" hidden>
      <div><strong id="pc-filename"></strong><span id="pc-original-details"></span></div>
      <button type="button" id="pc-remove">Remove</button>
    </div>
    <div id="pc-error" class="error" role="alert" hidden></div>
    <fieldset id="pc-settings">
      <legend class="step-label">02 / COMPRESSION SETTINGS</legend>
      <div class="control-grid">
        <label>Compression mode
          <select id="pc-mode">
            <option value="balanced">Compact scan — Balanced (hits KB limits)</option>
            <option value="extreme">Compact scan — Maximum reduction</option>
            <option value="high">Compact scan — High clarity</option>
            <option value="lossless">Lossless optimize (keeps selectable text)</option>
          </select>
        </label>
        <label>Target max size (optional)
          <span class="input-unit"><input id="pc-target" type="number" min="20" max="50000" step="1" placeholder="Auto"><span>KB</span></span>
        </label>
      </div>
      <div class="quick-sizes" aria-label="Quick PDF size limits">
        <span>Quick pick:</span>
        <button type="button" data-pdf-kb="100">100 KB</button>
        <button type="button" data-pdf-kb="200">200 KB</button>
        <button type="button" data-pdf-kb="300">300 KB</button>
        <button type="button" data-pdf-kb="500">500 KB</button>
        <button type="button" data-pdf-kb="1000">1 MB</button>
        <button type="button" data-pdf-kb="">Auto</button>
      </div>
      <p class="hint">1 KB = 1,000 bytes. Scanned modes re-encode pages as compact JPEGs inside a clean PDF; Lossless mode keeps crisp selectable text.</p>
    </fieldset>
    <button class="primary-button" id="pc-submit" type="submit" disabled>Compress PDF free</button>
    <p id="pc-status" class="status" role="status" aria-live="polite"></p>
  </form>
  <section id="pc-result" class="result" tabindex="-1" hidden aria-label="Compressed PDF ready">
    <div class="workspace-heading">
      <span class="step-label">03 / COMPRESSED PDF READY</span>
      <span aria-hidden="true">✓</span>
    </div>
    <div id="pc-preview-wrap" class="result-preview" hidden>
      <img id="pc-preview" alt="Compressed PDF page 1 preview">
    </div>
    <dl class="result-stats">
      <div><dt>Original</dt><dd id="pc-before-size"></dd></div>
      <div><dt>Compressed</dt><dd id="pc-after-size"></dd></div>
      <div><dt>Saved / Pages</dt><dd><span id="pc-savings"></span> · <span id="pc-pages"></span></dd></div>
    </dl>
    <p id="pc-note" class="hint"></p>
    <a class="primary-button" id="pc-download" download>Download free compressed PDF ↓</a>
  </section>
  <noscript><p class="error">Enable JavaScript to compress PDFs locally in your browser.</p></noscript>
</section>`;
}

export function pdfUnlockerTool() {
  return `<section class="workspace" id="pu-tool" aria-label="Free PDF password remover">
  <div class="workspace-heading">
    <span class="step-label">01 / LOCKED PDF</span>
    <span class="local-label"><span aria-hidden="true">●</span> Stays on your device</span>
  </div>
  <form id="pu-form">
    <div class="drop-zone" id="pu-drop">
      <span class="upload-icon" aria-hidden="true">↥</span>
      <h2>Drop a locked PDF here</h2>
      <p>PDF documents · up to 50 MB · 100% free &amp; local decryption</p>
      <label class="upload-button" for="pu-file">Choose a PDF</label>
      <input id="pu-file" type="file" accept="application/pdf,.pdf" aria-label="Choose a locked PDF file">
      <span class="upload-hint">Neither your PDF nor your password ever leaves your browser.</span>
    </div>
    <div id="pu-selected" class="selected-file" hidden>
      <div><strong id="pu-filename"></strong><span id="pu-original-details"></span></div>
      <button type="button" id="pu-remove">Remove</button>
    </div>
    <div id="pu-error" class="error" role="alert" hidden></div>
    <fieldset id="pu-settings">
      <legend class="step-label">02 / PDF PASSWORD</legend>
      <label for="pu-password">Document password (leave blank if only print/copy restricted)</label>
      <div class="password-row">
        <input id="pu-password" type="password" placeholder="Enter your PDF open password" autocomplete="off">
        <button type="button" id="pu-toggle-pass" class="secondary-button" aria-pressed="false">Show</button>
      </div>
      <p class="hint">Powered locally by QPDF WebAssembly. Original text, links and page layout stay 100% intact.</p>
    </fieldset>
    <button class="primary-button" id="pu-submit" type="submit" disabled>Unlock PDF free</button>
    <p id="pu-status" class="status" role="status" aria-live="polite"></p>
  </form>
  <section id="pu-result" class="result" tabindex="-1" hidden aria-label="Unlocked PDF ready">
    <div class="workspace-heading">
      <span class="step-label">03 / UNLOCKED PDF READY</span>
      <span aria-hidden="true">✓</span>
    </div>
    <dl class="result-stats">
      <div><dt>Original size</dt><dd id="pu-before-size"></dd></div>
      <div><dt>Unlocked size</dt><dd id="pu-after-size"></dd></div>
      <div><dt>Text &amp; quality</dt><dd>100% preserved</dd></div>
    </dl>
    <a class="primary-button" id="pu-download" download>Download unlocked PDF free ↓</a>
  </section>
  <noscript><p class="error">Enable JavaScript to unlock PDFs locally in your browser.</p></noscript>
</section>`;
}
