/* Fastighetskollen – webb/mobil (PWA). Ersätter Electron-bryggan "fk" med webbläsarlagring. */
(function () {
  window.__PWA = true;
  window.PDFJS_CDN = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/';
  const mem = new Map();
  let dbp;
  const db = () => dbp || (dbp = new Promise((res, rej) => {
    try {
      const r = indexedDB.open('fk-files', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('f');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    } catch (e) { rej(e); }
  }));
  const idb = async (mode, fn) => {
    try {
      const d = await db();
      return await new Promise((res, rej) => {
        const t = d.transaction('f', mode), q = fn(t.objectStore('f'));
        t.oncomplete = () => res(q && q.result);
        t.onerror = t.onabort = () => rej(t.error);
      });
    } catch (e) { return fn === null ? null : undefined; }
  };
  const safe = (s) => String(s || '').replace(/[\\/:*?"<>|#%\u0000-\u001f]/g, '_').slice(0, 120) || '_';
  const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', pdf: 'application/pdf', glb: 'model/gltf-binary' };
  const mime = (n) => MIME[String(n).split('.').pop().toLowerCase()] || 'application/octet-stream';
  const get = async (p) => {
    let v = await idb('readonly', (s) => s.get(p));
    if (v === undefined) v = mem.get(p);
    return v;
  };
  const dl = (name, blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  };
  const K = 'fk.web.v1';
  window.fk = {
    load: () => { try { return localStorage.getItem(K) || ''; } catch (e) { return ''; } },
    save: (j) => { try { localStorage.setItem(K, j); } catch (e) {} },
    importFile: async (dir, cat, name, buf) => {
      const p = 'web/' + safe(dir) + '/' + safe(cat) + '/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + '/' + safe(name);
      const copy = buf instanceof ArrayBuffer ? buf : (buf && buf.buffer ? buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) : buf);
      const ok = await idb('readwrite', (s) => s.put(copy, p));
      if (ok === undefined) mem.set(p, copy);
      return p;
    },
    read: async (p) => { const v = await get(p); return v === undefined ? null : v; },
    open: async (p) => {
      const w = window.open('', '_blank');
      const b = await get(p);
      if (!b) { if (w) w.close(); return; }
      const u = URL.createObjectURL(new Blob([b], { type: mime(p) }));
      if (w) w.location = u; else location.href = u;
    },
    remove: async (p) => { mem.delete(p); await idb('readwrite', (s) => s.delete(p)); },
    folder: () => {},
    png: async (n, u) => { try { dl(n + '.png', await (await fetch(u)).blob()); } catch (e) {} },
    exportPkg: async () => false,
    importPkg: async () => null,
    preview: async () => false,
    pdf: async (h) => {
      const w = window.open('', '_blank'); if (!w) return false;
      w.document.write(h); w.document.close(); setTimeout(() => w.print(), 500); return true;
    },
    saveText: async (n, ext, t) => { dl(n + (ext ? '.' + ext : ''), new Blob([t], { type: 'text/plain' })); return true; },
    settingsGet: () => null,
    settingsSet: () => null,
    cloudCfg: () => null,
    openRoot: () => {}
  };

  /* Inställning via länk: #cfg=<base64 av {url,key}> sätter molnuppgifterna utan att skriva dem för hand */
  try {
    const m = /[#&]cfg=([^&]+)/.exec(location.hash);
    if (m) {
      const c = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));
      if (c && /^https:\/\//.test(c.url) && c.key) localStorage.setItem('fk.cfg', JSON.stringify({ url: c.url, key: c.key }));
      history.replaceState(null, '', location.pathname + location.search);
    }
  } catch (e) {}

  /* Service worker + besked vid ny version */
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!had || window.__swShown) return;
      window.__swShown = true;
      const b = document.createElement('button');
      b.className = 'upd'; b.textContent = 'Ny version finns – tryck för att ladda om';
      b.onclick = () => location.reload();
      document.body.appendChild(b);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    /* Meny för mobil */
    const as = document.querySelector('aside');
    if (as) {
      const m = document.createElement('button');
      m.id = 'mnu'; m.setAttribute('aria-label', 'Meny'); m.innerHTML = '<span></span><span></span><span></span>';
      m.onclick = () => document.body.classList.toggle('nav-open');
      as.insertBefore(m, as.firstChild);
      as.addEventListener('click', (e) => {
        const t = e.target.closest('.prop,.gear');
        if (t && t.id !== 'mnu') setTimeout(() => document.body.classList.remove('nav-open'), 50);
      });
    }

    /* Håll fältet synligt när tangentbordet kommer upp */
    document.addEventListener('focusin', (e) => {
      const t = e.target;
      if (!t || !/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      setTimeout(() => { try { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) {} }, 350);
    });

    /* Lång tryckning = högerklick (radera fastighet/flik) */
    let lt = null, sx = 0, sy = 0, fired = false;
    document.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) { clearTimeout(lt); return; }
      const t = e.target.closest('[oncontextmenu]');
      fired = false;
      if (!t) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
      lt = setTimeout(() => {
        fired = true;
        t.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: sx, clientY: sy }));
        if (navigator.vibrate) navigator.vibrate(15);
      }, 550);
    }, { passive: true });
    document.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (Math.hypot(t.clientX - sx, t.clientY - sy) > 10) clearTimeout(lt);
    }, { passive: true });
    document.addEventListener('touchend', () => clearTimeout(lt), { passive: true });
    document.addEventListener('click', (e) => { if (fired) { e.preventDefault(); e.stopPropagation(); fired = false; } }, true);

    /* Nyp för att zooma (ritning och 3D) – skickas vidare som hjul-händelser */
    let d0 = 0, tgt = null;
    const dist = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    document.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) { tgt = e.target.closest('#ps,#v'); d0 = tgt ? dist(e) : 0; }
    }, { passive: true });
    document.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 2 || !tgt || !d0) return;
      e.preventDefault();
      const d = dist(e), r = d0 / d;
      if (Math.abs(r - 1) < .03) return;
      const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2, cy = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      const el = tgt.id === 'v' ? (tgt.querySelector('canvas') || tgt) : tgt;
      el.dispatchEvent(new WheelEvent('wheel', { deltaY: r > 1 ? 100 : -100, clientX: cx, clientY: cy, bubbles: true, cancelable: true }));
      d0 = d;
    }, { passive: false });
    document.addEventListener('touchend', (e) => { if (e.touches.length < 2) d0 = 0; }, { passive: true });
  });
})();
