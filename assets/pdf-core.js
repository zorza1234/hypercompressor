/** Validate a selected PDF file by extension/MIME and byte ceiling. */
export function validatePdfFile(file, maxBytes = 50 * 1024 * 1024) {
  if (!file) throw new Error('Choose a PDF file first.');
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
  if (!isPdf) throw new Error('Choose a valid PDF (.pdf) file.');
  if (file.size === 0) throw new Error('This PDF file is empty.');
  if (file.size > maxBytes) {
    throw new Error(`Choose a PDF smaller than ${Math.round(maxBytes / (1024 * 1024))} MB.`);
  }
}

/** Check raw PDF header magic bytes (%PDF-). */
export function isPdfBytes(bytes) {
  if (!bytes || bytes.length < 5) return false;
  return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d;
}

/** Build qpdf CLI arguments for decrypting a password-protected PDF cleanly. */
export function buildQpdfUnlockArgs(inputPath, outputPath, password = '') {
  const args = [];
  if (password) args.push(`--password=${password}`);
  args.push(inputPath, '--decrypt', outputPath);
  return args;
}

/** Build qpdf CLI arguments for lossless stream/object-stream PDF optimization. */
export function buildQpdfOptimizeArgs(inputPath, outputPath) {
  return [
    inputPath,
    '--object-streams=generate',
    '--recompress-flate',
    '--compress-streams=y',
    outputPath
  ];
}

/** Return progressive DPI scale attempts for target-KB PDF compression. */
export function pdfScaleAttempts(preset = 'balanced') {
  if (preset === 'lossless') return [];
  if (preset === 'high') return [2.0, 1.5, 1.2, 0.95];
  if (preset === 'extreme') return [1.15, 0.9, 0.72, 0.56];
  return [1.5, 1.2, 0.95, 0.75, 0.58];
}
