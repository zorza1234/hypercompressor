import { validatePdfFile, isPdfBytes, buildQpdfUnlockArgs } from './pdf-core.js';
import { runQpdf } from './qpdf-client.js';

const $ = id => document.getElementById('pu-' + id);

let currentFile = null;
let currentBytes = null;
let outputUrl = null;
let busy = false;
let revision = 0;

const bytesLabel = n => n >= 1000000 ? `${(n / 1000000).toFixed(2)} MB` : `${(n / 1000).toFixed(2)} KB`;

function track(name) {
  if (typeof window.gtag === 'function') window.gtag('event', name, { tool: 'free-pdf-password-remover' });
}
function setStatus(msg) { $('status').textContent = msg; }
function showError(msg) { $('error').textContent = msg; $('error').hidden = false; }
function clearError() { $('error').hidden = true; $('error').textContent = ''; }

function clearResult() {
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = null;
  $('result').hidden = true;
  $('download').removeAttribute('href');
}

function resetAll() {
  revision++;
  clearResult();
  clearError();
  currentFile = null;
  currentBytes = null;
  $('selected').hidden = true;
  $('submit').disabled = true;
  $('file').value = '';
  $('password').value = '';
  setStatus('');
}

async function selectFile(file) {
  if (!file || busy) return;
  clearResult();
  clearError();
  try {
    validatePdfFile(file);
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!isPdfBytes(bytes)) throw new Error('This file is not a valid PDF (%PDF header missing).');
    currentFile = file;
    currentBytes = bytes;
    $('filename').textContent = file.name;
    $('original-details').textContent = `${bytesLabel(file.size)} · Ready to unlock locally`;
    $('selected').hidden = false;
    $('submit').disabled = false;
    setStatus('Enter the PDF password (or leave blank for print/copy-locked PDFs) and click Unlock.');
    track('image_selected');
  } catch (e) {
    showError(e.message);
    setStatus('');
  }
}

async function unlockPdf(e) {
  e?.preventDefault();
  if (!currentFile || !currentBytes || busy) return;
  const token = ++revision;
  clearResult();
  clearError();
  busy = true;
  $('submit').disabled = true;
  $('settings').disabled = true;
  $('file').disabled = true;
  $('submit').textContent = 'Unlocking PDF…';
  setStatus('Loading local QPDF engine & removing encryption on your device…');

  try {
    const password = $('password').value;
    const unlockedBytes = await runQpdf(currentBytes, (inPath, outPath) => buildQpdfUnlockArgs(inPath, outPath, password));
    if (token !== revision) return;

    const blob = new Blob([unlockedBytes], { type: 'application/pdf' });
    outputUrl = URL.createObjectURL(blob);

    $('before-size').textContent = bytesLabel(currentBytes.length);
    $('after-size').textContent = bytesLabel(blob.size);
    $('download').href = outputUrl;
    $('download').download = (currentFile.name.replace(/\.pdf$/i, '') || 'document') + '-unlocked.pdf';
    $('result').hidden = false;
    setStatus('Unlocked! Encryption and password restrictions removed locally.');
    $('result').focus();
    track('image_processed');
  } catch (err) {
    if (token === revision) {
      const msg = String(err?.message || '');
      showError(msg.toLowerCase().includes('password')
        ? 'Incorrect or required PDF password. Enter the password you normally use to open this file and try again.'
        : (msg || 'Could not unlock this PDF.'));
      setStatus('');
    }
  } finally {
    busy = false;
    $('settings').disabled = false;
    $('file').disabled = false;
    $('submit').disabled = !currentFile;
    $('submit').textContent = 'Unlock PDF free';
  }
}

$('toggle-pass').addEventListener('click', () => {
  const input = $('password');
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  $('toggle-pass').textContent = show ? 'Hide' : 'Show';
  $('toggle-pass').setAttribute('aria-pressed', String(show));
});

$('file').addEventListener('change', e => selectFile(e.target.files[0]));
const drop = $('drop');
for (const ev of ['dragenter', 'dragover']) drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('dragging'); });
for (const ev of ['dragleave', 'drop']) drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('dragging'); });
drop.addEventListener('drop', e => selectFile(e.dataTransfer.files[0]));
window.addEventListener('dragover', e => e.preventDefault());
window.addEventListener('drop', e => e.preventDefault());

$('form').addEventListener('submit', unlockPdf);
$('remove').addEventListener('click', () => { resetAll(); $('file').focus(); });
$('download').addEventListener('click', () => track('image_download'));
