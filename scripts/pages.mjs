const preset = (name,kb,w=0,h=0,min=0) => ({name,kb,w,h,min});

const kbSpecs = kb => ({
  title: `When portals ask for ${kb} KB or less`,
  columns: ['Upload type', 'Typical limit', 'Recommended tool'],
  rows: [
    ['Signature scan', '10–30 KB', 'Signature cropper or 20 KB compressor'],
    ['Passport / exam photo', '20–100 KB', '50 KB or 100 KB target with JPG output'],
    ['Postcard / ID scan', '100–500 KB', '100 KB, 200 KB or 500 KB compressor'],
    ['High-detail document', '500 KB–1 MB', '500 KB or 1 MB compressor']
  ]
});

export const pages = [
{
  slug:'',
  name:'Image compressor',
  title:'Free Image Compressor & Exam Photo Resizer — Exact KB, No Upload',
  headline:'Compress images.\nKeep things simple.',
  description:'Compress JPG, PNG and WebP images to an exact KB limit, resize to exact pixels or convert formats free in your browser. Batch ZIP download, zero uploads.',
  intro:'A smaller photo for your application. A lighter image for your website. Batch-compress up to 20 images privately in your browser.',
  category:'Everyday tools',
  filterGroup:'compress',
  mode:'compress',
  help:[
    'Start with your original image. Choose JPG for photos and application forms, WebP for faster websites, or PNG when you need lossless transparency.',
    'Drop up to 20 images at once to compress a batch and download them together as a ZIP, or set an exact KB limit and pixel frame for a single form upload.'
  ],
  specs:{
    title:'Popular size limits & quick starting points',
    columns:['Goal','Target size','Dimensions','Best format'],
    rows:[
      ['Exam signature','10–30 KB','300 × 80 or 140 × 60 px','JPG'],
      ['Application / SSC / BCS photo','20–100 KB','300 × 300 or 413 × 531 px','JPG'],
      ['US / India / UK passport photo','200–250 KB','600 × 600 or 413 × 531 px','JPG'],
      ['Website hero / product photo','80–200 KB','1200–1600 px wide','WebP or JPG']
    ]
  },
  faq:[
    ['Are my photos uploaded to a server?','No. HyperCompressor runs entirely inside your browser using HTML Canvas. Your images and filenames never leave your device.'],
    ['Can I compress multiple images at once?','Yes. Select, drop or paste up to 20 JPG, PNG or WebP images at once. Single images show a before-and-after comparison; batches include a one-click ZIP download.'],
    ['How does HyperCompressor reach an exact KB limit?','It binary-searches JPG or WebP quality first using 1 KB = 1,000 bytes so your file fits both decimal and binary portal limits. Only if quality alone cannot reach the target (and exact pixels were not locked) does it step down dimensions.'],
    ['Which tool should I pick for government or exam portals?','Use the dedicated presets for NTA/NEET, SSC, UPSC, PAN Card, Passport, Bangladesh BCS/Teletalk, Nepal Lok Sewa, Mexico SAT/UNAM, Nigeria JAMB or Brazil gov.br—then verify the circular instructions.']
  ]
},
{
  slug:'compress-jpeg',
  name:'Compress JPEG',
  title:'Compress JPEG Online Free — Reduce JPG to Exact KB, No Upload',
  headline:'Smaller JPEGs.\nStill your photo.',
  description:'Compress JPEG and JPG files online free in your browser. Batch up to 20 photos, target an exact KB size (20, 50, 100, 200 KB) and compare before/after privately.',
  intro:'Shrink camera photos and JPG scans to an exact KB target or quality level without uploading files to any server.',
  category:'Everyday tools',
  filterGroup:'compress',
  keywords:'jpg compressor jpeg reduce size batch zip',
  mode:'compress',
  related:['compress-to-100kb','compress-to-50kb','exact-pixel-resizer','png-to-jpg'],
  help:[
    'JPEG works best for photographs, portraits and scanned documents. Adjusting quality strips imperceptible detail first; compare the before-and-after preview before saving.',
    'With no size limit or resize settings, HyperCompressor keeps your original JPEG if re-encoding would make it larger. Add a KB limit to automatically binary-search the highest quality that still fits.'
  ],
  specs:{
    title:'Recommended JPEG settings by use case',
    columns:['Use case','Suggested quality','Typical file size'],
    rows:[
      ['Tight exam / job portal upload','65–82% (or exact KB limit)','20–100 KB'],
      ['Email attachments & documents','75–85%','100–500 KB'],
      ['Blog & e-commerce product photos','80–88%','60–180 KB'],
      ['High-resolution archive sharing','88–92%','500 KB–1 MB']
    ]
  },
  faq:[
    ['How do I compress a JPEG without losing visible quality?','Leave the target KB blank and set Quality between 80% and 88%, or set your maximum KB limit so the compressor picks the highest possible quality under that cap.'],
    ['Can I batch-compress multiple JPEGs into a ZIP?','Yes. Drop or select up to 20 JPG files at once, click Create images, and download them individually or together in one ZIP archive.'],
    ['Why did my compressed JPG stay the same size?','If your original JPEG is already smaller than the target KB or more compact than re-encoding at your chosen quality, HyperCompressor keeps the smaller file instead of inflating it.'],
    ['Does JPEG compression keep transparent backgrounds?','No. The JPEG format does not support transparency, so transparent pixels from PNG or WebP inputs are filled with clean white.']
  ]
},
...[
  {
    kb:20,
    title:'Compress Image to 20 KB Online Free — Signatures & ID Photos',
    desc:'Compress JPG, PNG or WebP images to 20 KB or less free in your browser. Ideal for exam signatures, SSC/UPSC thumbnails and tight upload limits.',
    use:'Signatures, thumbprints and tight portal photo limits (10–20 KB)',
    rel:['compress-to-10kb','compress-to-30kb','signature-cropper','ssc-photo-resizer'],
    faq:[
      ['How do I compress a photo or signature to under 20 KB cleanly?','Crop out empty white margins first with the Signature Cropper, then compress to 20 KB in JPG format. Removing blank border pixels preserves sharper handwriting.'],
      ['Why is 20 KB hard for a large camera photo?','A 12-megapixel photo has too many pixels to fit inside 20,000 bytes cleanly. Leaving Width and Height blank lets HyperCompressor scale down dimensions after lowering quality so it hits 20 KB.'],
      ['What if my portal needs 10 KB to 20 KB (minimum + maximum)?','Open Resize & quality settings and enter 10 in Minimum size (KB). HyperCompressor will warn you if the output drops below 10 KB.']
    ]
  },
  {
    kb:50,
    title:'Compress Image to 50 KB Online Free — Exam & Job Portals',
    desc:'Compress JPG, PNG and WebP images to 50 KB or under free. Built for SSC, passport, job applications and government forms with instant before/after preview.',
    use:'SSC photos, passport uploads, PAN card photos and standard portal forms (20–50 KB)',
    rel:['compress-to-20kb','compress-to-100kb','ssc-photo-resizer','pan-card-photo-resizer'],
    faq:[
      ['Is 50 KB measured as 50,000 bytes or 51,200 bytes?','HyperCompressor targets 50,000 bytes (50 × 1,000), which is strictly under both 50,000 bytes and 50 KiB (51,200 bytes) so your upload passes either portal check.'],
      ['Can I keep exact pixel dimensions like 300 × 300 at 50 KB?','Yes. Open Resize & quality settings, enter 300 width and 300 height, and compress. If 50 KB is impossible at an unusually large pixel frame, you will see a clear conflict error.'],
      ['Does this work for PNG files?','PNG is lossless, so a photo PNG often cannot shrink to 50 KB without resizing. Choose JPG (the default here) for photos under 50 KB.']
    ]
  },
  {
    kb:100,
    title:'Compress Image to 100 KB Online Free — Photos & Documents',
    desc:'Reduce JPG, PNG or WebP images under 100 KB free in your browser. Ideal for BCS/Teletalk, university forms, resumes and web images with zero uploads.',
    use:'BCS/Teletalk photos, Lok Sewa forms, college applications and web thumbnails',
    rel:['compress-to-50kb','compress-to-200kb','bpsc-photo-resizer','photo-upload-checker'],
    faq:[
      ['What pixel dimensions fit nicely under 100 KB?','Standard portrait sizes like 300 × 300 px, 413 × 531 px (3.5 × 4.5 cm) or 800 px wide photos fit comfortably under 100 KB at high JPEG quality (80–90%).'],
      ['Can I convert a PNG screenshot to a 100 KB JPG at the same time?','Yes. Upload a PNG or WebP file and leave Save as set to JPG. Transparent backgrounds become solid white automatically.'],
      ['Can I batch-compress multiple photos to 100 KB?','Yes. Drop up to 20 images at once and download them all under 100 KB each in a single ZIP file.']
    ]
  },
  {
    kb:200,
    title:'Compress Image to 200 KB Online Free — NEET, Visa & Scans',
    desc:'Compress photos and document scans under 200 KB free without uploading. Great for NEET, UPSC, DS-160 visa photos (under 240 KB) and high-clarity forms.',
    use:'NEET/NTA photos, UPSC uploads, passport scans and crisp web hero images',
    rel:['compress-to-100kb','compress-to-500kb','nta-document-compressor','passport-photo-resizer'],
    faq:[
      ['Will a 200 KB photo still look sharp for official review?','Yes. For passport-sized or 600 × 600 to 1200 px portraits, 200 KB in JPEG preserves crisp facial detail, hair and readable document text.'],
      ['Can I use this for a 240 KB US visa / DS-160 photo?','Yes—set Maximum file size to 240 KB (or use the dedicated Passport & Visa Photo Resizer with the 600 × 600 px US preset).'],
      ['Why did my PNG output fail to hit 200 KB?','PNG uses lossless compression and cannot trade quality for fewer bytes. Switch Save as to JPG or WebP, or reduce pixel dimensions.']
    ]
  }
].map(item=>({
  slug:`compress-to-${item.kb}kb`,
  name:`Compress to ${item.kb} KB`,
  title:item.title,
  headline:`Your image.\nUnder ${item.kb} KB.`,
  description:item.desc,
  intro:`Hit a strict ${item.kb} KB upload limit with a measured byte-verified result, ready in seconds.`,
  category:'File-size tools',
  filterGroup:'compress',
  keywords:`compress under ${item.kb}kb target size kb limit`,
  mode:'target',
  kb:item.kb,
  related:item.rel,
  help:[
    `Best suited for: ${item.use}. Start with a sharp, well-lit original so compression preserves facial features and handwriting.`,
    `The tool measures the encoded file in decimal bytes (1 KB = 1,000 bytes) so it passes portals counting either 1,000 or 1,024 bytes per KB. Quality is reduced first; dimensions scale down only if needed and only when exact pixels are not locked.`
  ],
  specs:kbSpecs(item.kb),
  faq:item.faq
})),
{
  slug:'png-to-jpg',
  name:'PNG to JPG',
  title:'PNG to JPG Converter Online Free — White Background, No Upload',
  headline:'From PNG\nto ready-to-use JPG.',
  description:'Convert PNG images to JPG online free with a clean white background for transparent areas. Batch-convert up to 20 PNGs, set a KB limit and download privately.',
  intro:'Turn screenshots and transparent PNGs into widely accepted JPG files with clean white backgrounds.',
  category:'Everyday tools',
  filterGroup:'resize',
  keywords:'convert png to jpeg jpg white background batch',
  mode:'convert',
  defaultFormat:'image/jpeg',
  related:['jpg-to-png','webp-to-jpg','compress-jpeg','compress-to-100kb'],
  help:[
    'JPG does not support transparency. HyperCompressor fills transparent areas with clean #FFFFFF white before encoding so signatures and cutouts never turn black.',
    'You can also set a maximum KB limit or pixel dimensions while converting—useful when an application portal rejects PNG files and caps JPG uploads at 50 KB or 100 KB.'
  ],
  specs:{
    title:'PNG vs JPG: quick comparison',
    columns:['Property','PNG','JPG'],
    rows:[
      ['Compression','Lossless (larger files for photos)','Lossy (much smaller for photos)'],
      ['Transparency','Supported (alpha channel)','Filled with white background here'],
      ['Exam / gov portals','Often rejected for photos','Accepted almost everywhere'],
      ['Best for','Logos, UI icons, crisp diagrams','Photographs, scans, signatures']
    ]
  },
  faq:[
    ['Why did my PNG to JPG file become transparent-free white?','JPEG does not support alpha transparency. Filling transparent pixels with white prevents dark/black artifacts and matches white form backgrounds.'],
    ['Can I convert multiple PNG files to JPG at once?','Yes. Drop up to 20 PNG files, convert them all locally in your browser, and download them individually or as a ZIP.'],
    ['Why shouldn’t I just rename .png to .jpg?','Renaming a filename extension does not re-encode the image bytes. Application portals inspect file headers and reject renamed PNGs.']
  ]
},
{
  slug:'exact-pixel-resizer',
  name:'Resize to exact pixels',
  title:'Image Resizer — Resize Photos to Exact Pixels, cm, mm & Inches',
  headline:'The right width.\nThe right height.',
  description:'Resize images to exact pixel dimensions online, or convert cm, mm and inches at 200/300 DPI. Fit, crop or stretch with optional KB limit—free and private.',
  intro:'Enter exact pixel dimensions—or convert cm, mm and inches to pixels—while optionally capping KB file size.',
  category:'Everyday tools',
  filterGroup:'resize',
  keywords:'resize pixels width height cm mm inches dpi',
  mode:'resize',
  related:['passport-photo-resizer','compress-jpeg','signature-cropper','photo-upload-checker'],
  help:[
    'Pixels measure width and height; KB measures file storage size. Many forms enforce both, so open the result preview to verify both numbers before submitting.',
    'Choose Fit to keep the entire image inside a white frame, Crop to fill the frame edge-to-edge, or Stretch only when an exact non-proportional warp is acceptable. Use the built-in cm/mm/inch converter under Resize & quality settings when your circular gives physical units.'
  ],
  specs:{
    title:'Common pixel dimensions & physical equivalents (300 DPI)',
    columns:['Preset','Pixels (W × H)','Physical size (@300 DPI)'],
    rows:[
      ['BCS / Teletalk photo','300 × 300 px','2.54 × 2.54 cm (square)'],
      ['BCS / Teletalk signature','300 × 80 px','Wide horizontal strip'],
      ['India / UK / Schengen passport','413 × 531 px','3.5 × 4.5 cm (35 × 45 mm)'],
      ['US passport / visa (DS-160)','600 × 600 px','2 × 2 inches'],
      ['PAN card (NSDL / UTIITSL)','213 × 213 px','2.5 × 3.5 cm / square frame']
    ]
  },
  faq:[
    ['How do I resize an image to 3.5 cm × 4.5 cm in pixels?','At 300 DPI, 3.5 × 4.5 cm equals 413 × 531 pixels. Open the Physical size converter inside Resize & quality settings, pick cm and 300 DPI, and click Apply pixels.'],
    ['What is the difference between Fit and Crop?','Fit scales the whole image so nothing is cut off, adding white padding if the aspect ratio differs. Crop fills the entire width and height by trimming the outer edges.'],
    ['Can I lock width and let height adjust automatically?','Yes. Enter only Width (or only Height) and leave the other field blank to preserve your original aspect ratio automatically.']
  ]
},
{
  slug:'nta-document-compressor',
  name:'NTA photo & signature',
  title:'NTA Photo & Signature Compressor — NEET, JEE & CUET KB Resizer',
  headline:'Application ready.\nOne file at a time.',
  description:'Compress and resize photos, postcard photos and signatures for NTA exams (NEET, JEE Main, CUET). Set 10–200 KB limits, check minimums and download JPG privately.',
  intro:'Prepare your passport photo, postcard photo or signature scan with editable KB limits and minimum-size warnings.',
  category:'Application tools',
  filterGroup:'exams',
  keywords:'neet jee cuet nta photo signature postcard resize kb',
  mode:'preset',
  presets:[preset('NEET 2026 photo · reference',200,0,0,10),preset('NEET 2026 signature · reference',100,0,0,10),preset('Postcard photo · 4×6 ratio',200,400,600,10)],
  source:'https://neet.nta.nic.in/',
  related:['ssc-photo-resizer','upsc-photo-resizer','photo-name-date','signature-cropper'],
  help:[
    'NEET, JEE Main and CUET bulletins can specify different KB ranges, postcard ratios and live photo capture steps. The labelled 2026 settings reference the 2026 NEET bulletin; always verify your current exam notice before uploading.',
    'Use a bright, recent photograph on a white background with ~80% face coverage (ears visible). If your portal also checks a minimum KB (like 10 KB), verify the result in our Photo Upload Checker.'
  ],
  specs:{
    title:'Reference NTA upload ranges (verify current bulletin)',
    columns:['Upload item','Typical format','Reference KB range','Notes'],
    rows:[
      ['Passport photograph','JPG / JPEG','10–200 KB','White background, 80% face'],
      ['Postcard photograph','JPG / JPEG','10–200 KB','4 × 6 inch / 2:3 portrait ratio'],
      ['Candidate signature','JPG / JPEG','10–100 KB (or 4–30 KB on some forms)','White unruled paper, black ink']
    ]
  },
  faq:[
    ['What is the file size limit for NTA NEET photo and signature?','In the 2026 NEET (UG) information bulletin, passport photographs used 10–200 KB and signatures used 10–100 KB in JPG/JPEG. Check your active 2027/current portal instructions before uploading.'],
    ['Why does my NEET signature fail if it is under 10 KB?','NTA portals often enforce a minimum file size (e.g. 10 KB) as well as a maximum. Enter 10 in Minimum size (KB) and use a slightly sharper original scan if warned.'],
    ['Does compressing a photo replace NTA live webcam capture?','No. When an NTA form asks for live photo capture via webcam/QR, you must complete that step directly on the portal.']
  ]
},
{
  slug:'indian-exams-resizer',
  name:'Indian exam photo resizer',
  title:'Indian Exam Photo & Signature Resizer — SSC, UPSC, IBPS, RRB',
  headline:'One less thing\non your application list.',
  description:'Resize and compress photos, signatures and thumbprints for Indian exams (SSC, UPSC, NEET, IBPS, RRB). Editable KB and pixel presets, 100% browser-based.',
  intro:'Quick starting settings for photos, signatures, postcard photos and thumbprints. Edit any value to match your exam portal.',
  category:'Application tools',
  filterGroup:'exams',
  keywords:'india exam ssc upsc ibps rrb railway thumbprint photo signature',
  mode:'preset',
  presets:[preset('Photo · 200 KB max',200),preset('SSC photo · 50 KB',50,413,531,20),preset('Signature · 30 KB',30,0,0,10),preset('Thumbprint · 200 KB',200)],
  related:['ssc-photo-resizer','upsc-photo-resizer','nta-document-compressor','pan-card-photo-resizer'],
  help:[
    'Different Indian recruitment and entrance portals (SSC, UPSC, IBPS, RRB, state PSCs) require separate files for passport photo, signature and left thumb impression.',
    'Choose Fit for signatures and thumbprints so no handwriting or ridge detail gets cropped off. If a form requires a PDF certificate instead of JPG, use a PDF tool separately.'
  ],
  specs:{
    title:'Common Indian exam image requirements (always check current notice)',
    columns:['Exam / Portal','Photo KB','Signature KB','Dedicated tool'],
    rows:[
      ['SSC (CGL / CHSL / GD)','20–50 KB','10–20 KB','SSC photo resizer'],
      ['UPSC (CSE / NDA / CDS)','20–300 KB','20–300 KB','UPSC photo resizer'],
      ['NTA (NEET / JEE / CUET)','10–200 KB','10–100 KB (4–30 KB JEE)','NTA photo & signature'],
      ['PAN Card (NSDL / UTIITSL)','20–50 KB (30 KB UTI)','10–50 KB (60 KB UTI)','PAN card resizer']
    ]
  },
  faq:[
    ['Which fit mode should I use for an exam signature or thumbprint?','Always use Fit so the entire signature and thumb impression stay inside the frame without cropping edges.'],
    ['Can I add my name and photograph date beneath the photo?','Yes—use our Add Name & Date to Photo tool first, then resize or compress the combined JPG here if your portal specifies a KB limit.'],
    ['Are Aadhaar, PAN or admit card photos uploaded to your servers?','Never. Everything runs locally on your phone or computer in JavaScript and HTML Canvas.']
  ]
},
{
  slug:'bpsc-photo-resizer',
  name:'BCS / BPSC Bangladesh',
  title:'BCS & BPSC Photo Resizer (Bangladesh) — 300×300 & 300×80 px',
  headline:'Your BCS photo\nand signature, sized.',
  description:'Resize BCS and Bangladesh BPSC photos to 300×300 pixels (≤100 KB) and signatures to 300×80 pixels (≤60 KB) free in your browser. Compatible with Teletalk.',
  intro:'Prepare 300 × 300 px photos and 300 × 80 px signatures for Bangladesh BPSC / BCS Teletalk portals.',
  category:'Application tools',
  filterGroup:'exams',
  keywords:'bangladesh bcs bpsc teletalk 300x300 300x80 photo signature',
  mode:'preset',
  presets:[preset('BCS Photo · 300 × 300 (100 KB)',100,300,300),preset('BCS Signature · 300 × 80 (60 KB)',60,300,80)],
  source:'https://bpsc.gov.bd/',
  related:['teletalk-photo-resizer','signature-cropper','photo-upload-checker','compress-to-100kb'],
  help:[
    'This tool is built for Bangladesh Public Service Commission (BPSC / BCS) and Teletalk applications (not Bihar PSC in India). Always verify your active circular before uploading.',
    'For the 300 × 300 photo, Crop fills the square cleanly; for the 300 × 80 wide signature frame, crop blank paper first with Signature Cropper and choose Fit so no strokes are clipped.'
  ],
  specs:{
    title:'Bangladesh BPSC / BCS & Teletalk standard image specs',
    columns:['Item','Dimensions','Max file size','Format'],
    rows:[
      ['Candidate Photo','300 × 300 pixels','100 KB','JPG / JPEG'],
      ['Candidate Signature','300 × 80 pixels','60 KB','JPG / JPEG']
    ]
  },
  faq:[
    ['What is the exact photo and signature size for Bangladesh BCS / BPSC?','Bangladesh BPSC / Teletalk forms commonly require a 300 × 300 pixel colour photograph up to 100 KB and a 300 × 80 pixel signature up to 60 KB in JPG format.'],
    ['Why does my 300 × 80 signature look tiny or stretched?','If your original photo has lots of blank white paper around the signature, crop the excess paper first using our Signature Cropper, then resize with Fit mode instead of Stretch.'],
    ['Can I check if my file is really under 100 KB and exactly 300 × 300?','Yes—HyperCompressor prints exact dimensions and KB right before download, and you can double-check with the Photo Upload Checker.']
  ]
},
{
  slug:'sat-mexico-resizer',
  name:'Foto y documentos SAT',
  lang:'es',
  title:'Comprimir Foto y Documentos para SAT México — KB y Píxeles',
  headline:'Tu foto,\nal tamaño que necesitas.',
  description:'Comprime fotos y documentos en imagen para trámites del SAT México. Ajusta los KB y píxeles, compara antes y después y descarga JPG gratis sin subir archivos.',
  intro:'Prepara fotos, INE o comprobantes en imagen para trámites del SAT en México sin subir tus datos personales.',
  category:'Application tools',
  filterGroup:'exams',
  keywords:'sat mexico rfc efirma ine comprobante domicilio comprimir foto',
  mode:'preset',
  presets:[preset('Foto · 420 × 540 (50 KB)',50,420,540),preset('INE · imagen (300 KB)',300),preset('Comprobante domicilio · imagen (500 KB)',500)],
  source:'https://www.sat.gob.mx/',
  related:['unam-photo-resizer','exact-pixel-resizer','compress-to-50kb','compress-to-500kb'],
  help:[
    'Los requisitos cambian según el trámite (cita, e.firma, SAT ID o aclaración). Los valores iniciales son editables y no sustituyen las instrucciones oficiales del portal del SAT.',
    'Esta herramienta procesa imágenes JPG, PNG y WebP directamente en tu navegador (no comprime PDF). Para credenciales o comprobantes, usa Ajustar para no recortar bordes ni texto.'
  ],
  specs:{
    title:'Valores de referencia habituales (verifica tu trámite en sat.gob.mx)',
    columns:['Archivo','Uso habitual','Límite orientativo','Formato'],
    rows:[
      ['Fotografía tipo credencial','420 × 540 px aprox.','50–200 KB','JPG'],
      ['INE / identificación (imagen)','Tamaño legible sin recortes','200–300 KB','JPG'],
      ['Comprobante de domicilio (imagen)','Texto completo nítido','300–500 KB','JPG']
    ]
  },
  faq:[
    ['¿Es seguro comprimir mi INE o comprobante para el SAT aquí?','Sí. Todo el procesamiento ocurre dentro de tu navegador web mediante HTML Canvas; tus documentos e imágenes nunca se envían a ningún servidor.'],
    ['¿Puedo comprimir un comprobante en PDF para el SAT?','No directamente: HyperCompressor optimiza imágenes (JPG, PNG y WebP). Si tu trámite exige imagen JPG de un documento escaneado, aquí puedes reducir su peso sin perder legibilidad.'],
    ['¿Por qué el texto de mi documento se ve borroso al bajar a 50 KB?','Los documentos con letra pequeña necesitan más KB que un retrato. Sube el límite a 200 KB o 300 KB y mantén la resolución original dejando ancho y alto en blanco.']
  ]
},
{
  slug:'unam-photo-resizer',
  name:'Foto para UNAM',
  lang:'es',
  title:'Redimensionar Foto para UNAM — Píxeles, 480×600 y KB Gratis',
  headline:'Una foto lista\npara el siguiente paso.',
  description:'Ajusta el tamaño de tu foto para convocatorias de la UNAM en píxeles (480×600) y KB. Vista previa antes/después y descarga JPG gratis sin subir tu imagen.',
  intro:'Cambia las dimensiones y el peso de tu fotografía o comprobante según la convocatoria de la UNAM.',
  category:'Application tools',
  filterGroup:'exams',
  keywords:'unam dgae foto 480x600 convocatoria aspirante mexico',
  mode:'preset',
  presets:[preset('Foto UNAM · 480 × 600 (200 KB)',200,480,600),preset('Comprobante · imagen (1 MB)',1000)],
  source:'https://www.dgae.unam.mx/',
  related:['sat-mexico-resizer','exact-pixel-resizer','compress-to-200kb','photo-upload-checker'],
  help:[
    'Consulta tu convocatoria vigente de la DGAE UNAM para confirmar fondo blanco, rostro descubierto, proporciones y peso máximo permitido. El ajuste 480 × 600 es un punto de partida editable.',
    'Si necesitas cambiar fondo o centrar el rostro sin deformar la imagen, utiliza Recortar (Crop) en lugar de Estirar (Stretch).'
  ],
  specs:{
    title:'Referencia rápida para registro UNAM (confirma en dgae.unam.mx)',
    columns:['Archivo','Dimensiones sugeridas','Peso orientativo','Formato'],
    rows:[
      ['Fotografía del aspirante','480 × 600 px (vertical)','Hasta 200 KB','JPG / JPEG'],
      ['Comprobante escaneado (imagen)','Resolución legible','Hasta 1,000 KB (1 MB)','JPG / JPEG']
    ]
  },
  faq:[
    ['¿Qué tamaño de foto pide la UNAM?','Muchas convocatorias de la DGAE UNAM toman como referencia fotografías verticales alrededor de 480 × 600 píxeles en formato JPG. Revisa siempre tu instructivo oficial del ciclo actual.'],
    ['¿Cómo ajusto mi foto a 480 × 600 sin que se vea aplastada?','En Encuadre selecciona "Recortar · llenar el marco" para mantener las proporciones naturales de tu rostro, o "Ajustar" si prefieres conservar toda la foto con margen blanco.'],
    ['¿Puedo usar una foto tomada con el celular en formato PNG o WebP?','Sí. Sube tu archivo PNG, WebP o JPG y la herramienta lo convertirá y guardará automáticamente en JPG listo para subir.']
  ]
},
{
  slug:'lok-sewa-photo-resizer',
  name:'Lok Sewa photo resizer',
  title:'Lok Sewa Photo & Signature Resizer (Nepal PSC) — 350×450 & KB',
  headline:'Prepare your photo.\nKeep your focus.',
  description:'Resize photos (350×450 px), signatures (300×80 px), citizenship scans and thumbprints for Nepal Lok Sewa Aayog applications free in your browser.',
  intro:'Prepare Lok Sewa Aayog photos, signatures, citizenship scans and thumbprints privately on your device.',
  category:'Application tools',
  filterGroup:'exams',
  keywords:'nepal lok sewa psc citizenship signature thumbprint 350x450',
  mode:'preset',
  presets:[preset('Photo · 350 × 450 (50 KB)',50,350,450),preset('Signature · 300 × 80 (20 KB)',20,300,80),preset('Citizenship image · 100 KB',100),preset('Thumbprint · 50 KB',50)],
  source:'https://psc.gov.np/',
  related:['signature-cropper','compress-to-50kb','compress-to-20kb','photo-upload-checker'],
  help:[
    'Check the active Lok Sewa Aayog (psc.gov.np) vacancy instructions for your post. All pixel and KB fields above are editable so you can match provincial or federal portal limits.',
    'For citizenship certificate photos, keep every corner and Nepali/English text legible using Fit mode rather than cropping edges.'
  ],
  specs:{
    title:'Nepal Lok Sewa common image presets (verify active notice)',
    columns:['Document','Typical pixels','Max KB','Format'],
    rows:[
      ['Passport photo','350 × 450 px','50–200 KB','JPG'],
      ['Signature','300 × 80 px','20–50 KB','JPG'],
      ['Citizenship scan','Original ratio','100–300 KB','JPG'],
      ['Thumbprint','Original ratio','50–100 KB','JPG']
    ]
  },
  faq:[
    ['Are my citizenship documents safe to resize here?','Yes. Processing happens 100% locally in your browser; your citizenship card, photo and thumbprint are never sent to any external server.'],
    ['How do I keep my Lok Sewa signature crisp under 20 KB?','First trim excess white paper around the ink using our Signature Cropper, then resize to 300 × 80 px with Fit mode.'],
    ['What if the portal says dimensions are fine but file size is still too big?','Lower the Maximum file size field (for example to 45 KB for a 50 KB limit) and re-export—HyperCompressor verifies the final byte count before download.']
  ]
},
{
  slug:'nigeria-jamb-resizer',
  name:'JAMB photo resizer',
  title:'JAMB & Nigerian Exam Photo Resizer — Exact Pixels & KB Online',
  headline:'Your application photo,\nsimply resized.',
  description:'Resize and compress photos, ID images and signatures for Nigerian portals (JAMB, WAEC, NECO, NYSC) free in your browser. Set exact pixels and KB limits.',
  intro:'Prepare existing photos, IDs and signatures with editable pixels and KB targets for Nigerian application portals.',
  category:'Application tools',
  filterGroup:'exams',
  keywords:'nigeria jamb waec neco nysc passport photo kb resizer',
  mode:'preset',
  presets:[preset('Photo · 275 × 314 (30 KB)',30,275,314),preset('ID image · 50 KB',50),preset('Signature · 20 KB',20)],
  source:'https://www.jamb.gov.ng/',
  related:['passport-photo-resizer','compress-to-30kb','exact-pixel-resizer','photo-upload-checker'],
  help:[
    'An online resizer prepares existing photographs and document scans; it cannot replace live biometric or CBT-centre photograph capture where required by JAMB.',
    'Edit the starting pixel dimensions and KB limit to match your specific Nigerian portal (WAEC, NECO, NYSC, university screening or job applications).'
  ],
  specs:{
    title:'Common Nigerian portal reference presets',
    columns:['Upload type','Reference dimensions','Reference KB','Format'],
    rows:[
      ['Passport photo','275 × 314 px (or 300 × 300)','15–30 KB / 50 KB','JPG'],
      ['ID / Credential image','Keep full document','50–200 KB','JPG'],
      ['Signature','Wide crop','10–20 KB','JPG']
    ]
  },
  faq:[
    ['Can this tool prepare my JAMB, WAEC or NYSC photo?','You can resize and compress existing photos to exact pixel dimensions and KB limits for screening, scholarship or job portals. Always complete live biometric capture at accredited centres when JAMB requires it.'],
    ['Why should I keep Fit vs Crop in mind for passport photos?','Crop fills the entire 275 × 314 frame edge-to-edge without white bars; check the preview to make sure your head and shoulders are centered.'],
    ['Does HyperCompressor work on mobile data with slow connections?','Yes—once the page loads, image compression happens completely offline on your phone without uploading megabytes to a server.']
  ]
},
{
  slug:'brazil-gov-resizer',
  name:'Brazil document resizer',
  title:'Brazil Photo & Document Resizer (gov.br / 3×4 cm) — Custom KB',
  headline:'A smaller file.\nA clearer next step.',
  description:'Resize 3×4 photos (354×472 px) and document scans for Brazilian gov.br and university portals. Set custom KB limits and pixels free in your browser.',
  intro:'Reduce 3×4 photos, RG/CNH scans or signatures to the exact KB limit requested by Brazilian portals.',
  category:'Application tools',
  filterGroup:'exams',
  keywords:'brazil gov.br 3x4 354x472 rg cnh document compressor',
  mode:'preset',
  presets:[preset('Photo · 354 × 472 (3×4 ratio, 150 KB)',150,354,472),preset('ID image · 200 KB',200),preset('Signature · 50 KB',50)],
  source:'https://www.gov.br/',
  related:['passport-photo-resizer','exact-pixel-resizer','compress-to-200kb','photo-upload-checker'],
  help:[
    'Brazilian portals (gov.br, vestibular, concursos, consulates) specify different file formats and byte limits. A 354 × 472 px frame matches a 3 × 4 cm aspect ratio at 300 DPI.',
    'Confirm whether your service accepts a JPG image or requires a signed PDF. Never crop away edges of an ID document.'
  ],
  specs:{
    title:'Common Brazilian image dimensions & limits',
    columns:['Type','Dimensions','Typical KB limit','Notes'],
    rows:[
      ['3×4 cm portrait (@300 DPI)','354 × 472 px','50–200 KB','Plain light background'],
      ['ID / Document scan','Full document frame','200–500 KB','Use Fit to keep borders'],
      ['Digital signature scan','Wide strip','20–50 KB','Dark ink on white paper']
    ]
  },
  faq:[
    ['What is 3×4 cm in pixels for Brazilian forms?','At 300 DPI, 3 × 4 cm is 354 × 472 pixels. At 200 DPI it is 236 × 315 pixels. You can also use our built-in cm-to-px converter under Resize & quality settings.'],
    ['Are my RG or CPF photos uploaded anywhere?','No. Everything stays inside your browser tab on your own device.'],
    ['What if the portal says file size is still slightly over 200 KB?','Set Maximum file size slightly lower (e.g. 190 KB) so your file clears both decimal (1,000 B) and binary (1,024 B) KB checks.']
  ]
}
];
