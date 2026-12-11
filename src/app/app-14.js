/* ===== v1.12: hyresgästinfo (per fastighet) + total hyresgästvy på Startsida ===== */
const TNF=[['kon','Kontaktperson (namn)','text'],['mob','Mobil','tel'],['tel','Telefon','tel'],['em','E-post','email'],['org','Org.nr','text'],['avs','Avtal start','date'],['ave','Avtal slut','date'],['hyr','Hyra (kr/mån)','text'],['adr','Faktureringsadress','text']];
const TN_NONAME='Uthyrd, ej namngiven';
function tnCollect(q){const L={},free=[];
  Object.entries(q.pl||{}).forEach(([i,k])=>k.r.forEach(r=>{const a=[q.fl[i]||'',r.n||'(namnlöst)',ar(r)];if(r.t)(L[r.t]=L[r.t]||[]).push(a);else free.push(a)}));
  Object.entries(q.rl||{}).forEach(([i,l])=>l.forEach(r=>{if(!r.n&&!rlNum(r.a))return;const a=[q.fl[i]||'',r.n||'(namnlöst)',rlNum(r.a)];if(r.u&&r.t)(L[r.t]=L[r.t]||[]).push(a);else if(r.u)(L[TN_NONAME]=L[TN_NONAME]||[]).push(a);else free.push(a)}));
  return {L,free}}
const tnInfo=(q,n)=>(q.tn&&q.tn[n])||{};
const tnEnc=n=>encodeURIComponent(n).replace(/'/g,'%27');
function tnLink(q,n){if(n===TN_NONAME)return esc(n);const pi=P.indexOf(q),k=tnInfo(q,n).kon,e=tnEnc(n);
  return `<a class="tnl" onclick="tnBox(${pi},'${e}')">${esc(n)}</a><button class="ibtn" title="Visa och fyll i hyresgästinfo" aria-label="Info om ${esc(n)}" onclick="tnBox(${pi},'${e}')">i</button>${k?`<span class="tnk"> · ${esc(k)}</span>`:''}`}
function tnBox(pi,e){const q=P[pi];if(!q)return;const n=decodeURIComponent(e),f=tnInfo(q,n),ro=RO||!!(q.sh&&q.sh.role=='read'),d=ro?' disabled':'',{L}=tnCollect(q),rooms=(L[n]||[]).map(x=>(x[0]?x[0]+': ':'')+x[1]).join(' · ');
  const ar_=(L[n]||[]).reduce((c,x)=>c+x[2],0);
  let h=`<p>Hyresgäst</p><div class="hint" style="margin:-6px 0 12px">${esc(q.n)}${rooms?' · '+esc(rooms):''}${ar_?' · '+ar_.toFixed(1).replace('.',',')+' m²':''}</div><div class="lbl" style="margin-top:0">Hyresgäst / företag</div><input value="${esc(n)}"${d} onchange="tnRen(${pi},'${e}',this.value)">`;
  TNF.forEach(([k,l,t])=>{h+=`<div class="lbl">${l}</div><input type="${t}" value="${esc(f[k]||'')}"${d} onchange="tnSet(${pi},'${e}','${k}',this.value)">`});
  h+=`<div class="lbl">Övrig information</div><textarea rows="4"${d} placeholder="Nycklar, kontaktvägar, avtalsvillkor, anmärkningar..." onchange="tnSet(${pi},'${e}','nt',this.value)">${esc(f.nt||'')}</textarea>`;
  h+=typeof tnDocs=='function'?tnDocs(pi,e,ro):'';
  const tel=(f.mob||f.tel||'').replace(/[^\d+]/g,'');
  h+=`<div class="chips" style="margin-top:14px">${tel?`<a class="btn" href="tel:${tel}">Ring</a>`:''}${f.mob?`<a class="btn" href="sms:${(f.mob||'').replace(/[^\d+]/g,'')}">SMS</a>`:''}${f.em?`<a class="btn" href="mailto:${esc(f.em)}">Mejla</a>`:''}<button class="btn on" onclick="cfx()">Klar</button></div>`;
  modal(h)}
function tnSet(pi,e,k,v){const q=P[pi];if(!q||RO)return;const n=decodeURIComponent(e);q.tn=q.tn||{};const o=q.tn[n]=q.tn[n]||{};v=String(v).trim();if(v)o[k]=v;else delete o[k];if(!Object.keys(o).length)delete q.tn[n];save();render()}
function tnRen(pi,e,v){const q=P[pi];if(!q||RO)return;const o=decodeURIComponent(e);v=String(v).trim();if(!v||v===o)return;
  Object.values(q.pl||{}).forEach(k=>k.r.forEach(r=>{if(r.t===o)r.t=v}));Object.values(q.rl||{}).forEach(l=>l.forEach(r=>{if(r.t===o)r.t=v}));
  if(q.tn&&q.tn[o]){q.tn[v]=Object.assign({},q.tn[o],q.tn[v]||{});delete q.tn[o]}
  save();render();tnBox(pi,tnEnc(v))}
/* Total vy */
let tQ='';
function tnAllRes(){const hv=window.HYV==='v',q_=tQ.trim().toLowerCase(),f1=v=>v.toFixed(1).replace('.',','),rows=[],vac=[];
  [...P].sort((a,b)=>a.n.localeCompare(b.n,'sv')).forEach(q=>{const {L,free}=tnCollect(q);
    Object.keys(L).sort((a,b)=>a.localeCompare(b,'sv')).forEach(n=>rows.push({q,n,a:L[n]}));free.forEach(x=>vac.push({q,x}))});
  const hit=s=>!q_||s.toLowerCase().includes(q_);
  if(hv){const R=vac.filter(v=>hit(v.q.n+' '+v.x[1]+' '+v.x[0]));if(!R.length)return '<div class="card"><div class="row"><span>Inga vakanta lokaler.</span></div></div>';
    return `<table><tr><th>Rum</th><th>Fastighet</th><th>Våning</th><th>Yta (m²)</th></tr>${R.map(v=>`<tr><td>${esc(v.x[1])}</td><td>${esc(v.q.n)}</td><td>${esc(v.x[0])}</td><td>${f1(v.x[2])}</td></tr>`).join('')}<tr><td><b>Totalt vakant</b></td><td></td><td></td><td><b>${f1(sum(R.map(v=>v.x[2])))}</b></td></tr></table>`}
  const R=rows.filter(r=>hit(r.n+' '+r.q.n+' '+Object.values(tnInfo(r.q,r.n)).join(' ')));
  if(!R.length)return '<div class="card"><div class="row"><span>Inga hyresgäster hittades. Fyll i hyresgäst och bocka Uthyrd under Rum och ytor, eller markera rum i planlösningen.</span></div></div>';
  return `<table><tr><th>Hyresgäst / företag</th><th>Fastighet</th><th>Våning</th><th>Rum</th><th>Yta (m²)</th></tr>${R.map(r=>`<tr><td>${tnLink(r.q,r.n)}<div style="color:var(--mu);font-size:12px">${r.a.map(x=>esc((x[0]?x[0]+': ':'')+x[1])).join(' · ')}</div></td><td>${esc(r.q.n)}</td><td>${esc([...new Set(r.a.map(x=>x[0]))].filter(Boolean).join(', '))}</td><td>${r.a.length}</td><td>${f1(sum(r.a.map(x=>x[2])))}</td></tr>`).join('')}<tr><td><b>Totalt uthyrt</b></td><td></td><td></td><td>${R.reduce((c,r)=>c+r.a.length,0)}</td><td><b>${f1(sum(R.flatMap(r=>r.a.map(x=>x[2]))))}</b></td></tr></table>`}
function tnAll(){const rows=P.map(q=>({q,...tnCollect(q)})),u=sum(rows.flatMap(r=>Object.values(r.L).flat().map(x=>x[2]))),v=sum(rows.flatMap(r=>r.free.map(x=>x[2]))),nu=rows.reduce((c,r)=>c+Object.values(r.L).flat().length,0),nv=rows.reduce((c,r)=>c+r.free.length,0),f1=x=>x.toFixed(1).replace('.',','),pc=u+v?Math.round(u/(u+v)*100):0,hv=window.HYV==='v';
  $('pane').innerHTML=`<div class="ph"><div><h2>Hyresgäster</h2><p>Alla hyresgäster och vakanta lokaler i alla fastigheter. Tryck på ett namn eller på i-knappen för att se och fylla i kontaktuppgifter.</p></div></div>
  <div class="kp"><div><b>${f1(u)} m²</b><span>Uthyrt (${nu} rum)</span></div><div><b>${f1(v)} m²</b><span>Vakant (${nv} rum)</span></div><div><b>${pc} %</b><span>Uthyrningsgrad</span></div></div>
  <div class="seg" style="display:flex;gap:6px;margin:14px 0 12px"><button class="btn${hv?'':' pri'}" onclick="HYV='u';render()">Uthyrt (${nu})</button><button class="btn${hv?' pri':''}" onclick="HYV='v';render()">Vakant (${nv})</button></div>
  <div class="chips"><input class="srch" style="max-width:340px" placeholder="Sök hyresgäst, fastighet, rum..." value="${esc(tQ)}" oninput="tQ=this.value;$('tnr').innerHTML=tnAllRes()"></div>
  <div id="tnr">${tnAllRes()}</div>`}
