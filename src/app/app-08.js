function qrSvg(text,css){const q=qrMake(text);if(!q)return '';const n=q.length;let d='';q.forEach((row,r)=>row.forEach((x,c)=>{if(x)d+=`M${c+4} ${r+4}h1v1h-1z`}));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n+8} ${n+8}" shape-rendering="crispEdges" style="${css||''}"><rect width="${n+8}" height="${n+8}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`}
const cut=(s,n)=>String(s||'').slice(0,n);
let lbO={pi:0,t:'Alla',mk:'Alla',cp:1,sel:null};
const lbItems=()=>P.flatMap((q,pi)=>q.eq.map((e,i)=>({q,e,pi,i}))).filter(x=>(lbO.pi<0||x.pi==lbO.pi)&&(lbO.t=='Alla'||x.e.t==lbO.t)&&(lbO.mk=='Alla'||[x.e.b,x.e.m].join('|')==lbO.mk));
function labelAll(){lbO={pi:-1,t:typeof fT!='undefined'?fT:'Alla',mk:'Alla',cp:1,sel:null};labelBox()}
function labelBox(){const pool=P.flatMap((q,pi)=>q.eq.map(e=>({pi,e}))).filter(x=>lbO.pi<0||x.pi==lbO.pi),ty=[...new Set(pool.map(x=>x.e.t))].sort((a,b)=>a.localeCompare(b,'sv'));
  if(lbO.t!='Alla'&&!ty.includes(lbO.t))lbO.t='Alla';
  const mp={};pool.filter(x=>lbO.t=='Alla'||x.e.t==lbO.t).forEach(x=>{const k=[x.e.b,x.e.m].join('|');mp[k]=(mp[k]||{n:0,l:[x.e.t,x.e.b,x.e.m].filter(Boolean).join(' ')});mp[k].n++});
  if(lbO.mk!='Alla'&&!mp[lbO.mk])lbO.mk='Alla';
  const it=lbItems(),all=lbO.sel==null;
  modal(`<p>Skriv ut etiketter</p><div class="hint" style="margin-bottom:12px">En etikett per utrustning med QR-kod med fabrikat, modell, plats och ID. Välj en typ och en exakt modell, eller bocka för enskilda poster. Passar ark med 3 × 7 etiketter (A4).</div>
  <div class="lbl" style="margin-top:0">Fastighet</div><select onchange="lbO.pi=+this.value;lbO.t='Alla';lbO.mk='Alla';lbO.sel=null;labelBox()"><option value="-1" ${lbO.pi<0?'selected':''}>Alla fastigheter</option>${P.map((x,i)=>`<option value="${i}" ${i==lbO.pi?'selected':''}>${esc(x.n)}</option>`).join('')}</select>
  <div class="lbl">Typ</div><select onchange="lbO.t=this.value;lbO.mk='Alla';lbO.sel=null;labelBox()"><option>Alla</option>${ty.map(x=>`<option ${x==lbO.t?'selected':''}>${esc(x)}</option>`).join('')}</select>
  <div class="lbl">Modell</div><select onchange="lbO.mk=this.value;lbO.sel=null;labelBox()"><option value="Alla">Alla modeller</option>${Object.entries(mp).sort((a,b)=>a[1].l.localeCompare(b[1].l,'sv')).map(([k,v])=>`<option value="${esc(k)}" ${k==lbO.mk?'selected':''}>${esc(v.l)} (${v.n})</option>`).join('')}</select>
  <div class="lbl">Poster <span style="font-weight:400;text-transform:none;letter-spacing:0">· ${it.length} träffar</span></div>
  <div class="sgrp" style="max-height:190px;overflow:auto">${it.map(x=>`<label class="lrw"><input type="checkbox" class="lbc" value="${x.pi}:${x.i}" ${all||lbO.sel.includes(x.pi+':'+x.i)?'checked':''} onchange="lbSel()"><span>${esc([x.e.t,x.e.b,x.e.m].filter(Boolean).join(' '))}<small>${esc(x.q.n)}${x.e.l?' · '+esc(x.e.l):''}</small></span></label>`).join('')||'<div class="srow"><span class="hint">Inga poster matchar.</span></div>'}</div>
  <div class="srow" style="margin-top:6px"><span>Antal etiketter per post<small>T.ex. 2 om du vill ha en extra att sätta på förpackningen.</small></span><input type="number" min="1" max="21" value="${lbO.cp}" style="width:80px" onchange="lbO.cp=Math.max(1,Math.min(21,+this.value||1))"></div>
  <div class="chips" style="margin:14px 0 0"><button class="btn pri" ${it.length?'':'disabled'} onclick="doLabels()">Skapa PDF</button><button class="btn ghost" onclick="cfx()">Avbryt</button></div>`)}
function lbSel(){lbO.sel=[...document.querySelectorAll('.lbc:checked')].map(x=>x.value)}
function buildLabels(list){const e_=esc,cell=({q,e})=>{const tx=['Fastighetskollen',cut(q.n,30),cut([e.t,e.b,e.m].filter(Boolean).join(' '),48),cut(e.l,30),'ID '+e.id].filter(Boolean).join('\n');return `<div class="l"><div class="q">${qrSvg(tx,'width:100%;height:100%')}</div><div class="t"><b>${e_(e.t)}</b><span>${e_([e.b,e.m].filter(Boolean).join(' '))}</span><span>${e_(e.l||'')}</span><small>${e_(q.n)} · ${e.id}</small></div></div>`};
  return `<!doctype html><html lang="sv"><head><meta charset="utf-8"><title>Etiketter</title><style>@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font:8.5pt/1.25 "Segoe UI",Arial,sans-serif;color:#000}.pg{width:210mm;height:297mm;padding:15.1mm 7.2mm;display:grid;grid-template-columns:repeat(3,63.5mm);grid-auto-rows:38.1mm;page-break-after:always}.l{display:flex;gap:2mm;align-items:center;padding:2mm 2.5mm;overflow:hidden}.q{width:24mm;height:24mm;flex:none}.t{min-width:0;display:flex;flex-direction:column;gap:.6mm}.t b{font-size:10.5pt}.t small{color:#555;font-size:7pt;margin-top:1mm}</style></head><body>${list.length?Array.from({length:Math.ceil(list.length/21)},(_,i)=>`<div class="pg">${list.slice(i*21,i*21+21).map(cell).join('')}</div>`).join(''):'<p>Inga poster.</p>'}</body></html>`}
async function doLabels(){const ch=new Set([...document.querySelectorAll('.lbc:checked')].map(x=>x.value)),list=[];lbItems().forEach(x=>{if(ch.has(x.pi+':'+x.i))for(let k=0;k<lbO.cp;k++)list.push(x)});if(!list.length)return;const nm=lbO.pi<0?'Alla fastigheter':P[lbO.pi].n;cfx();try{await fk.pdf(buildLabels(list),nm+' etiketter')}catch(x){toast('Kunde inte skapa etiketterna: '+x.message)}}

/* ---- Flikgrupper ---- */
const TGR=[['Översikt',['Översikt']],['Byggnad',['Planritningar','Hyresgäster','Information']],['Teknik',['Värme','Vatten','El','Hissar','Garageportar','Grindar']],['Drift',['Förbrukning','Påminnelser','Nycklar','Kontakter','Filer']]];
const tgOf=t=>(TGR.find(g=>g[1].includes(t))||TGR[3])[0];const gl={};
function grpHtml(vis){return `<div class="seg grp">${TGR.filter(g=>g[1].some(t=>vis.includes(t))).map(g=>{const f=gl[g[0]]&&vis.includes(gl[g[0]])&&tgOf(gl[g[0]])==g[0]?gl[g[0]]:vis.find(t=>g[1].includes(t));return `<button class="btn ${tgOf(tab)==g[0]?'on':''}" onclick="tab='${f}';tm=false;render()">${g[0]}</button>`}).join('')}</div>`}

/* ---- Konto, profil och synk (Supabase) ---- */
const lsg=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}},lss=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const DEFCFG={url:'https://fgekcanhekogxbsazsri.supabase.co',key:'sb_publishable_0uO9YeDZ23CFubedw26Onw_ztwkqrQ6'};
const cfg=()=>{const c=lsg('fk.cfg')||(window.fk&&fk.cloudCfg?fk.cloudCfg():null)||DEFCFG;return c&&c.url&&c.key?c:null};
const ses=()=>lsg('fk.ses'),syn=()=>Object.assign({on:true,keys:false,seen:null,last:null,dirty:false},lsg('fk.syn')||{}),pname=()=>(lsg('fk.name')||'');
const CLOUD=!(RO||window.__WEB||window.__PREVIEW);
let stT='',SYNCING=false,pTm=null,booted=false;
function stat(t){stT=t;const e=$('pfs');if(e)e.textContent=badgeS()}
const badgeS=()=>!CLOUD?'Finns i appen':!cfg()?'Ställ in synk':!ses()?'Inte inloggad':(stT||'Inloggad')+' · '+ses().em;
function profBadge(){const a=$('avt'),n=$('pfn');if(!a)return;const s=ses(),nm=pname();a.textContent=(nm||(s&&s.em)||'?').charAt(0).toUpperCase();a.classList.toggle('off',!s);n.textContent=nm||'Min profil';$('pfs').textContent=badgeS()}
async function api(path,o){o=o||{};const c=cfg();let r;try{r=await fetch(c.url.replace(/\/+$/,'')+path,{method:o.m||'GET',headers:Object.assign({apikey:c.key,'Content-Type':'application/json'},o.t?{Authorization:'Bearer '+o.t}:{},o.h||{}),body:o.b?JSON.stringify(o.b):undefined})}catch(e){const x=new Error('Ingen anslutning');x.net=1;throw x}
  let j=null;try{j=await r.json()}catch(e){}if(!r.ok){const x=new Error((j&&(j.msg||j.error_description||j.message||j.error))||('Fel '+r.status));x.st=r.status;throw x}return j}
function setSes(j){if(j&&j.access_token){const o=ses()||{};lss('fk.ses',{a:j.access_token,r:j.refresh_token,e:Date.now()+(j.expires_in||3600)*1000-60000,em:(j.user&&j.user.email)||o.em,u:(j.user&&j.user.id)||o.u})}}
async function token(){const s=ses();if(!s)return null;if(Date.now()<s.e)return s.a;
  try{const j=await api('/auth/v1/token?grant_type=refresh_token',{m:'POST',b:{refresh_token:s.r}});setSes(j);return ses().a}catch(e){if(!e.net&&e.st>=400&&e.st<500){lss('fk.ses',null);profBadge()}throw e}}
const svErr=m=>/invalid login/i.test(m)?'Fel e-post eller lösenord.':/already registered|already been registered/i.test(m)?'Det finns redan ett konto med den e-postadressen.':/at least \d+ char/i.test(m)?'Lösenordet måste vara minst 6 tecken.':/valid email|invalid format|Unable to validate email/i.test(m)?'Ogiltig e-postadress.':/database error saving new user/i.test(m)?'Fel inbjudningskod.':/not confirmed/i.test(m)?'Bekräfta din e-post först (länk skickad).':/rate limit|too many/i.test(m)?'För många försök. Vänta en stund.':m;
let am='in';
const authForm=g=>`<div id="af"><input id="ae" type="email" autocomplete="username" placeholder="E-post" value="${esc((lsg('fk.lastem')||''))}" onkeydown="if(event.key=='Enter')$('ap').focus()"><input id="ap" type="password" autocomplete="${am=='in'?'current-password':'new-password'}" placeholder="Lösenord${am=='up'?' (minst 6 tecken)':''}" onkeydown="if(event.key=='Enter')doAuth(${g})">${am=='up'?`<input id="ai" type="text" autocapitalize="characters" autocomplete="off" placeholder="Inbjudningskod" value="${esc(lsg('fk.invite')||'')}" onkeydown="if(event.key=='Enter')doAuth(${g})">`:''}<div class="aem" id="aem"></div><button class="btn pri" style="width:100%;padding:11px" onclick="doAuth(${g})">${am=='in'?'Logga in':'Skapa konto'}</button><div style="display:flex;justify-content:space-between;margin-top:8px"><button class="lnk" onclick="am='${am=='in'?'up':'in'}';${g?'gate()':'profBox()'}">${am=='in'?'Skapa konto':'Jag har redan ett konto'}</button>${am=='in'?`<button class="lnk" onclick="doReset()">Glömt lösenord?</button>`:''}</div></div>`;
const aMsg=(t,ok)=>{const e=$('aem');if(e){e.textContent=t;e.classList.toggle('ok',!!ok)}};
async function doAuth(g){const em=$('ae').value.trim(),pw=$('ap').value;if(!em||!pw)return aMsg('Fyll i e-post och lösenord.');aMsg('Vänta…',1);
  try{lss('fk.lastem',em);
    if(am=='up'){const iv=($('ai')?$('ai').value:'').trim();if(!iv)return aMsg('Fyll i inbjudningskoden.');lss('fk.invite',iv);const j=await api('/auth/v1/signup',{m:'POST',b:{email:em,password:pw,data:{invite:iv}}});if(j&&j.access_token)setSes(j);else{am='in';aMsg('Kontot är skapat. Bekräfta din e-post via länken vi skickat och logga sedan in.',1);return}}
    else setSes(await api('/auth/v1/token?grant_type=password',{m:'POST',b:{email:em,password:pw}}));
    const gt_=$('gate');if(gt_)gt_.remove();cfx();profBadge();await syncStart()}
  catch(e){aMsg(svErr(e.message))}}
async function doReset(){const em=$('ae').value.trim();if(!em)return aMsg('Skriv din e-post först.');try{await api('/auth/v1/recover',{m:'POST',b:{email:em}});aMsg('Vi har skickat en länk för att välja nytt lösenord.',1)}catch(e){aMsg(svErr(e.message))}}
function gate(){let g=$('gate');if(!g){g=document.createElement('div');g.id='gate';g.className='gate';document.body.appendChild(g)}
  g.innerHTML=`<div class="box"><h1>${am=='in'?'Välkommen tillbaka':'Skapa konto'}</h1><div class="hint" style="margin-bottom:16px">Logga in för att ha dina fastigheter på alla dina enheter.</div>${authForm(1)}<div style="text-align:center;margin-top:10px"><button class="lnk" onclick="lss('fk.skip',1);$('gate').remove()">Fortsätt utan konto</button></div></div>`;setTimeout(()=>{const e=$('ae');if(e)e.focus()},50)}
const MIME={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',pdf:'application/pdf',glb:'model/gltf-binary',txt:'text/plain'};
const extOf=n=>{const m=String(n).match(/\.([A-Za-z0-9]{1,8})$/);return m?'.'+m[1].toLowerCase():''},bname=p=>String(p).split(/[\\/]/).pop(),hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function stor(method,rk,body){const c=cfg(),t=await token();let r;
  try{r=await fetch(c.url.replace(/\/+$/,'')+'/storage/v1/object/'+(method=='GET'?'authenticated/':'')+'fk-files/'+(rk.includes('/')?'':ses().u+'/')+rk,{method,headers:Object.assign({apikey:c.key,Authorization:'Bearer '+t},method=='POST'?{'x-upsert':'true','Content-Type':MIME[rk.split('.').pop()]||'application/octet-stream'}:{}),body})}catch(e){const x=new Error('Ingen anslutning');x.net=1;throw x}
  if(!r.ok){let j=null;try{j=await r.json()}catch(e){}const m=(j&&(j.message||j.error))||'';throw new Error(r.status==404&&/bucket/i.test(m)?'Fillagringen är inte inställd. Kör SQL-koden i Min profil.':r.status==403?'Saknar behörighet till fillagringen. Kör SQL-koden i Min profil.':m||('Fel '+r.status))}
  return method=='GET'?r.arrayBuffer():null}
async function fref(path){const m=lsg('fk.rk')||{},up=lsg('fk.up')||{},u=(FB||ses().u)+'/';let rk=m[path];if(rk&&(rk.includes('/')||up[u+rk]))return{rk,name:bname(path)};
  const buf=await fk.read(path);if(!buf||!buf.byteLength)throw new Error('Kunde inte läsa '+bname(path));
  if(!rk){rk=hex(await crypto.subtle.digest('SHA-256',buf))+extOf(path);m[path]=rk;lss('fk.rk',m)}
  stat('Laddar upp '+bname(path)+'…');await stor('POST',rk,buf);up[u+rk]=1;lss('fk.up',up);return{rk,name:bname(path)}}
async function payload(arg){const src=(arg||P).filter(q=>arg||!q.sh),c=cl_(src),k=syn().keys;
  for(let i=0;i<c.length;i++){const q=c[i],o=src[i];
    q.files=[];for(const f of o.files||[]){const r=await fref(f.path);q.files.push({name:f.name,img:f.img,fm:f.fm,rk:r.rk})}
    q.plansR={};for(const[n,pa]of Object.entries(o.plans||{})){const r=await fref(pa);q.plansR[n]={rk:r.rk,name:r.name}}delete q.plans;
    if(o.glb){const r=await fref(o.glb);q.glbR={rk:r.rk,name:r.name}}delete q.glb;delete q.dir;
    q.skpR={};for(const[n,pa]of Object.entries(o.skp||{})){const r=await fref(pa);q.skpR[n]={rk:r.rk,name:r.name}}delete q.skp;
    for(let j=0;j<(q.eq||[]).length;j++){const e=q.eq[j],oe=o.eq[j];delete e.ph;delete e.docs;if(oe&&oe.ph){const r=await fref(oe.ph);e.phR={rk:r.rk,name:r.name}}
      if(oe&&(oe.docs||[]).length){e.docsR=[];for(const d of oe.docs){const r=await fref(d.path);e.docsR.push({rk:r.rk,name:d.name})}}}
    if(!k||arg)q.nk=[]}
  return c}
async function pushNow(){const t=await token();if(!t)return false;SYNCING=true;try{const pl=await payload(),ts=new Date().toISOString(),r=await api('/rest/v1/fk_data?on_conflict=user_id',{m:'POST',t,h:{Prefer:'resolution=merge-duplicates,return=representation'},b:{user_id:ses().u,data:{P:pl},updated_at:ts}}),row=Array.isArray(r)?r[0]:r,s=syn();s.seen=(row&&row.updated_at)||ts;s.last=Date.now();s.dirty=false;lss('fk.syn',s);stat('Synkad '+new Date().toLocaleTimeString('sv-SE',{hour:'2-digit',minute:'2-digit'}));return true}finally{SYNCING=false}}
async function pullRow(){const t=await token();const r=await api('/rest/v1/fk_data?select=data,updated_at',{t});return Array.isArray(r)&&r[0]||null}
