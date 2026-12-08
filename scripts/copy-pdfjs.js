// Kopierar pdf.js (för PDF → bild) från npm-paketet till src/pdfjs vid installation.
const fs = require('fs'), path = require('path');
const from = path.join(__dirname, '..', 'node_modules', 'pdfjs-dist', 'legacy', 'build');
const to = path.join(__dirname, '..', 'src', 'pdfjs');
try {
  fs.mkdirSync(to, { recursive: true });
  for (const f of ['pdf.min.mjs', 'pdf.worker.min.mjs']) fs.copyFileSync(path.join(from, f), path.join(to, f));
  console.log('pdf.js kopierad till src/pdfjs');
} catch (e) { console.warn('Kunde inte kopiera pdf.js:', e.message); }
