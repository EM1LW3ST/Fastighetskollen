const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('fk', {
  load: () => ipcRenderer.sendSync('load'),
  save: (json) => ipcRenderer.send('save', json),
  importFile: (dir, cat, name, buf) => ipcRenderer.invoke('import', dir, cat, name, buf),
  read: async (p) => {
    const b = await ipcRenderer.invoke('read', p);
    return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  },
  open: (p) => ipcRenderer.invoke('open', p),
  remove: (p) => ipcRenderer.invoke('remove', p),
  folder: (dir) => ipcRenderer.invoke('folder', dir),
  png: (name, url) => ipcRenderer.invoke('png', name, url),
  exportPkg: (props, opts) => ipcRenderer.invoke('pkgExport', props, opts),
  importPkg: () => ipcRenderer.invoke('pkgImport'),
  preview: (json, opts) => ipcRenderer.invoke('preview', json, opts),
  pdf: (html, name) => ipcRenderer.invoke('pdf', html, name),
  asset: (name) => ipcRenderer.invoke('asset', name),
  saveText: (name, ext, text) => ipcRenderer.invoke('saveText', name, ext, text),
  settingsGet: () => ipcRenderer.sendSync('settingsGet'),
  settingsSet: (s) => ipcRenderer.sendSync('settingsSet', s),
  pickDir: () => ipcRenderer.invoke('pickDir'),
  backupNow: () => ipcRenderer.invoke('backupNow'),
  cloudCfg: () => ipcRenderer.sendSync('cloudCfg'),
  openRoot: () => ipcRenderer.invoke('openRoot')
});
