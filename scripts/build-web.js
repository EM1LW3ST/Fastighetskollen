// Bygger webb/mobilversionen (PWA) till _site/ från samma källkod som Windows-appen.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const out = path.join(root, '_site');
const ver = require(path.join(root, 'package.json')).version + '-' + (process.env.GITHUB_RUN_NUMBER || Date.now().toString(36));
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'app'), { recursive: true });
const cp = (a, b) => fs.copyFileSync(path.join(root, a), path.join(out, b));
let html = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8');
const need = (s, t) => { if (!html.includes(s)) throw new Error('Hittar inte: ' + t); };
const THREE = '<script src="../node_modules/three/build/three.min.js"></script>';
const GLTF = '<script src="../node_modules/three/examples/js/loaders/GLTFLoader.js"></script>';
need(THREE, 'three'); need(GLTF, 'GLTFLoader');
html = html
  .replace(THREE, '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>')
  .replace(GLTF, '<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"></script>')
  .replace('<link rel="stylesheet" href="style.css">',
    '<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#050606">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="Fastighetskollen">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n<link rel="icon" href="icon-192.png">\n<link rel="stylesheet" href="style.css">\n<link rel="stylesheet" href="mobile.css">')
  .replace('<script src="app/app-01.js"></script>', '<script>window.__FKV=' + JSON.stringify(require(path.join(root, 'package.json')).version) + '</script>\n<script src="fk-web.js"></script>\n<script src="app/app-01.js"></script>');
need('fk-web.js', 'fk-web');
html = html.replace('scrolla för zoom', 'nyp eller scrolla för zoom').replace('Högerklicka på en fastighet för att radera den.', 'Håll in en fastighet för att radera den.');
fs.writeFileSync(path.join(out, 'index.html'), html);
cp('src/style.css', 'style.css');
for (const f of fs.readdirSync(path.join(root, 'src', 'app'))) cp('src/app/' + f, 'app/' + f);
for (const f of ['mobile.css', 'fk-web.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png']) cp('web/' + f, f);
const shell = ['./', 'index.html', 'style.css', 'mobile.css', 'fk-web.js', 'manifest.webmanifest', 'icon-192.png',
  ...fs.readdirSync(path.join(out, 'app')).map((f) => 'app/' + f)];
fs.writeFileSync(path.join(out, 'sw.js'), fs.readFileSync(path.join(root, 'web', 'sw.js'), 'utf8').replace('__VER__', ver).replace('__SHELL__', JSON.stringify(shell)));
console.log('Webb byggd:', ver, '→', out);
