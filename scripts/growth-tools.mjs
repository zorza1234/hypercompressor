const preset = (name,kb,w=0,h=0,min=0) => ({name,kb,w,h,min});

export const growthTools = [
{
  slug:'compress-to-10kb',
  name:'Compress to 10 KB',
  title:'Compress Image to 10 KB Online Free — Signatures & Mini Photos',
  headline:'Tiny file.\nUnder 10 KB.',
  description:'Compress signatures, thumbprints and small ID photos to 10 KB or less free in your browser. Decimal byte verified, no uploads, instant preview.',
  intro:'Shrink signatures and small thumbnails below 10 KB without uploading your personal scans.',
  category:'File-size tools',
  filterGroup:'compress',
  keywords:'10kb signature compress small photo jpg online',
  mode:'target',
  kb:10,
  related:['compress-to-20kb','signature-cropper','ssc-photo-resizer','photo-upload-checker'],
  help:[
    'A 10 KB limit is very strict and works best on tightly cropped signatures or small thumbnail photos. Crop out blank white margins with the Signature Cropper before compressing to 10 KB.',
    'If your portal requires 10–20 KB (minimum 10 KB, maximum 20 KB), use the 20 KB tool with Minimum size set to 10 KB instead of pushing below 10 KB.'
  ],
  specs:{
    title:'How to get a readable image under 10 KB',
    columns:['Step','Why it helps'],
    rows:[
      ['Crop blank paper first','Removing white border pixels saves bytes for actual ink strokes'],
      ['Leave pixel boxes blank if allowed','Letting HyperCompressor scale down gently avoids blocky compression'],
      ['Save as JPG','PNG cannot shrink a photo or scan below 10 KB cleanly']
    ]
  },
  faq:[
    ['Can a full camera photo fit inside 10 KB?','Yes, if Width and Height are left blank so HyperCompressor can reduce pixel dimensions cleanly. However, for faces, 20–50 KB looks much clearer if your form allows it.'],
    ['How do I keep a 10 KB signature sharp enough to read?','Crop the empty paper tightly around the signature first, shoot on bright white paper with dark black ink, and export as JPG.'],
    ['Does 10 KB mean 10,000 bytes or 10,240 bytes?','HyperCompressor enforces 10,000 bytes max so the file passes both 10 KB and 10 KiB server limits.']
  ]
},
{
  slug:'compress-to-30kb',
  name:'Compress to 30 KB',
  title:'Compress Image to 30 KB Online Free — PAN Card & Signatures',
  headline:'Clean and compact.\nUnder 30 KB.',
  description:'Compress photos and signatures to 30 KB or less online free. Ideal for PAN card uploads (UTIITSL), JEE signatures, JAMB and exam portals—no upload required.',
  intro:'Target 30 KB exactly for PAN card photos, exam signatures and strict government forms.',
  category:'File-size tools',
  filterGroup:'compress',
  keywords:'30kb compress pan card signature jee jamb photo',
  mode:'target',
  kb:30,
  related:['pan-card-photo-resizer','compress-to-20kb','compress-to-50kb','signature-cropper'],
  help:[
    '30 KB is a common ceiling for PAN card photos (UTIITSL), JEE Main signatures (up to 30 KB) and Nigerian/Indian portal uploads.',
    'If your form also requires exact pixel dimensions (such as 213 × 213 px for PAN card), enter both pixel dimensions under Resize & quality settings.'
  ],
  specs:{
    title:'Forms that commonly use a 30 KB limit',
    columns:['Portal / Use case','Typical limit','Suggested dimensions'],
    rows:[
      ['PAN Card photo (UTIITSL)','Under 30 KB','213 × 213 px (300 DPI)'],
      ['JEE Main / exam signatures','4–30 KB','Tightly cropped rectangular JPG'],
      ['JAMB / screening photos','15–30 KB','275 × 314 px']
    ]
  },
  faq:[
    ['Can I hit 30 KB while keeping 213 × 213 pixels?','Yes—a 213 × 213 px JPEG portrait normally compresses comfortably under 30 KB at high visual quality.'],
    ['What if my portal requires 10 KB to 30 KB?','Open Resize & quality settings and enter 10 in Minimum size (KB) so you get a warning if the image compresses too far.'],
    ['Are multiple images supported?','Yes, drop up to 20 files at once and download them all under 30 KB as a ZIP.']
  ]
},
{
  slug:'compress-to-500kb',
  name:'Compress to 500 KB',
  title:'Compress Image to 500 KB Online Free — Documents, IDs & Visas',
  headline:'Crisp documents.\nUnder 500 KB.',
  description:'Compress large document scans, certificates, ID cards and high-res photos under 500 KB online free. Batch ZIP download, zero uploads, clear readable text.',
  intro:'Shrink multi-megabyte phone scans, certificates and visa documents under 500 KB while keeping text sharp.',
  category:'File-size tools',
  filterGroup:'compress',
  keywords:'500kb document id scan certificate visa compress',
  mode:'target',
  kb:500,
  related:['compress-to-200kb','compress-to-1mb','passport-photo-resizer','sat-mexico-resizer'],
  help:[
    '500 KB gives plenty of room for full-page document scans, ID cards, mark sheets and high-resolution passport photos without blurring small printed text.',
    'For scanned documents with small text, inspect the Before/After preview at full zoom before downloading.'
  ],
  specs:{
    title:'What fits cleanly under 500 KB',
    columns:['Document type','Typical output dimensions','Clarity'],
    rows:[
      ['ID card / Aadhaar / Passport bio page','1200–1800 px wide','Sharp readable text'],
      ['Academic transcript / certificate scan','1400–2000 px tall','Clear stamps & signatures'],
      ['High-res portrait / product shot','1500–2200 px','Near-original visual quality']
    ]
  },
  faq:[
    ['Will a document scan still be readable at 500 KB?','Yes. A 500 KB JPEG easily holds crisp 1500+ pixel scans with clear text, seals and barcodes.'],
    ['Can I compress a batch of certificates under 500 KB each?','Yes—select up to 20 scans at once and download them together in a ZIP file.'],
    ['Why did a PNG screenshot fail to go under 500 KB?','PNG is lossless; switch Save as to JPG for scanned documents or photos to hit 500 KB effortlessly.']
  ]
},
{
  slug:'compress-to-1mb',
  name:'Compress to 1 MB',
  title:'Compress Image to 1 MB Online Free — High-Resolution JPG & WebP',
  headline:'Full clarity.\nUnder 1 MB.',
  description:'Compress 5–20 MB camera photos and scanned documents to 1 MB (1,000 KB) or less free in your browser. Batch ZIP download, no server uploads.',
  intro:'Reduce heavy camera photos and high-resolution document images under 1 MB with minimal quality loss.',
  category:'File-size tools',
  filterGroup:'compress',
  keywords:'1mb 1000kb compress high resolution photo document',
  mode:'target',
  kb:1000,
  related:['compress-to-500kb','compress-jpeg','unam-photo-resizer','passport-photo-resizer'],
  help:[
    'Modern phone cameras save 4–12 MB photos that exceed 1 MB email, university, job and visa portal caps. Setting 1,000 KB keeps nearly original sharpness while cutting file weight by 70–90%.',
    'You can also drop up to 20 photos at once to shrink an entire folder under 1 MB per image.'
  ],
  specs:{
    title:'1 MB compression guide',
    columns:['Target','Bytes enforced','Ideal for'],
    rows:[
      ['1 MB (1,000 KB)','≤ 1,000,000 bytes','Passes both 1,000 KB and 1,024 KiB limits'],
      ['Print / archive scans','Original pixel resolution','Certificates, property docs, visa uploads'],
      ['Web & portfolio galleries','1600–2400 px','High-DPI photos with fast load times']
    ]
  },
  faq:[
    ['Is 1 MB equal to 1,000 KB or 1,024 KB here?','HyperCompressor targets 1,000,000 bytes (1,000 decimal KB), which safely satisfies both 1,000 KB and 1,024 KiB (1 MiB) upload limits.'],
    ['Will reducing to 1 MB shrink my image pixel resolution?','Usually no—most phone photos fit well under 1 MB purely through JPEG quality optimization without changing pixel dimensions.'],
    ['Are my photos uploaded to the cloud?','Never. All compression happens inside your browser tab.']
  ]
},
{
  slug:'ssc-photo-resizer',
  name:'SSC photo & signature',
  title:'SSC Photo & Signature Resizer — 20–50 KB Photo & 10–20 KB Sign',
  headline:'SSC ready.\nPhoto and signature.',
  description:'Resize and compress SSC CGL, CHSL, GD and MTS photos (20–50 KB) and signatures (10–20 KB) online free. Includes 3.5×4.5 cm pixel preset and minimum KB check.',
  intro:'Prepare SSC application photos and signatures with editable KB ranges and pixel presets in your browser.',
  category:'Application tools',
  filterGroup:'exams',
  keywords:'ssc cgl chsl mts gd photo 20-50kb signature 10-20kb resizer',
  mode:'preset',
  presets:[
    preset('SSC Photo · 20–50 KB (413 × 531)',50,413,531,20),
    preset('SSC Signature · 10–20 KB (4×2 cm ratio)',20,300,150,10),
    preset('SSC Photo · flexible pixels (50 KB)',50,0,0,20)
  ],
  source:'https://ssc.gov.in/',
  related:['signature-cropper','photo-name-date','nta-document-compressor','photo-upload-checker'],
  help:[
    'SSC recruitment forms (CGL, CHSL, MTS, GD, JE) commonly request a 20–50 KB JPG photograph and a 10–20 KB JPG signature (approx. 4.0 × 2.0 cm / 6.0 × 2.0 cm depending on the notice). Always verify your active notification.',
    'Note: newer SSC portals use live webcam/app photo capture during OTR and form submission while still requiring an uploaded signature scan. Never add a name/date strip unless the current notice asks for it.'
  ],
  specs:{
    title:'SSC typical upload limits (verify current ssc.gov.in notice)',
    columns:['Item','File size','Dimensions / Ratio','Format'],
    rows:[
      ['Photograph (when file upload applies)','20–50 KB','3.5 × 4.5 cm (≈ 413 × 531 px @300 DPI)','JPG / JPEG'],
      ['Signature','10–20 KB','4.0 × 2.0 cm or 6.0 × 2.0 cm','JPG / JPEG'],
      ['Live photo capture','Done via portal/app','Plain light background, no cap/glasses','Portal live capture']
    ]
  },
  faq:[
    ['What is the SSC signature file size and pixel size?','SSC notices typically require a horizontal signature scan in JPG format between 10 KB and 20 KB (often 4.0 × 2.0 cm or 6.0 × 2.0 cm). Crop blank paper first with our Signature Cropper so ink strokes stay sharp.'],
    ['Why did my SSC signature fall below 10 KB?','Because blank white paper compresses tightly. Enter 10 in Minimum size (KB) so HyperCompressor warns you, and use a higher-resolution photo or slightly tighter crop.'],
    ['Does SSC still require date on photo?','Recent SSC OTR notices use live capture without a printed date on the saved photo, though older/specific notices can differ. Always check the official notification PDF for your exam cycle.']
  ]
},
{
  slug:'upsc-photo-resizer',
  name:'UPSC photo & signature',
  title:'UPSC Photo & Signature Resizer — 350×350 to 1000×1000 px, 20–300 KB',
  headline:'UPSC application files.\nSized accurately.',
  description:'Resize and compress UPSC CSE, NDA and CDS photos and signatures (350×350 to 1000×1000 px, 20–300 KB) online free. Private browser processing, no uploads.',
  intro:'Match UPSC OTR and application photo, signature and ID document limits privately in your browser.',
  category:'Application tools',
  filterGroup:'exams',
  keywords:'upsc cse nda cds photo 350x350 1000x1000 20-300kb signature',
  mode:'preset',
  presets:[
    preset('UPSC Photo · 500 × 500 (20–300 KB)',250,500,500,20),
    preset('UPSC Signature · 500 × 500 (20–300 KB)',150,500,500,20),
    preset('UPSC Photo · 350 × 350 minimum',200,350,350,20)
  ],
  source:'https://upsc.gov.in/',
  related:['photo-name-date','free-pdf-compressor','signature-cropper','photo-upload-checker'],
  help:[
    'UPSC Civil Services, NDA and CDS notices commonly require JPG images between 20 KB and 300 KB, with pixel dimensions from 350 × 350 px up to 1000 × 1000 px (or 550 × 550 px / specific ratios depending on the cycle).',
    'Recent UPSC CSE notifications also introduced specific name-and-date rules on uploaded photographs—check your exact cycle’s notification and use our Add Name & Date tool if required.'
  ],
  specs:{
    title:'UPSC photo & signature reference limits (confirm current upsc.gov.in notice)',
    columns:['Upload','Pixels','File size','Notes'],
    rows:[
      ['Photograph','350 × 350 to 1000 × 1000 px','20–300 KB','Check whether name + date strip is required'],
      ['Signature','350 × 350 to 1000 × 1000 px','20–300 KB','Black ink on plain white paper'],
      ['Photo ID (image/PDF)','Check portal format','Usually 20–300 KB (PDF for ID)','Use Fit to avoid clipping edges']
    ]
  },
  faq:[
    ['What pixel size should I pick between 350 × 350 and 1000 × 1000 for UPSC?','A square 500 × 500 px or 600 × 600 px image sits comfortably inside the 350–1000 px range and stays crisp between 50 KB and 250 KB.'],
    ['How do I add my name and date of photograph for UPSC?','First prepare your photo with Add Name & Date to Photo, download the JPG, and then resize/verify it here against UPSC’s 20–300 KB and pixel bounds.'],
    ['Should I use Fit or Crop for a UPSC signature?','Always use Fit for signatures so the square 500 × 500 frame adds white space above and below without slicing off your handwriting.']
  ]
},
{
  slug:'pan-card-photo-resizer',
  name:'PAN card photo & sign',
  title:'PAN Card Photo & Signature Resizer — NSDL & UTIITSL 213×213 px',
  headline:'PAN card ready.\nExact pixels and KB.',
  description:'Resize PAN card photos and signatures for NSDL (Protean) and UTIITSL: 213×213 px photo under 30 KB or 50 KB, signature crop & KB limits, free and private.',
  intro:'Prepare PAN card photos (213 × 213 px) and signatures for NSDL / Protean and UTIITSL portals without uploading IDs.',
  category:'Application tools',
  filterGroup:'exams',
  keywords:'pan card nsdl protean utiitsl 213x213 30kb 50kb 60kb photo signature',
  mode:'preset',
  presets:[
    preset('UTIITSL Photo · 213 × 213 (30 KB max)',30,213,213),
    preset('NSDL Photo · 213 × 213 (50 KB max)',50,213,213),
    preset('NSDL Signature · 200 × 100 (50 KB)',50,200,100),
    preset('UTIITSL Signature · 60 KB max',60,400,200)
  ],
  related:['compress-to-30kb','compress-to-50kb','signature-cropper','photo-upload-checker'],
  help:[
    'NSDL (Protean) and UTIITSL PAN application portals use slightly different limits: UTIITSL typically requests a 213 × 213 px colour photo under 30 KB and signature under 60 KB, while NSDL commonly accepts a 3.5 × 2.5 cm (213 × 213 / 300 DPI) photo and 2 × 4.5 cm signature up to 50 KB.',
    'Note: Browser Canvas exports standard RGB JPEGs without custom EXIF DPI metadata tags. Most modern PAN portals check pixel dimensions (213 × 213 px) and byte size (<30 KB or <50 KB) rather than the EXIF DPI header; verify on your portal before final submission.'
  ],
  specs:{
    title:'NSDL (Protean) vs UTIITSL PAN upload specs',
    columns:['Portal','Photo size & pixels','Signature size','Format'],
    rows:[
      ['UTIITSL PAN','213 × 213 px, < 30 KB','< 60 KB (black ink on white)','JPG / JPEG'],
      ['NSDL / Protean PAN','3.5 × 2.5 cm (213 × 213 px), ≤ 50 KB','2 × 4.5 cm, ≤ 50 KB','JPG / JPEG']
    ]
  },
  faq:[
    ['What is the exact PAN card photo size in pixels?','Both UTIITSL and common NSDL upload guides specify 213 × 213 pixels (a 1:1 square or 2.5 × 3.5 cm scan depending on form) in JPG format.'],
    ['Why choose 30 KB for UTIITSL and 50 KB for NSDL?','UTIITSL enforces a stricter 30 KB cap on the photograph, whereas NSDL allows up to 50 KB. Pick the matching preset above.'],
    ['Are my PAN card photos or signatures stored online?','No. Everything runs locally on your device in HTML Canvas—your personal identity photos never leave your browser.']
  ]
},
{
  slug:'passport-photo-resizer',
  name:'Passport & visa photo',
  title:'Passport & Visa Photo Resizer — US 2×2 in (600×600), India, UK, Canada',
  headline:'Passport & visa size.\nWorldwide presets.',
  description:'Resize digital passport and visa photos to US 2×2 inch (600×600 px, ≤240 KB DS-160), India/UK/Schengen 35×45 mm (413×531 px), Canada & Philippines free.',
  intro:'Convert your portrait to exact pixel and KB limits for US DS-160, Indian, UK, Schengen, Canadian and Philippine passport/visa uploads.',
  category:'Application tools',
  filterGroup:'exams',
  keywords:'passport visa ds-160 2x2 inch 600x600 240kb 35x45mm 413x531 us india uk canada philippines',
  mode:'preset',
  presets:[
    preset('US Passport / DS-160 Visa · 600 × 600 (240 KB)',240,600,600),
    preset('India / UK / Schengen · 35×45 mm (413 × 531, 250 KB)',250,413,531,20),
    preset('Canada IRCC / Visa · 420 × 540 (240 KB)',240,420,540,60),
    preset('Philippines Passport / ID · 413 × 531 (200 KB)',200,413,531)
  ],
  related:['free-passport-photo-maker','ai-free-background-remover','exact-pixel-resizer','photo-upload-checker'],
  help:[
    'US State Department (DS-160 / online passport renewal) requires a square 1:1 image from 600 × 600 px to 1200 × 1200 px, under 240 KB in JPG. India, UK, EU/Schengen and many Asian portals use 35 × 45 mm (413 × 531 px at 300 DPI).',
    'Start with a well-lit front-facing photo against a plain white or off-white wall with neutral expression. Use Crop mode (under Resize & quality settings) to fill the frame cleanly without white side bars, and check head centering in the preview.'
  ],
  specs:{
    title:'Digital passport & visa photo standards',
    columns:['Country / Form','Dimensions','File size','Background'],
    rows:[
      ['United States (DS-160 / Passport)','600 × 600 to 1200 × 1200 px (2×2 in)','≤ 240 KB','Plain white / off-white'],
      ['India Passport Seva / Visa','35 × 45 mm (413 × 531 / 630 × 810 px)','20–250 / 300 KB','Plain white'],
      ['United Kingdom / Schengen','35 × 45 mm (min 600 × 750 px for UK online)','50 KB–10 MB (UK)','Plain light grey / cream'],
      ['Canada IRCC Online','Min 420 × 540 px (35 × 45 mm ratio)','60 KB–4 MB','Plain white / light']
    ]
  },
  faq:[
    ['What is the US DS-160 visa photo size in pixels and KB?','The US Department of State DS-160 accepts a square JPEG from 600 × 600 px up to 1200 × 1200 px with a maximum file size of 240 KB.'],
    ['What is 35 × 45 mm in pixels?','At 300 DPI, 35 × 45 mm equals 413 × 531 pixels. Note that the UK online passport portal asks for at least 600 px wide by 750 px tall—you can enter 600 and 750 directly in Width and Height.'],
    ['Does this tool remove or replace my photo background?','No. Take your photo against a plain white or light wall first; HyperCompressor handles accurate resizing, framing and KB compression without altering facial features.']
  ]
},
{
  slug:'teletalk-photo-resizer',
  name:'Teletalk photo & sign',
  title:'Teletalk Photo & Signature Resizer (Bangladesh) — 300×300 & 300×80',
  headline:'Teletalk ready.\n300×300 and 300×80.',
  description:'Resize photos to 300×300 px (max 100 KB) and signatures to 300×80 px (max 60 KB) for Bangladesh Teletalk govt jobs, All Jobs, NTRCA, Primary & Bank forms.',
  intro:'One-click presets for Bangladesh Teletalk government job portals: 300 × 300 px photos and 300 × 80 px signatures.',
  category:'Application tools',
  filterGroup:'exams',
  keywords:'teletalk bangladesh alljobs ntrca primary bank 300x300 300x80 100kb 60kb',
  mode:'preset',
  presets:[
    preset('Teletalk Photo · 300 × 300 (100 KB max)',100,300,300),
    preset('Teletalk Signature · 300 × 80 (60 KB max)',60,300,80)
  ],
  related:['bpsc-photo-resizer','signature-cropper','photo-upload-checker','compress-to-100kb'],
  help:[
    'Almost all Bangladesh government recruitment portals powered by Teletalk (BCS, NTRCA, Primary Assistant Teacher, Ministry jobs, All Jobs Teletalk) require a 300 × 300 px JPG photo under 100 KB and a 300 × 80 px JPG signature under 60 KB.',
    'For the signature, trim extra blank white paper first in the Signature Cropper, then choose Fit in this tool so your signature stays crisp and unclipped.'
  ],
  specs:{
    title:'Bangladesh Teletalk All Jobs standard specifications',
    columns:['Upload','Exact pixels','Maximum size','Format'],
    rows:[
      ['Applicant Photo','300 × 300 px','100 KB','JPG / JPEG'],
      ['Applicant Signature','300 × 80 px','60 KB','JPG / JPEG']
    ]
  },
  faq:[
    ['Why does Teletalk reject my photo if it is 301 × 300 px?','Teletalk validators check exact pixel dimensions strictly. HyperCompressor locks exact 300 × 300 and 300 × 80 dimensions so the output matches to the exact pixel.'],
    ['Can I use Crop mode for the 300 × 300 photo?','Yes—under Resize & quality settings, switch Fit inside the frame to Crop if you want your rectangular portrait to fill the entire 300 × 300 square without white side borders.'],
    ['Is this free for unlimited Teletalk job applications?','Yes, 100% free with no limits, watermarks or server uploads.']
  ]
},
{
  slug:'webp-to-jpg',
  name:'WebP to JPG',
  title:'WebP to JPG Converter Online Free — Batch Convert, No Upload',
  headline:'Turn WebP\ninto universal JPG.',
  description:'Convert WebP images to JPG online free in your browser. Batch-convert up to 20 WebP files into a ZIP, fill transparency with white and set optional KB limits.',
  intro:'Convert modern WebP downloads into standard JPG files that every app, exam portal and editor accepts.',
  category:'Everyday tools',
  filterGroup:'resize',
  keywords:'webp to jpg jpeg converter batch online free',
  mode:'convert',
  defaultFormat:'image/jpeg',
  related:['png-to-jpg','jpg-to-png','compress-jpeg','compress-to-100kb'],
  help:[
    'Many websites save images in .webp format, which older exam portals, Microsoft Office templates and print shops reject. HyperCompressor converts WebP straight to standard JPG locally in your browser.',
    'Transparent WebP backgrounds are automatically filled with white (#FFFFFF), and you can set a maximum KB target or resize dimensions in the same step.'
  ],
  specs:{
    title:'WebP vs JPG compatibility',
    columns:['Feature','WebP','JPG'],
    rows:[
      ['Web browser support','Modern browsers','Universal (every device & app)'],
      ['Government & job portals','Often rejected','Accepted universally'],
      ['Batch conversion','Up to 20 files at once here','Individual or ZIP download']
    ]
  },
  faq:[
    ['Can I convert multiple WebP images to JPG at once?','Yes. Drop or select up to 20 WebP files and download all converted JPGs in one ZIP archive.'],
    ['Does converting WebP to JPG reduce image quality?','At the default 85%–90% quality, visual loss is minimal. Raise the Quality slider to 92–95% under Resize & quality settings for near-lossless conversion.'],
    ['Are my WebP files uploaded to convert?','No—decoding and JPEG encoding happen locally inside your browser.']
  ]
},
{
  slug:'jpg-to-png',
  name:'JPG to PNG',
  title:'JPG to PNG Converter Online Free — Lossless Export, No Upload',
  headline:'Convert JPG\nto lossless PNG.',
  description:'Convert JPG or WebP photos to lossless PNG files free in your browser. Batch-convert up to 20 images, resize exact pixels and download privately with zero uploads.',
  intro:'Export crisp lossless PNG files from JPG or WebP images directly in your browser without watermarks.',
  category:'Everyday tools',
  filterGroup:'resize',
  keywords:'jpg jpeg to png converter lossless batch free',
  mode:'convert',
  defaultFormat:'image/png',
  related:['png-to-jpg','webp-to-jpg','exact-pixel-resizer','compress-jpeg'],
  help:[
    'Converting JPG to PNG creates a genuinely PNG-encoded file (not a renamed extension) so portals or design tools requiring PNG accept it without errors.',
    'Because PNG is lossless, file size is usually larger than the source JPG and the quality slider is disabled. Enter exact pixel dimensions if you want to scale down the PNG file size.'
  ],
  specs:{
    title:'When to convert JPG to PNG',
    columns:['Situation','Recommended format','Why'],
    rows:[
      ['App or portal explicitly requires .png','PNG','True binary PNG signature'],
      ['Adding further edits without re-compression loss','PNG','Lossless re-saves'],
      ['Reducing photo KB for forms','JPG','Much smaller file sizes']
    ]
  },
  faq:[
    ['Why is the PNG file larger than my original JPG?','PNG uses lossless compression, storing exact pixel values rather than discarding detail like JPEG. To shrink a PNG’s bytes, resize its pixel dimensions or keep JPG when allowed.'],
    ['Does converting JPG to PNG automatically remove the background?','No—JPG has no transparency layer, so the converted PNG keeps the existing background as solid pixels.'],
    ['Can I batch-convert multiple JPGs to PNG?','Yes—select up to 20 JPG files at once and download them together as a ZIP archive.']
  ]
}
];
