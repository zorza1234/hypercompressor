let qpdfPromise = null;
let stderrLines = [];

function loadClassicScript(src) {
  return new Promise((resolve, reject) => {
    if (typeof globalThis.Module === 'function') return resolve(globalThis.Module);
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => {
      if (typeof globalThis.Module === 'function') resolve(globalThis.Module);
      else reject(new Error('Could not initialize local PDF engine.'));
    };
    s.onerror = () => reject(new Error('Could not load local PDF engine.'));
    document.head.appendChild(s);
  });
}

async function getQpdf() {
  if (!qpdfPromise) {
    qpdfPromise = (async () => {
      const createModule = await loadClassicScript('/assets/vendor/qpdf.js');
      return createModule({
        locateFile: path => path.endsWith('.wasm') ? '/assets/vendor/qpdf.wasm' : path,
        noInitialRun: true,
        print: () => {},
        printErr: msg => { stderrLines.push(String(msg || '')); }
      });
    })();
  }
  return qpdfPromise;
}

/** Run qpdf locally in Emscripten MEMFS and return output PDF Uint8Array. */
export async function runQpdf(inputBytes, buildArgs) {
  const qpdf = await getQpdf();
  const inPath = '/input.pdf';
  const outPath = '/output.pdf';
  stderrLines = [];

  try { qpdf.FS.unlink(inPath); } catch {}
  try { qpdf.FS.unlink(outPath); } catch {}

  qpdf.FS.writeFile(inPath, inputBytes);
  const args = buildArgs(inPath, outPath);

  let exitStatus = 0;
  try {
    const ret = qpdf.callMain(args);
    if (typeof ret === 'number') exitStatus = ret;
  } catch (err) {
    if (err && typeof err.status === 'number') exitStatus = err.status;
    else throw err;
  } finally {
    try { qpdf.FS.unlink(inPath); } catch {}
  }

  let outBytes = null;
  try {
    outBytes = new Uint8Array(qpdf.FS.readFile(outPath));
  } catch {
    outBytes = null;
  } finally {
    try { qpdf.FS.unlink(outPath); } catch {}
  }

  const errText = stderrLines.join('\n').toLowerCase();
  if (errText.includes('invalid password') || errText.includes('password')) {
    if (!outBytes || outBytes.length === 0 || exitStatus === 2) {
      throw new Error('Incorrect PDF password. Check your password (case-sensitive) and try again.');
    }
  }
  if (!outBytes || outBytes.length === 0 || (exitStatus !== 0 && exitStatus !== 3)) {
    throw new Error(stderrLines[0] || 'Could not process this PDF file. Make sure it is a valid PDF.');
  }
  return outBytes;
}
