const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const os = require('os');
const path = require('path');
const fs = require('fs');

if (!app.requestSingleInstanceLock()) app.quit();

// Alla dina data sparas här: Dokument\Fastighetskollen
const root = path.join(app.getPath('documents'), 'Fastighetskollen');
const dataFile = path.join(root, 'data.json');
const filesDir = path.join(root, 'Filer');
let win;

const safe = (s) => String(s).replace(/[\\/:*?"<>|]/g, '_').trim() || 'fil';
const inRoot = (p) => path.resolve(String(p)).startsWith(root + path.sep);
const uniq = (dir, name) => {
  const e = path.extname(name), b = path.basename(name, e);
  let t = path.join(dir, name), i = 1;
  while (fs.existsSync(t)) t = path.join(dir, `${b} (${i++})${e}`);
  return t;
};

function createWindow() {
  fs.mkdirSync(filesDir, { recursive: true });
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 1000, minHeight: 640,
    backgroundColor: '#0a1310', title: 'Fastighetskollen', autoHideMenuBar: true,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, plugins: true }
  });
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
}

ipcMain.on('load', (e) => {
  try { e.returnValue = fs.existsSync(dataFile) ? fs.readFileSync(dataFile, 'utf8') : ''; }
  catch (err) { e.returnValue = ''; }
});

ipcMain.on('save', (e, json) => {
  try {
    fs.mkdirSync(root, { recursive: true });
    if (fs.existsSync(dataFile)) fs.copyFileSync(dataFile, path.join(root, 'data.backup.json'));
    const tmp = dataFile + '.tmp';
    fs.writeFileSync(tmp, json);
    fs.renameSync(tmp, dataFile);
  } catch (err) { console.error(err); }
});

ipcMain.handle('import', (e, dir, cat, name, buf) => {
  const folder = path.join(filesDir, safe(dir), safe(cat));
  fs.mkdirSync(folder, { recursive: true });
  const target = uniq(folder, safe(name));
  fs.writeFileSync(target, Buffer.from(buf));
  return target;
});

ipcMain.handle('asset', (e, name) => {
  if (!/^[\w.\-]+$/.test(String(name))) return null;
  try { return fs.readFileSync(path.join(__dirname, 'src', 'pdfjs', name)); } catch (er) { return null; }
});

ipcMain.handle('read', (e, p) => (inRoot(p) ? fs.readFileSync(p) : null));
ipcMain.handle('open', (e, p) => (inRoot(p) ? shell.openPath(p) : null));
ipcMain.handle('remove', (e, p) => { if (inRoot(p) && fs.existsSync(p)) fs.unlinkSync(p); return true; });
ipcMain.handle('folder', (e, dir) => {
  const f = path.join(filesDir, safe(dir));
  fs.mkdirSync(f, { recursive: true });
  return shell.openPath(f);
});
ipcMain.handle('png', async (e, name, url) => {
  const r = await dialog.showSaveDialog(win, {
    defaultPath: path.join(app.getPath('documents'), safe(name) + '.png'),
    filters: [{ name: 'PNG-bild', extensions: ['png'] }]
  });
  if (r.canceled || !r.filePath) return false;
  fs.writeFileSync(r.filePath, Buffer.from(url.split(',')[1], 'base64'));
  return true;
});

// ---- Dela: skicka fastigheter till en kollega (.fkdata) ----
ipcMain.handle('pkgExport', async (e, props, opts) => {
  const blobs = {};
  const grab = (p) => {
    try { if (p && inRoot(p) && !blobs[p] && fs.existsSync(p)) blobs[p] = fs.readFileSync(p).toString('base64'); } catch (er) {}
  };
  props.forEach((q) => {
    (q.files || []).forEach((f) => grab(f.path));
    Object.values(q.plans || {}).forEach(grab);
    grab(q.glb);
    Object.values(q.skp || {}).forEach(grab);
    (q.eq || []).forEach((e) => { grab(e.ph); (e.docs || []).forEach((d) => grab(d.path)); });
  });
  const r = await dialog.showSaveDialog(win, {
    defaultPath: path.join(app.getPath('documents'), 'Fastighetsdata.fkdata'),
    filters: [{ name: 'Fastighetskollen-data', extensions: ['fkdata'] }]
  });
  if (r.canceled || !r.filePath) return false;
  fs.writeFileSync(r.filePath, JSON.stringify({ fk: 3, props, blobs, withKeys: !!(opts && opts.keys) }));
  return true;
});

// ---- Dela: ta emot fastigheter från en kollega ----
ipcMain.handle('pkgImport', async () => {
  const r = await dialog.showOpenDialog(win, {
    filters: [{ name: 'Fastighetskollen-data', extensions: ['fkdata'] }],
    properties: ['openFile']
  });
  if (r.canceled || !r.filePaths[0]) return null;
  const j = JSON.parse(fs.readFileSync(r.filePaths[0], 'utf8'));
  const props = j.props || [], blobs = j.blobs || {};
  props.forEach((q, i) => {
    const dir = safe((q.n || 'Fastighet') + '-' + String(Date.now()).slice(-4) + i);
    q.dir = dir;
    const map = {};
    const put = (old) => {
      if (!old || !blobs[old]) return null;
      if (map[old]) return map[old];
      const parts = String(old).split(/[\\/]/);
      const name = parts.pop(), cat = parts.pop() || 'Övrigt';
      const folder = path.join(filesDir, dir, safe(cat));
      fs.mkdirSync(folder, { recursive: true });
      const t = uniq(folder, safe(name));
      fs.writeFileSync(t, Buffer.from(blobs[old], 'base64'));
      return (map[old] = t);
    };
    q.files = (q.files || []).map((f) => { f.path = put(f.path); return f; }).filter((f) => f.path);
    Object.keys(q.plans || {}).forEach((k) => { const n = put(q.plans[k]); if (n) q.plans[k] = n; else delete q.plans[k]; });
    q.glb = q.glb ? put(q.glb) : null;
    Object.keys(q.skp || {}).forEach((k) => { const n = put(q.skp[k]); if (n) q.skp[k] = n; else delete q.skp[k]; });
    (q.eq || []).forEach((e) => {
      if (e.ph) { const n = put(e.ph); if (n) e.ph = n; else delete e.ph; }
      if (e.docs) e.docs = e.docs.map((d) => { d.path = put(d.path); return d; }).filter((d) => d.path);
    });
    if (!j.withKeys) q.nk = [];
  });
  return { props };
});

// ---- Dela: förhandsvisning som en enda HTML-fil ----
ipcMain.handle('preview', async (e, dataJson, opts) => {
  const r = await dialog.showSaveDialog(win, {
    defaultPath: path.join(app.getPath('documents'), 'Fastighetskollen-förhandsvisning.html'),
    filters: [{ name: 'HTML', extensions: ['html'] }]
  });
  if (r.canceled || !r.filePath) return false;
  const lib = (f) => fs.readFileSync(path.join(__dirname, 'node_modules', 'three', f), 'utf8').replace(/<\/script/gi, '<\\/script');
  let html = fs.readFileSync(path.join(__dirname, 'src', 'index.html'), 'utf8');
  const srcDir = path.join(__dirname, 'src');
  const safe = (t) => t.replace(/<\/script/gi, '<\\/script');
  html = html
    .replace(/<link rel="stylesheet" href="([\w.\-]+)">/g, (m, f) => '<style>' + fs.readFileSync(path.join(srcDir, f), 'utf8').replace(/<\/style/gi, '<\\/style') + '</style>')
    .replace(/<script src="(app\/[\w.\-]+\.js)"><\/script>/g, (m, f) => '<script>' + safe(fs.readFileSync(path.join(srcDir, f), 'utf8')) + '</script>');
  html = html
    .replace('<script src="../node_modules/three/build/three.min.js"></script>', () => '<script>' + lib('build/three.min.js') + '</script>')
    .replace('<script src="../node_modules/three/examples/js/loaders/GLTFLoader.js"></script>', () => '<script>' + lib('examples/js/loaders/GLTFLoader.js') + '</script>');
  const data = JSON.stringify(dataJson).replace(/</g, '\\u003c');
  const shim = `<script>window.__PREVIEW=true;window.__RO=${opts && opts.ro === false ? 'false' : 'true'};(function(){const K='fk.preview.${Date.now()}',D=${data};window.fk={load:()=>{try{return localStorage.getItem(K)||D}catch(e){return D}},save:j=>{try{localStorage.setItem(K,j)}catch(e){}},importFile:async(d,c,n,b)=>URL.createObjectURL(new Blob([b])),read:async u=>(await fetch(u)).arrayBuffer(),open:u=>window.open(u,'_blank'),remove:()=>{},folder:()=>{},png:(n,u)=>{const a=document.createElement('a');a.href=u;a.download=n+'.png';a.click()},exportPkg:async()=>false,importPkg:()=>new Promise(res=>{const i=document.createElement('input');i.type='file';i.accept='.fkdata';i.onchange=async()=>{try{const j=JSON.parse(await i.files[0].text());j.props.forEach(q=>{q.files=[];q.plans={};delete q.glb});res(j)}catch(e){res(null)}};i.click()}),preview:async()=>false,pdf:async(h)=>{const w=window.open('','_blank');if(!w)return false;w.document.write(h);w.document.close();setTimeout(()=>w.print(),500);return true},settingsGet:()=>({}),settingsSet:()=>({}),pickDir:async()=>null,backupNow:async()=>({ok:false}),openRoot:()=>{}}})()<\/script>`;
  html = html.replace('<body>', () => '<body>' + shim);
  fs.writeFileSync(r.filePath, html);
  return true;
});


// ---- Inställningar och automatisk säkerhetskopia ----
const settingsFile = path.join(root, 'settings.json');
const defSettings = () => ({ backup: { on: true, freq: 'weekly', dir: path.join(app.getPath('documents'), 'Fastighetskollen-säkerhetskopior'), last: null, keep: 8 } });
const readSettings = () => {
  const d = defSettings();
  try {
    const j = JSON.parse(fs.readFileSync(settingsFile, 'utf8'));
    return { ...d, ...j, backup: { ...d.backup, ...(j.backup || {}) } };
  } catch (e) { return d; }
};
const writeSettings = (s) => { fs.mkdirSync(root, { recursive: true }); fs.writeFileSync(settingsFile, JSON.stringify(s, null, 1)); return s; };
const pad = (n) => String(n).padStart(2, '0');
const stamp = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
const FREQ = { daily: 1, weekly: 7, monthly: 30 };
const BK = /^Fastighetskollen-\d{4}-\d{2}-\d{2}_\d{4}$/;
function runBackup(force) {
  const s = readSettings(), b = s.backup;
  if (!force && !b.on) return { ok: false, skipped: true };
  if (!force && b.last && Date.now() - new Date(b.last).getTime() < (FREQ[b.freq] || 7) * 864e5 - 36e5) return { ok: false, skipped: true };
  try {
    if (!fs.existsSync(dataFile)) return { ok: false, error: 'Inga data att kopiera ännu.' };
    const dest = path.resolve(b.dir);
    if (dest === root || dest.startsWith(root + path.sep)) return { ok: false, error: 'Välj en mapp utanför Fastighetskollen-mappen.' };
    const now = new Date();
    const target = path.join(dest, 'Fastighetskollen-' + stamp(now));
    fs.mkdirSync(target, { recursive: true });
    fs.copyFileSync(dataFile, path.join(target, 'data.json'));
    if (fs.existsSync(filesDir)) fs.cpSync(filesDir, path.join(target, 'Filer'), { recursive: true });
    b.last = now.toISOString();
    writeSettings(s);
    const old = fs.readdirSync(dest).filter((n) => BK.test(n)).sort();
    while (old.length > (b.keep || 8)) fs.rmSync(path.join(dest, old.shift()), { recursive: true, force: true });
    return { ok: true, last: b.last, path: target };
  } catch (err) { return { ok: false, error: String(err.message || err) }; }
}
// Valfri molninställning (cloud.json) i appens mapp eller datamappen
ipcMain.on('cloudCfg', (e) => {
  e.returnValue = null;
  for (const f of [path.join(__dirname, 'cloud.json'), path.join(root, 'cloud.json')]) {
    try { const j = JSON.parse(fs.readFileSync(f, 'utf8')); if (j && j.url && j.key) { e.returnValue = { url: String(j.url), key: String(j.key) }; return; } } catch (er) {}
  }
});
ipcMain.on('settingsGet', (e) => { e.returnValue = readSettings(); });
ipcMain.on('settingsSet', (e, s) => { try { e.returnValue = writeSettings({ ...readSettings(), ...s, backup: { ...readSettings().backup, ...(s.backup || {}) } }); } catch (er) { e.returnValue = readSettings(); } });
ipcMain.handle('pickDir', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] });
  return r.canceled || !r.filePaths[0] ? null : r.filePaths[0];
});
ipcMain.handle('backupNow', () => runBackup(true));
ipcMain.handle('openRoot', () => { fs.mkdirSync(root, { recursive: true }); return shell.openPath(root); });

// ---- Skriv ut / PDF ----
ipcMain.handle('saveText', async (e, name, ext, text) => {
  const r = await dialog.showSaveDialog(win, {
    defaultPath: path.join(app.getPath('documents'), safe(name) + '.' + ext),
    filters: [{ name: ext.toUpperCase(), extensions: [ext] }]
  });
  if (r.canceled || !r.filePath) return false;
  fs.writeFileSync(r.filePath, text, 'utf8');
  return true;
});

ipcMain.handle('pdf', async (e, html, name) => {
  const r = await dialog.showSaveDialog(win, {
    defaultPath: path.join(app.getPath('documents'), safe(name || 'Informationsblad') + '.pdf'),
    filters: [{ name: 'PDF', extensions: ['pdf'] }]
  });
  if (r.canceled || !r.filePath) return false;
  const tmp = path.join(os.tmpdir(), 'fk-print-' + Date.now() + '.html');
  fs.writeFileSync(tmp, html);
  const w = new BrowserWindow({ show: false, webPreferences: { sandbox: true, contextIsolation: true } });
  try {
    await w.loadFile(tmp);
    const buf = await w.webContents.printToPDF({ printBackground: true, preferCSSPageSize: true });
    fs.writeFileSync(r.filePath, buf);
    shell.openPath(r.filePath);
    return true;
  } finally { w.destroy(); try { fs.unlinkSync(tmp); } catch (er) {} }
});

function startaUppdatering() {
  if (!app.isPackaged) return;
  let au;
  try { au = require('electron-updater').autoUpdater; } catch (e) { return; }
  au.autoDownload = true;
  au.autoInstallOnAppQuit = true;
  au.on('update-downloaded', (info) => {
    dialog.showMessageBox(win, {
      type: 'info',
      buttons: ['Starta om nu', 'Senare'],
      defaultId: 0, cancelId: 1,
      title: 'Uppdatering klar',
      message: 'Ny version ' + info.version + ' är nedladdad.',
      detail: 'Starta om för att installera. Dina data påverkas inte.'
    }).then((r) => { if (r.response === 0) au.quitAndInstall(); });
  });
  au.on('error', () => {});
  const kolla = () => { try { au.checkForUpdates().catch(() => {}); } catch (e) {} };
  setTimeout(kolla, 5000);
  setInterval(kolla, 4 * 36e5);
}

app.whenReady().then(() => {
  createWindow();
  startaUppdatering();
  setTimeout(() => runBackup(false), 15000);
  setInterval(() => runBackup(false), 36e5);
});
app.on('window-all-closed', () => app.quit());
