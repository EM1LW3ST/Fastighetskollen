(function(){const d0=draw;draw=function(){d0.apply(this,arguments);objFloat()};
 const r0=render;render=function(){objFloatHide();r0.apply(this,arguments)};
 addEventListener('scroll',objFloatHide,true);addEventListener('resize',objFloatHide);
 addEventListener('keydown',e=>{if(e.key&&e.key.toLowerCase()=='r'&&!e.ctrlKey&&!e.metaKey&&sel&&sel.t=='o'&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')){e.preventDefault();objRot(e.shiftKey?-90:90)}})})();

/* ===== v1.8: samarbete med roller ===== */
let FB=null,shBusy=false,shT=null;
const SHR={owner:'Ägare',edit:'Kan redigera',read:'Kan läsa'};
const shMail=()=>String((ses()&&ses().em)||'').toLowerCase();
const shHash=q=>{const c=Object.assign({},q);delete c.sh;const s=JSON.stringify(c);let h=5381;for(let i=0;i<s.length;i++)h=((h*33)^s.charCodeAt(i))>>>0;return s.length+':'+h};
function roP(){return !!(!G&&P[cur]&&P[cur].sh&&P[cur].sh.role=='read')}
const shErr=e=>stat(e.net?'Offline – synkas senare':'Synkfel: '+e.message);
function pfxRk(q,b){const f=o=>{if(o&&o.rk&&!o.rk.includes('/'))o.rk=b+'/'+o.rk};(q.files||[]).forEach(f);Object.values(q.plansR||{}).forEach(f);Object.values(q.skpR||{}).forEach(f);f(q.glbR);(q.eq||[]).forEach(e=>{f(e.phR);(e.docsR||[]).forEach(f)})}
const shSave=()=>{SYNCING=true;try{save()}finally{SYNCING=false}};
async function shPush(q){const t=await token(),u=ses().u,k=q.sh.k;FB='s/'+k;let d;try{d=(await payload([q]))[0]}finally{FB=null}
  delete d.sh;pfxRk(d,'s/'+k);const ts=new Date().toISOString();let r;
  if(!q.sh.seen)r=await api('/rest/v1/fk_shared',{m:'POST',t,h:{Prefer:'return=representation'},b:{key:k,owner:q.sh.o,data:{q:d},updated_at:ts,updated_by:u}});
  else{r=await api('/rest/v1/fk_shared?key=eq.'+encodeURIComponent(k)+'&updated_at=eq.'+encodeURIComponent(q.sh.seen),{m:'PATCH',t,h:{Prefer:'return=representation'},b:{data:{q:d},updated_at:ts,updated_by:u}});if(!Array.isArray(r)||!r.length)return 'conflict'}
  const row=Array.isArray(r)?r[0]:r;q.sh.seen=(row&&row.updated_at)||ts;q.sh.h=shHash(q);return 'ok'}
async function shPushAll(){if(shBusy||!ses()||!cfg())return;shBusy=true;try{let ch=false;
  for(const q of P.slice()){if(!q.sh||q.sh.role=='read'||!q.sh.seen||shHash(q)==q.sh.h)continue;stat('Synkar delad fastighet…');
    const r=await shPush(q);ch=true;if(r=='conflict'){await shConflict(q)}}
  if(ch)shSave()}finally{shBusy=false}}
async function shConflict(q){const c=cl_(q);delete c.sh;c.id=Date.now();c.n=q.n+' (din version)';c.dir=null;P.push(norm(c));toast('Någon annan ändrade '+q.n+' samtidigt. Din version sparades som en egen fastighet och den delade är uppdaterad.');q.sh.seen='';await shPull(true)}
async function shPull(force){if(!ses()||!cfg())return;const t=await token(),me=shMail(),u=ses().u;let rows;
  try{rows=await api('/rest/v1/fk_shares?select=key,owner,member_email,role',{t})}catch(e){if(e.st==404||/does not exist|schema cache|PGRST20/i.test(e.message))return;throw e}
  const mine=new Map();rows.forEach(r=>{const role=r.owner==u?'owner':(String(r.member_email).toLowerCase()==me?r.role:null);if(role&&(!mine.has(r.key)||role=='owner'))mine.set(r.key,{role,owner:r.owner})});
  let changed=false;const cu=P[cur]&&P[cur].id;
  for(const q of P.slice()){if(!q.sh||mine.has(q.sh.k))continue;
    if(q.sh.role=='owner'&&!q.sh.seen)continue;
    if(q.sh.role=='owner'){delete q.sh;changed=true}else{P.splice(P.indexOf(q),1);changed=true;toast('Du har inte längre åtkomst till '+q.n+'.')}}
  const keys=[...mine.keys()];
  if(keys.length){const data=await api('/rest/v1/fk_shared?select=key,data,updated_at&key=in.('+keys.map(encodeURIComponent).join(',')+')',{t});
    for(const row of data||[]){const m=mine.get(row.key),loc=P.find(q=>q.sh&&q.sh.k==row.key),rq=row.data&&row.data.q;if(!rq)continue;
      if(loc){loc.sh.role=m.role;if(loc.sh.seen===row.updated_at&&!force&&!(m.role=='read'&&shHash(loc)!=loc.sh.h))continue;
        if(m.role!='read'&&shHash(loc)!=loc.sh.h){continue}
        const nq=await mat(rq,loc,false);nq.id=loc.id;nq.sh={k:row.key,o:m.owner,role:m.role,seen:row.updated_at,h:''};nq.sh.h=shHash(nq);P[P.indexOf(loc)]=nq;changed=true}
      else{rq.id=rq.id||Date.now();const nq=await mat(rq,null,false);nq.sh={k:row.key,o:m.owner,role:m.role,seen:row.updated_at,h:''};nq.sh.h=shHash(nq);P.push(nq);changed=true}}}
  if(changed){if(!P.length)P.push(norm({id:Date.now(),n:'Ny fastighet',a:'',y:YR(),ar:'–',fl:['Källare','Plan 1'],D:D0(),rem:[]}));const i=P.findIndex(q=>q.id==cu);cur=i>=0?i:Math.min(cur,P.length-1);shSave();render();build()}}
async function shSyncAll(){if(!CLOUD||!cfg()||!ses())return;try{await shPushAll();await shPull()}catch(e){shErr(e)}}
async function syncStart(){await syncStart0();await shSyncAll()}
async function syncNow(){await shSyncAll();await syncNow0()}
function onSaved(){if(!CLOUD||SYNCING||!ses())return;onSaved0();clearTimeout(shT);if(P.some(q=>q.sh))shT=setTimeout(()=>shPushAll().catch(shErr),3000)}
function ok(i){const q=P[i];if(q&&q.sh)shLeave(q).catch(()=>{});ok0(i)}
async function shLeave(q){const t=await token(),k=encodeURIComponent(q.sh.k);
  if(q.sh.role=='owner'){await api('/rest/v1/fk_shares?key=eq.'+k,{m:'DELETE',t});await api('/rest/v1/fk_shared?key=eq.'+k,{m:'DELETE',t})}
  else await api('/rest/v1/fk_shares?key=eq.'+k+'&member_email=eq.'+encodeURIComponent(shMail()),{m:'DELETE',t})}

/* ---- Dialog ---- */
const shMsg=(t,ok)=>{const e=$('shx');if(e){e.textContent=t;e.className='aem'+(ok?' ok':'')}};
async function collabBox(){if(!CLOUD)return cfm('Samarbete live finns i den installerade appen.');if(!cfg()||!ses())return cfm('Logga in under Min profil först. Samarbete kräver ett konto.');
  const q=P[cur];if(!q)return;let rows=[];
  if(q.sh){try{rows=await api('/rest/v1/fk_shares?select=member_email,role&key=eq.'+encodeURIComponent(q.sh.k)+'&order=created_at',{t:await token()})}catch(e){rows=[]}}
  const own=!q.sh||q.sh.role=='owner';
  modal(`<p>Samarbeta: ${esc(q.n)}</p><div class="hint" style="margin:-8px 0 14px">${q.sh?'Du är <b>'+SHR[q.sh.role]+'</b>. ':''}Alla med åtkomst ser samma fastighet, inklusive foton, ritningar och dokument. Ändringar synkas automatiskt. Nycklar och koder delas aldrig.</div>
  <div class="sgrp">${rows.map(r=>`<div class="srow"><span>${esc(r.member_email)}<small>${SHR[r.role]}</small></span>${own?`<span class="chips" style="margin:0"><select style="width:150px" onchange="shRole('${esc(r.member_email)}',this.value)"><option value="read" ${r.role=='read'?'selected':''}>Kan läsa</option><option value="edit" ${r.role=='edit'?'selected':''}>Kan redigera</option></select><button class="btn ghost" title="Ta bort åtkomst" onclick="shRem('${esc(r.member_email)}')">×</button></span>`:''}</div>`).join('')||'<div class="srow"><span class="hint">Delas inte med någon ännu.</span></div>'}</div>
  ${own?`<div class="lbl">Bjud in</div><div class="chips" style="margin:0"><input id="shm_" type="email" placeholder="kollegans e-post (samma som hens konto)" style="flex:1;min-width:200px" onkeydown="if(event.key=='Enter')shAdd()"><select id="shr_" style="width:150px"><option value="read">Kan läsa</option><option value="edit">Kan redigera</option></select><button class="btn pri" onclick="shAdd()">Bjud in</button></div><div class="hint" style="margin-top:8px">Kollegan måste skapa ett konto med exakt den e-postadressen och logga in i appen. Fastigheten dyker då upp automatiskt.</div>`:''}
  <div class="aem" id="shx"></div><div class="chips" style="margin:16px 0 0">${q.sh?`<button class="btn dng" onclick="shStop()">${own?'Sluta dela':'Lämna'}</button>`:''}<button class="btn on" onclick="cfx()">Klar</button></div>`,560)}
async function shAdd(){const em=$('shm_').value.trim().toLowerCase(),role=$('shr_').value,q=P[cur];
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))return shMsg('Ogiltig e-postadress.');if(em==shMail())return shMsg('Det är ditt eget konto.');
  shMsg('Vänta…',1);try{const t=await token();
    if(!q.sh){q.sh={k:ses().u.slice(0,8)+'-'+q.id,o:ses().u,role:'owner',seen:'',h:''};const r=await shPush(q);if(r!='ok'){delete q.sh;return shMsg('Kunde inte skapa den delade kopian.')}shSave()}
    await api('/rest/v1/fk_shares',{m:'POST',t,b:{key:q.sh.k,owner:ses().u,prop_name:q.n,member_email:em,role}});
    toast('Inbjuden: '+em);collabBox()}
  catch(e){shMsg(/duplicate|23505/i.test(e.message)?'Den adressen har redan åtkomst.':/relation|schema cache|does not exist/i.test(e.message)?'Delningstabellerna saknas. Kör den uppdaterade SQL-koden i Min profil.':svErr(e.message))}}
async function shRole(em,role){try{await api('/rest/v1/fk_shares?key=eq.'+encodeURIComponent(P[cur].sh.k)+'&member_email=eq.'+encodeURIComponent(em),{m:'PATCH',t:await token(),b:{role}});toast('Behörighet ändrad')}catch(e){shMsg(e.message)}collabBox()}
async function shRem(em){try{await api('/rest/v1/fk_shares?key=eq.'+encodeURIComponent(P[cur].sh.k)+'&member_email=eq.'+encodeURIComponent(em),{m:'DELETE',t:await token()})}catch(e){shMsg(e.message)}collabBox()}
function shStop(){const q=P[cur],own=q.sh.role=='owner';cfm(own?`Sluta dela ${esc(q.n)}? Den försvinner från alla du delat med. Du behåller den själv.`:`Lämna ${esc(q.n)}? Den tas bort från den här enheten.`,async()=>{try{await shLeave(q);const i=P.indexOf(q);if(own){delete q.sh;shSave();const s=syn();s.dirty=true;lss('fk.syn',s);onSaved();toast('Delningen är avslutad')}else{P.splice(i,1);cur=Math.max(0,Math.min(cur,P.length-1));if(!P.length)P.push(norm({id:Date.now(),n:'Ny fastighet',a:'',y:YR(),ar:'–',fl:['Källare','Plan 1'],D:D0(),rem:[]}));shSave();render();build()}}catch(e){toast(e.message)}},own?'Ja, sluta dela':'Ja, lämna')}

/* ===== v1.8.1: rumslista + objekt ovanpå importerad bild ===== */
function startOv(){p.pl=p.pl||{};p.pl[fl]=p.pl[fl]||{r:[],d:[],w:[],k:[],o:[]};p.pl[fl].ov=1;tl='k';save();render();setTimeout(()=>{try{home()}catch(e){}},60)}
const rlNum=v=>{const n=parseFloat(String(v).replace(/\s/g,'').replace(',','.'));return isFinite(n)&&n>=0?n:0};
const rlF=v=>(Math.round(v*10)/10).toString().replace('.',',');
function rlSum(){const L=p.rl[fl]||[],tot=L.reduce((c,r)=>c+rlNum(r.a),0),all=Object.values(p.rl).reduce((c,l)=>c+l.reduce((d,r)=>d+rlNum(r.a),0),0);return L.length+' rum · '+rlF(tot)+' m² på '+p.fl[fl]+(Object.keys(p.rl).length>1?' · '+rlF(all)+' m² totalt':'')}
function rlHtml(){p.rl=p.rl||{};const L=p.rl[fl]=p.rl[fl]||[],tot=L.reduce((c,r)=>c+rlNum(r.a),0),all=Object.values(p.rl).reduce((c,l)=>c+l.reduce((d,r)=>d+rlNum(r.a),0),0);
  return `<h2 style="font-size:20px;margin:26px 0 4px">Rum och ytor</h2><div class="hint" style="margin-bottom:10px">Skriv in rummen för ${esc(p.fl[fl])} själv, oberoende av ritningen. Bra när bilden saknar kvadratmeter.</div>
  <datalist id="rtl">${RT.map(x=>`<option value="${x}">`).join('')}</datalist>
  <div class="sgrp" id="rlb">${L.map((r,i)=>`<div class="srow rlr"><input list="rtl" value="${esc(r.n||'')}" placeholder="Rum, t.ex. Kök" onchange="rlSet(${i},'n',this.value)"><input class="rla" inputmode="decimal" value="${r.a===''||r.a==null?'':rlF(rlNum(r.a))}" placeholder="m²" onchange="rlSet(${i},'a',this.value)" onkeydown="if(event.key=='Enter'){this.blur();rlAdd(true)}"><input value="${esc(r.t||'')}" placeholder="Notering eller hyresgäst" onchange="rlSet(${i},'t',this.value)"><button class="btn ghost" title="Ta bort rummet" onclick="rlDel(${i})">×</button></div>`).join('')||'<div class="srow"><span class="hint">Inga rum inlagda för den här våningen.</span></div>'}</div>
  <div class="chips" style="margin:10px 0 0"><button class="btn" onclick="rlAdd()">＋ Lägg till rum</button><span class="hint" id="rls">${rlSum()}</span></div>`}
function rlRef(foc){const e=$('rlfw');if(e){e.innerHTML=rlHtml();if(foc){const n=e.querySelectorAll('.rlr');if(n.length)n[n.length-1].querySelector('input').focus()}}}
function rlSet(i,k,v){const r=p.rl[fl][i];if(!r)return;r[k]=k=='a'?(String(v).trim()===''?'':rlNum(v)):v.trim();save();const e=$('rls');if(e)e.textContent=rlSum()}
function rlAdd(foc){p.rl[fl].push({n:'',a:'',t:''});save();rlRef(true)}
function rlDel(i){p.rl[fl].splice(i,1);save();rlRef()}
(function(){const r0=render;render=function(){r0.apply(this,arguments);if(!G&&tab=='Planritningar'){const h=$('pane');if(h&&!$('rlfw')){const d=document.createElement('div');d.id='rlfw';d.innerHTML=rlHtml();h.appendChild(d)}}}})();

/* ===== v1.8.2: rumsval, m²-suffix, ta bort bild, bildfallback ===== */
window.BC=window.BC||{};
const mimeOf_=n=>({png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',svg:'image/svg+xml',pdf:'application/pdf'})[String(n).split('.').pop().toLowerCase()]||'application/octet-stream';
document.addEventListener('error',async e=>{const t=e.target;if(!t||!/^(img|image)$/i.test(t.tagName))return;const src=t.getAttribute('src')||t.getAttribute('href')||'';if(!src.startsWith('file:')||t.dataset.fb)return;t.dataset.fb=1;
  try{const pa=decodeURIComponent(src.slice(8)),buf=await fk.read(pa);if(!buf)return;const u=URL.createObjectURL(new Blob([buf],{type:mimeOf_(pa)}));window.BC[pa]=u;if(t.tagName.toLowerCase()=='img')t.src=u;else t.setAttribute('href',u)}catch(x){}},true);
function delPlanImg(){const pa=p.plans&&p.plans[fl];if(!pa)return;cfm('Ta bort bilden från '+esc(p.fl[fl])+'? Filen raderas också under Filer.',()=>{try{fk.remove(pa)}catch(e){}p.files=(p.files||[]).filter(f=>f.path!=pa);delete p.plans[fl];if(p.pl&&p.pl[fl])p.pl[fl].ov=0;save();render()},'Ja, ta bort')}
function rlHtml(){p.rl=p.rl||{};const L=p.rl[fl]=p.rl[fl]||[];
  const nm=(r,i)=>{const known=!r.n||RT.includes(r.n);if(known&&!r.c)return `<select onchange="rlPick(${i},this.value)"><option value="">Välj rum…</option>${RT.map(x=>`<option ${x==r.n?'selected':''}>${x}</option>`).join('')}<option value="__">Eget namn…</option></select>`;
    return `<div class="rlc"><input value="${esc(r.n||'')}" placeholder="Eget rumsnamn" onchange="rlSet(${i},'n',this.value)"><button class="btn ghost" title="Välj ur listan" onclick="rlList(${i})">▾</button></div>`};
  return `<h2 style="font-size:20px;margin:26px 0 4px">Rum och ytor</h2><div class="hint" style="margin-bottom:10px">Välj rum ur listan eller skriv eget namn och fyll i ytan för ${esc(p.fl[fl])}. Oberoende av ritningen, bra när bilden saknar kvadratmeter.</div>
  <div class="sgrp" id="rlb">${L.length?`<div class="srow rlr rlh"><span>Rum</span><span>Yta</span><span>Notering eller hyresgäst</span><span></span></div>`:''}${L.map((r,i)=>`<div class="srow rlr">${nm(r,i)}<label class="rla"><input inputmode="decimal" value="${r.a===''||r.a==null?'':rlF(rlNum(r.a))}" placeholder="0" onchange="rlSet(${i},'a',this.value)" onkeydown="if(event.key=='Enter'){this.blur();rlAdd(true)}"><b>m²</b></label><input value="${esc(r.t||'')}" placeholder="Valfritt" onchange="rlSet(${i},'t',this.value)"><button class="btn ghost" title="Ta bort rummet" onclick="rlDel(${i})">×</button></div>`).join('')||'<div class="srow"><span class="hint">Inga rum inlagda för den här våningen.</span></div>'}</div>
  <div class="chips" style="margin:10px 0 0"><button class="btn" onclick="rlAdd()">＋ Lägg till rum</button><span class="hint" id="rls">${rlSum()}</span></div>`}
