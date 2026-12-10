export const safeZoneChecker = {
  slug: 'reels-shorts-tiktok-safe-zone-checker',
  name: 'Reels / Shorts / TikTok Safe-Zone Checker',
  title: 'Free Reels, Shorts & TikTok Safe-Zone Checker (2026 UI Overlay & PNG)',
  headline: 'Reels, Shorts & TikTok\nsafe-zone checker.',
  description: '100% free client-side 9:16 safe-zone checker for Instagram Reels, YouTube Shorts and TikTok. Preview UI overlays, test draggable text collisions and download transparent 1080×1920 PNG templates.',
  intro: 'Check where UI icons, captions and 3:4 profile crops overlap your vertical videos or covers—with real-time text collision detection and transparent 1080×1920 PNG templates.',
  category: 'Upload prep & social',
  filterGroup: 'prep',
  keywords: 'reels safe zone checker youtube shorts safe area tiktok safe zone overlay 1080x1920 transparent png template 2026 caption overlap',
  mode: 'safezone',
  exclusive: true,
  exclusiveTag: '2026 UI · Video · PNG Export',
  exclusiveBlurb: 'Preview Instagram Reels, YouTube Shorts & TikTok UI overlays on videos/photos, test text collisions and export 1080×1920 templates.',
  related: ['ai-free-background-remover', 'whatsapp-dp-maker', 'free-pdf-editor', 'exact-pixel-resizer'],
  help: [
    'Every vertical platform overlays buttons, creator handles, captions and navigation tabs over different parts of a 1080×1920 frame. Putting hooks or burned-in subtitles too close to an edge makes viewers miss words behind Like, Comment, Share or expanded “…more” captions.',
    'Drop an image or MP4/WebM/MOV video (nothing is uploaded—your media loads via local Object URL), switch between Organic, Strict/Ad, Reels 3:4 Grid Crop and Universal cross-platform safe bounds, test your subtitles with draggable text boxes, and export either a transparent 1080×1920 guide PNG for CapCut/Premiere/Canva or a full preview snapshot.'
  ],
  specs: {
    title: '2026 9:16 safe-zone reference margins (1080 × 1920 px canvas)',
    columns: ['Platform & mode', 'Top margin', 'Bottom margin', 'Left / Right margins', 'Safe center size'],
    rows: [
      ['Instagram Reels · Organic', '210 px', '440 px', '35 px / 120 px', '925 × 1270 px'],
      ['Instagram Reels · Strict / Ad', '269 px (14%)', '672 px (35%)', '65 px / 65 px', '950 × 979 px'],
      ['YouTube Shorts · Organic', '288 px', '380 px', '60 px / 120 px', '900 × 1252 px'],
      ['YouTube Shorts · Strict / Ad', '288 px', '672 px', '48 px / 192 px', '840 × 960 px'],
      ['TikTok · Organic', '150 px', '320 px', '60 px / 120 px', '900 × 1450 px'],
      ['TikTok · Strict / Spark Ad', '240 px', '660 px', '120 px / 180 px', '780 × 1020 px'],
      ['Universal (All 3 · Organic)', '288 px', '440 px', '60 px / 120 px', '900 × 1192 px'],
      ['Universal (All 3 · Strict)', '288 px', '672 px', '120 px / 192 px', '768 × 960 px']
    ]
  },
  faq: [
    ['Are my videos or drafts uploaded to any server?','No. Videos (MP4, WebM, MOV) and images (PNG, JPG, WebP) load strictly inside your browser using URL.createObjectURL and HTML Canvas. Nothing leaves your device.'],
    ['What is the Universal (All 3 Platforms) mode?','Universal computes the strictest combined intersection across Instagram Reels, YouTube Shorts and TikTok at the same time—giving you a single safe box if you cross-post one edit to all three platforms.'],
    ['Why does Instagram Reels have a 3:4 Profile Grid Crop toggle?','Reels play at 9:16 (1080×1920) in the feed, but Instagram displays covers on your profile grid in a 3:4 (1080×1440) crop—trimming 240px from the top and 240px from the bottom. Toggling it lets you verify cover titles stay visible on your profile.'],
    ['How do I use the downloaded Transparent 1080×1920 PNG Template in CapCut or Premiere?','Click Download Transparent 1080×1920 PNG Template, drag the downloaded PNG onto the top video track above your timeline at 1080×1920 sequence settings, align your subtitles and hooks inside the green boundary, and mute or delete the guide track before final export.']
  ]
};

export function safeZoneTool() {
  return `<section class="workspace sz-workspace" id="sz-tool" aria-label="Reels, Shorts and TikTok safe-zone checker">
  <div class="workspace-heading">
    <span class="step-label">01 / 9:16 SAFE-ZONE STUDIO</span>
    <span class="local-label"><span aria-hidden="true">●</span> 100% Local · Zero Uploads</span>
  </div>

  <div class="sz-layout">
    <div class="sz-preview-col">
      <div class="sz-stage-sticky">
        <div class="sz-phone-bezel">
          <div class="sz-phone-screen" id="sz-phone-screen">
            <div class="sz-media-layer" id="sz-media-layer">
              <canvas id="sz-sample-canvas" aria-label="Interactive 9:16 sample framing canvas"></canvas>
              <img id="sz-img" alt="Uploaded 9:16 preview" hidden>
              <video id="sz-video" playsinline loop preload="metadata" hidden></video>
            </div>
            <div class="sz-mask-layer" id="sz-mask-layer"></div>
            <div class="sz-ui-layer" id="sz-ui-layer"></div>
            <div class="sz-text-layer" id="sz-text-layer"></div>
          </div>
        </div>

        <div id="sz-video-bar" class="sz-video-bar" hidden>
          <div class="sz-video-row">
            <button type="button" class="secondary-button sz-mini" id="sz-play-btn">Play</button>
            <input type="range" id="sz-seek" min="0" max="10" step="0.05" value="0" aria-label="Video timeline scrubber">
            <span id="sz-time-label" class="sz-time">0:00 / 0:00</span>
            <button type="button" class="secondary-button sz-mini" id="sz-mute-btn">Unmute</button>
          </div>
          <button type="button" class="secondary-button sz-snap-btn" id="sz-frame-snap">Snapshot Current Frame (PNG)</button>
        </div>

        <div id="sz-collision-status" class="sz-collision-banner is-neutral" role="status" aria-live="polite">
          Collision detector active · Click “Add Test Text” to drop a subtitle or hook box.
        </div>
        <p id="sz-margin-readout" class="sz-readout"></p>
      </div>
    </div>

    <div class="sz-controls-col">
      <div class="sz-mobile-tabs" role="tablist" aria-label="Control sections">
        <button type="button" class="filter-chip is-active" data-sz-tab="platform" aria-pressed="true">Platform</button>
        <button type="button" class="filter-chip" data-sz-tab="media" aria-pressed="false">Media</button>
        <button type="button" class="filter-chip" data-sz-tab="overlay" aria-pressed="false">Overlay &amp; Text</button>
        <button type="button" class="filter-chip" data-sz-tab="export" aria-pressed="false">Export</button>
      </div>

      <section class="sz-panel" data-sz-panel="media">
        <span class="step-label">MEDIA INPUT · PHOTO OR VIDEO</span>
        <div class="drop-zone sz-drop" id="sz-drop">
          <span class="upload-icon sz-upload-ico" aria-hidden="true">↥</span>
          <h2>Drop video or image (or Ctrl+V)</h2>
          <p>MP4, WebM, MOV · PNG, JPG, WebP</p>
          <label class="upload-button" for="sz-file">Choose media</label>
          <input id="sz-file" type="file" accept="image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime,.mov,.mp4,.webm" aria-label="Choose video or image">
          <span class="upload-hint">Privacy: files stay on your device via local Object URLs—never uploaded.</span>
        </div>

        <div id="sz-selected-bar" class="sz-selected-bar" hidden>
          <span id="sz-selected-info"></span>
          <button type="button" id="sz-reset-sample" class="secondary-button sz-mini">Use sample</button>
        </div>

        <div id="sz-ratio-controls" class="sz-ratio-controls" hidden>
          <div class="sz-ratio-head">
            <span id="sz-aspect-badge" class="sz-aspect-badge">Exact 9:16</span>
            <button type="button" id="sz-center-pan" class="secondary-button sz-mini">Center</button>
          </div>
          <div class="sz-seg" role="group" aria-label="Media aspect fit mode">
            <button type="button" class="filter-chip" data-sz-fit="fit" aria-pressed="false">Fit (Letterbox)</button>
            <button type="button" class="filter-chip is-active" data-sz-fit="fill" aria-pressed="true">Fill (Crop to 9:16)</button>
          </div>
          <p id="sz-drag-hint" class="hint" hidden style="margin:6px 0 0">Drag directly on the preview image/video to reposition inside 9:16.</p>
        </div>
        <div id="sz-error" class="error" role="alert" hidden></div>
      </section>

      <section class="sz-panel is-tab-open" data-sz-panel="platform">
        <span class="step-label">PLATFORM &amp; 2026 SAFE MARGINS</span>
        <div class="sz-platform-grid" role="group" aria-label="Select platform">
          <button type="button" class="filter-chip is-active" data-sz-platform="reels" aria-pressed="true">Instagram Reels</button>
          <button type="button" class="filter-chip" data-sz-platform="shorts" aria-pressed="false">YouTube Shorts</button>
          <button type="button" class="filter-chip" data-sz-platform="tiktok" aria-pressed="false">TikTok</button>
          <button type="button" class="filter-chip" data-sz-platform="universal" aria-pressed="false">Universal (All 3)</button>
        </div>

        <div class="sz-sub-row">
          <span class="field-label" style="margin-bottom:6px">Margin strictness</span>
          <div class="sz-seg" role="group" aria-label="Safe zone mode">
            <button type="button" class="filter-chip is-active" data-sz-mode="organic" aria-pressed="true">Organic Mode</button>
            <button type="button" class="filter-chip" id="sz-strict-btn" data-sz-mode="strict" aria-pressed="false">Strict / Ad Mode</button>
          </div>
        </div>

        <div id="sz-reels-grid-wrap" class="sz-check-wrap">
          <label class="checkbox-label" style="padding-top:10px">
            <input type="checkbox" id="sz-reels-grid">
            <span>Profile Grid 3:4 Crop Preview <small>(1080×1440 · shades top &amp; bottom 240px)</small></span>
          </label>
        </div>
      </section>

      <section class="sz-panel" data-sz-panel="overlay">
        <span class="step-label">OVERLAY, CAPTION &amp; SAFE-TEXT TESTER</span>
        <div class="sz-seg" role="group" aria-label="Overlay display mode">
          <button type="button" class="filter-chip" data-sz-overlay="ui" aria-pressed="false">Realistic UI</button>
          <button type="button" class="filter-chip" data-sz-overlay="mask" aria-pressed="false">Danger Mask</button>
          <button type="button" class="filter-chip is-active" data-sz-overlay="both" aria-pressed="true">Both Combined</button>
        </div>

        <label class="quality-label" for="sz-opacity" style="margin-top:12px">Overlay opacity<output id="sz-opacity-val">85%</output></label>
        <input id="sz-opacity" type="range" min="0" max="100" value="85">

        <div class="sz-sub-row">
          <span class="field-label" style="margin-bottom:6px">Live caption length simulator</span>
          <div class="sz-seg" role="group" aria-label="Caption length">
            <button type="button" class="filter-chip is-active" data-sz-caption="short" aria-pressed="true">Short (1 line)</button>
            <button type="button" class="filter-chip" data-sz-caption="long" aria-pressed="false">Long (3+ lines / …more)</button>
          </div>
        </div>

        <div class="sz-text-tools">
          <button type="button" class="secondary-button sz-add-btn" id="sz-add-text">+ Add Test Text</button>
          <div id="sz-text-inspector" class="sz-text-inspector" hidden>
            <div class="sz-insp-row">
              <label>Box text<input id="sz-box-text" type="text" placeholder="Type hook or subtitle…"></label>
            </div>
            <div class="sz-insp-grid">
              <label>Font size<input id="sz-box-size" type="number" min="20" max="110" step="2" value="48"></label>
              <label>Backdrop
                <select id="sz-box-bg">
                  <option value="rgba(19, 93, 102, 0.88)">Site Teal</option>
                  <option value="rgba(20, 23, 25, 0.82)">Dark Pill</option>
                  <option value="rgba(200, 100, 40, 0.9)">Amber Pill</option>
                  <option value="transparent">Transparent</option>
                </select>
              </label>
              <button type="button" id="sz-box-del" class="secondary-button sz-mini check-fail">Delete box</button>
            </div>
          </div>
        </div>
      </section>

      <section class="sz-panel" data-sz-panel="export">
        <span class="step-label">ONE-CLICK 1080×1920 EXPORTS</span>
        <div class="sz-export-stack">
          <button type="button" class="primary-button" id="sz-dl-template">Download Transparent 1080×1920 PNG Template</button>
          <button type="button" class="secondary-button sz-export-sec" id="sz-dl-preview">Download Preview Snapshot (with UI overlay)</button>
        </div>
        <p id="sz-status" class="status" role="status" aria-live="polite"></p>
      </section>
    </div>
  </div>
</section>`;
}
