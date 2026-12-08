export const extraTools=[
{
  slug:'photo-upload-checker',
  name:'Photo upload checker',
  title:'Photo Upload Checker — Verify KB, KiB, Pixels & True File Format',
  headline:'Check your photo.\nKnow what needs fixing.',
  description:'Check if a photo or signature meets minimum KB, maximum KB, exact pixel dimensions and true encoded format before uploading to exam or visa forms.',
  intro:'Inspect your actual image file before submitting. Verify bytes (KB or KiB), exact pixels and true file signature privately.',
  mode:'checker',
  category:'Upload preparation',
  filterGroup:'prep',
  keywords:'verify photo check size kb kib pixels format validator',
  related:['exact-pixel-resizer','compress-to-100kb','nta-document-compressor','ssc-photo-resizer'],
  help:[
    'Enter only the requirements shown on your portal. The checker inspects your real file—including magic bytes so a PNG renamed to .jpg is caught before the portal rejects it.',
    'Passing byte, pixel and format checks confirms technical compliance; still check background colour, face framing, signature clarity and any live-capture rules on the portal.'
  ],
  specs:{
    title:'Why uploads fail even when they look fine',
    columns:['Portal error','Likely hidden cause','How to fix'],
    rows:[
      ['File size too small / too large','Decimal KB (1,000 B) vs binary KiB (1,024 B)','Test with both units here; aim safely inside the range'],
      ['Invalid / corrupt JPG','PNG or WebP file renamed to .jpg','Convert properly with PNG to JPG or WebP to JPG'],
      ['Invalid dimensions','Portrait vs landscape orientation mismatch','Use Exact Pixel Resizer with Crop or Fit']
    ]
  },
  faq:[
    ['Does the Photo Upload Checker modify or upload my file?','No. It reads your file locally in your browser without compressing, altering or uploading it.'],
    ['Why does it offer both KB (1,000 bytes) and KiB (1,024 bytes)?','Windows and many exam servers report KiB (1,024 bytes) while browsers and macOS report decimal KB (1,000 bytes). Checking both keeps your file safely away from boundary rejections.'],
    ['Can it detect a fake .jpg that is actually a PNG?','Yes. It reads the binary file header bytes rather than trusting the filename extension.']
  ]
},
{
  slug:'signature-cropper',
  name:'Signature cropper',
  title:'Signature Cropper Online Free — Trim Paper & Compress to KB',
  headline:'Keep the signature.\nTrim the blank paper.',
  description:'Auto-detect ink and crop blank white paper around your scanned signature without altering pen strokes. Export JPG under 10 KB, 20 KB or 60 KB privately.',
  intro:'Detect dark ink bounds, fine-tune all four margins and export a clean JPG signature under your portal KB limit.',
  mode:'cropper',
  category:'Upload preparation',
  filterGroup:'prep',
  keywords:'crop signature trim paper kb 20kb 10kb exam handwriting',
  related:['compress-to-20kb','compress-to-10kb','ssc-photo-resizer','photo-upload-checker'],
  help:[
    'Photograph or scan your signature on plain white unruled paper in even light. Use "Suggest crop around ink" to frame the handwriting automatically, then fine-tune any slider.',
    'Because cropping removes unused paper before compression, your handwriting stays much sharper when resized to 300 × 80 px or compressed under 20 KB.'
  ],
  specs:{
    title:'Common signature size requirements across portals',
    columns:['Portal / Exam','Dimensions','File size limit'],
    rows:[
      ['SSC (CGL / CHSL / MTS)','4.0 × 2.0 cm','10–20 KB'],
      ['NTA (NEET / JEE / CUET)','Rectangular crop','10–100 KB (4–30 KB JEE)'],
      ['Bangladesh BCS / Teletalk','300 × 80 px','Up to 60 KB'],
      ['PAN Card (NSDL / UTIITSL)','2×4.5 cm / 4.5×2 cm','Up to 50 KB / 60 KB']
    ]
  },
  faq:[
    ['Does this tool alter or redraw my handwriting?','No. It only crops the outer margin of your actual scan/photo and encodes it as JPG; it never generates or alters pen strokes.'],
    ['What if the auto-crop catches a shadow on the edge of the paper?','Lower or raise the Top, Right, Bottom or Left crop percentage sliders until only clean margin remains, then re-preview.'],
    ['How do I resize the cropped signature to exact pixels like 300 × 80?','Download the cropped JPG here, then open it in Exact Pixel Resizer (or your exam tool) using Fit mode so no strokes get cut off.']
  ]
},
{
  slug:'photo-name-date',
  name:'Add name & date to photo',
  title:'Add Name and Date on Photo Online Free — Clean White Strip',
  headline:'A name and date.\nRoom below your photo.',
  description:'Add your name and photograph date (DOP) in a clean white strip below your passport photo without covering the face. Download JPG under any KB limit.',
  intro:'Place a crisp name and photograph date strip beneath your photo without covering your chin or face.',
  mode:'stamp',
  category:'Upload preparation',
  filterGroup:'prep',
  keywords:'name and date on photo dop ssc exam passport strip',
  related:['ssc-photo-resizer','upsc-photo-resizer','exact-pixel-resizer','photo-upload-checker'],
  help:[
    'Only add a name or date of photograph (DOP) when your application notice explicitly asks for it. The strip is appended underneath the photo so your face remains unobstructed.',
    'Adding the strip increases image height. If your portal also requires exact pixel dimensions, open the downloaded JPG in Exact Pixel Resizer with Fit mode and verify readability.'
  ],
  specs:{
    title:'Tips for exam name-and-date photos',
    columns:['Check','Best practice'],
    rows:[
      ['Date accuracy','Enter the real date the photograph was taken—never guess or backdate'],
      ['Text placement','White strip below chin; never over clothing or face'],
      ['Date format','Check notice for DD-MM-YYYY vs YYYY-MM-DD'],
      ['Final KB check','Leave KB blank first to check text sharpness, then compress if needed']
    ]
  },
  faq:[
    ['Does every Indian exam still require name and date on the photo?','No! Many recent SSC and NTA forms moved to plain photos or live webcam capture. Always check your current notification before adding text.'],
    ['Can I choose DD-MM-YYYY format?','Yes. Switch Date display between YYYY-MM-DD and DD-MM-YYYY, or leave the date blank if only a name is required.'],
    ['Will adding the white strip change my photo’s pixel dimensions?','Yes, it adds height for the strip. If your form requires exact pixels (e.g. 413 × 531), resize the combined output afterward using Fit mode.']
  ]
}
];
export function extraTool(p){return `<section class="workspace" id="extra-tool"><p class="step-label">YOUR IMAGE · PRIVATE, IN YOUR BROWSER</p><form id="extra-form"><label class="extra-file">Choose a JPG, PNG or WebP<input id="extra-file" type="file" accept="image/jpeg,image/png,image/webp" required></label><p class="hint">Up to 20 MB, 24 megapixels and 8,000 pixels per side. You can also drop a file on this panel.</p><p id="extra-original" role="status"></p><img id="extra-preview" alt="Original image preview" hidden class="extra-preview"><fieldset id="extra-settings">${p.mode==='checker'?`<div class="control-grid"><label>Minimum file size<input id="check-min" type="number" min="0" step="any" placeholder="No minimum"></label><label>Maximum file size<input id="check-max" type="number" min="0" step="any" placeholder="No maximum"></label><label>Size units<select id="check-unit"><option value="1000">KB · 1,000 bytes</option><option value="1024">KiB · 1,024 bytes</option></select></label><label>Required format<select id="check-format"><option value="">Any supported image</option><option value="image/jpeg">JPG / JPEG</option><option value="image/png">PNG</option><option value="image/webp">WebP</option></select></label><label>Exact width (px)<input id="check-width" type="number" min="1" max="8000" placeholder="Not specified"></label><label>Exact height (px)<input id="check-height" type="number" min="1" max="8000" placeholder="Not specified"></label></div>`:p.mode==='cropper'?`<button type="button" id="auto-crop" class="secondary-button" disabled>Suggest crop around ink</button><p class="hint">Works best with dark ink on plain white paper. Original strokes are preserved.</p><div class="control-grid">${['top','right','bottom','left'].map(x=>`<label>${x[0].toUpperCase()+x.slice(1)} crop (%)<input id="crop-${x}" type="number" min="0" max="99" step="0.1" value="0"></label>`).join('')}</div><p class="hint">Values are percentages removed from each edge. Create a preview to check the crop.</p>`:`<label>Name or label<input id="stamp-name" type="text" maxlength="80" placeholder="Enter the name exactly as required" autocomplete="off"></label><label>Photograph date (optional)<input id="stamp-date" type="date"></label><label>Date display<select id="date-style"><option value="iso">YYYY-MM-DD</option><option value="dmy">DD-MM-YYYY</option></select></label><p class="hint">Enter the real date. The tool does not certify when a photo was taken.</p>`}${p.mode!=='checker'?`<label>Maximum output size (optional KB)<input id="extra-max" type="number" min="1" max="20000" placeholder="No limit"></label><p class="hint">A tight limit may reduce dimensions. Output is JPG on white.</p>`:''}</fieldset><p id="extra-error" class="error" role="alert" hidden></p><button id="extra-submit" class="primary-button" type="submit" disabled>${p.mode==='checker'?'Check my image':'Create preview'}</button><p id="extra-status" class="status" role="status"></p></form><section id="extra-result" tabindex="-1" hidden><h2>${p.mode==='checker'?'Your check results':'Your prepared image'}</h2><div id="extra-report"></div><img id="extra-output" class="extra-preview" alt="Prepared image preview" hidden><a id="extra-download" class="primary-button" hidden download>Download JPG ↓</a></section><noscript><p>Enable JavaScript to use this local image tool.</p></noscript></section><script type="application/json" id="extra-config">${JSON.stringify({mode:p.mode,slug:p.slug})}</script>`;}
