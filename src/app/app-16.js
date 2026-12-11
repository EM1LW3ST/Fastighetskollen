/* ---- Hoogia-lik förvaltning: avtal, lokaler, ekonomi, ny startsida ---- */
(function(){const i=TNF.findIndex(f=>f[0]=='hyr');TNF.splice(0,0,['lgh','Lägenhets-/lokalnummer','text']);TNF.splice(i+2,0,['upp','Uppsägningstid (mån)','text'],['idx','Indexering (t.ex. KPI)','text'],['dep','Deposition (kr)','text'],['ver','Verksamhet','text'])})();
const hnum=s=>{const v=parseFloat(String(s==null?'':s).replace(/\s/g,'').replace(',','.').replace(/[^\d.\-]/g,''));return isNaN(v)?0:v};
const kr=v=>nf(v)+' kr',m2=v=>v.toFixed(1).replace('.',',')+' m²';
const IC={ten:'M16 11a3 3 0 100-6 3 3 0 000 6zM8 11a3 3 0 100-6 3 3 0 000 6zM2 20c0-3 3-5 6-5s6 2 6 5M14 15c3 0 8 1 8 5',avt:'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6',lok:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',eko:'M4 20V10M10 20V4M16 20v-8M22 20H2',frb:'M13 2L4 14h7l-1 8 9-12h-7z',utr:'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',prt:'M7 8V3h10v5M6 17H4v-7h16v7h-2M7 14h10v7H7z',fst:'M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3'};
const ico=k=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[k]}"/></svg>`;
const gtGo=(t,f)=>{G=true;gt=t=='Lokaler'?'Hyresgäster':t;if(f)AVF=f;render();window.scrollTo(0,0)};
let AVF='all',AQ='',LF='all',LQ='';
function mgData(){const td=iso(0),d90=iso(90),d365=iso(365),T=[],V=[];
  P.forEach((q,pi)=>{const{L,free}=tnCollect(q);
    Object.keys(L).forEach(n=>{const f=tnInfo(q,n),R=L[n],s=f.avs||'',e=f.ave||'',mon=hnum(f.hyr),ar=sum(R.map(x=>x[2]));let st,k;
      if(!s&&!e&&!f.hyr){st='Saknar avtalsuppgifter';k='miss'}
      else if(!e){st='Tillsvidare';k='ok'}
      else if(e<td){st='Utgånget';k='late'}
      else if(e<=d90){st='Går ut inom 3 mån';k='late'}
      else if(e<=d365){st='Går ut inom 12 mån';k='soon'}
      else{st='Pågår';k='ok'}
      T.push({q,pi,n,R,f,s,e,mon,ar,st,k,up:typeof upDay=='function'?upDay(f):'',fk:k=='miss'?'miss':e&&e<td?'ended':e&&e<=d365?'exp12':'ok'})});
    free.forEach(x=>V.push({q,pi,x}))});
  return{T,V}}
const tgx=(k,t)=>`<span class="tg ${k=='late'?'late':k=='soon'?'soon':k=='ok'?'okk':''}">${t}</span>`;
const pg_=(t,s)=>`<div class="ph"><div><h2>${t}</h2><p>${s}</p></div></div>`;
const kp_=a=>`<div class="kp">${a.map(([b,s,c,f])=>`<div ${f?`onclick="${f}" style="cursor:pointer"`:''}><b style="${c||''}">${b}</b><span>${s}</span></div>`).join('')}</div>`;
const seg_=(opts,cur,fn)=>`<div class="seg" style="display:flex;gap:6px;margin:6px 0 12px;flex-wrap:wrap">${opts.map(([k,t])=>`<button class="btn${k==cur?' pri':''}" onclick="${fn}('${k}')">${t}</button>`).join('')}</div>`;

/* Avtal */
function avRes(){const{T}=mgData(),q_=AQ.trim().toLowerCase(),R=T.filter(t=>(AVF=='all'||t.fk==AVF)&&(!q_||(t.n+' '+t.q.n+' '+Object.values(t.f).join(' ')).toLowerCase().includes(q_)))
    .sort((a,b)=>(a.e||'9999')<(b.e||'9999')?-1:(a.e||'9999')>(b.e||'9999')?1:a.n.localeCompare(b.n,'sv'));
  if(!R.length)return '<div class="card"><div class="row"><span>Inga avtal matchar. Fyll i avtalsstart, slut och hyra under hyresgästens info (i-knappen).</span></div></div>';
  const ye=t=>t.mon&&t.ar?nf(t.mon*12/t.ar):'–';
  return `<div class="tbw"><table><tr><th>Hyresgäst</th><th>Fastighet</th><th>Lokaler</th><th>Yta</th><th>Start</th><th>Slut</th><th>Säg upp senast</th><th>Hyra/mån</th><th>kr/m²/år</th><th>Avtalsfil</th><th>Status</th></tr>${R.map(t=>`<tr><td>${tnLink(t.q,t.n)}</td><td>${esc(t.q.n)}</td><td>${t.R.length}</td><td>${nf(t.ar)} m²</td><td>${t.s||'–'}</td><td>${t.e||'–'}</td><td>${t.up?(t.up<iso(0)?`<span class="tg late">${t.up}</span>`:t.up<=iso(90)?`<span class="tg soon">${t.up}</span>`:t.up)+(t.f.upp?`<div style="color:var(--mu);font-size:12px">${esc(t.f.upp)} mån</div>`:''):(t.f.upp?esc(t.f.upp)+' mån':'–')}</td><td>${t.mon?kr(t.mon):'–'}</td><td>${ye(t)}</td><td>${avDocs(t)}</td><td>${tgx(t.k,t.st)}</td></tr>`).join('')}<tr><td><b>Totalt (${R.length})</b></td><td></td><td>${sum(R.map(t=>t.R.length))}</td><td><b>${nf(sum(R.map(t=>t.ar)))} m²</b></td><td></td><td></td><td></td><td><b>${kr(sum(R.map(t=>t.mon)))}</b></td><td></td><td></td></tr></table>`}
function avView(){const{T}=mgData(),c=f=>T.filter(t=>t.fk==f).length;
  $('pane').innerHTML=pg_('Avtal','Alla hyresavtal i alla fastigheter. Uppgifterna fyller du i under hyresgästens info (i-knappen).')
  +kp_([[T.length,'Hyresgäster med avtal'],[c('exp12'),'Går ut inom 12 mån',c('exp12')?'color:#c98a1e':'',"AVF='exp12';render()"],[c('ended'),'Utgångna',c('ended')?'color:#c0594a':'',"AVF='ended';render()"],[c('miss'),'Saknar avtalsuppgifter','',"AVF='miss';render()"]])
  +seg_([['all','Alla'],['exp12','Går ut ≤ 12 mån'],['ended','Utgångna'],['miss','Saknar uppgifter']],AVF,'avF')
  +`<div class="chips"><input class="srch" style="max-width:340px" placeholder="Sök avtal, hyresgäst, fastighet..." value="${esc(AQ)}" oninput="AQ=this.value;$('avr').innerHTML=avRes()"></div><div id="avr">${avRes()}</div>`}
const avF=f=>{AVF=f;render()};

/* Lokaler */
function lkRes(){const{T,V}=mgData(),q_=LQ.trim().toLowerCase(),rows=[];
  T.forEach(t=>t.R.forEach(x=>rows.push({q:t.q,fl:x[0],n:x[1],a:x[2],v:0,t})));V.forEach(v=>rows.push({q:v.q,fl:v.x[0],n:v.x[1],a:v.x[2],v:1}));
  const R=rows.filter(r=>(LF=='all'||(LF=='v')==!!r.v)&&(!q_||(r.n+' '+r.q.n+' '+r.fl+' '+(r.t?r.t.n+' '+Object.values(r.t.f).join(' '):'vakant')).toLowerCase().includes(q_))).sort((a,b)=>a.q.n.localeCompare(b.q.n,'sv')||a.fl.localeCompare(b.fl,'sv',{numeric:true})||a.n.localeCompare(b.n,'sv',{numeric:true}));
  if(!R.length)return '<div class="card"><div class="row"><span>Inget hittades. Rita rum i planlösningen eller lägg till dem under Rum och ytor.</span></div></div>';
  return `<div class="tbw"><table><tr><th>Hyresgäst</th><th>Lgh-/lokalnr</th><th>Fastighet</th><th>Våning</th><th>Yta</th><th>Status</th><th>Lokal</th><th>Förråd / P-plats</th></tr>${R.map(r=>`<tr><td>${r.t?tnLink(r.q,r.t.n):'<span style="color:var(--mu)">–</span>'}</td><td>${r.t&&r.t.f.lgh?esc(r.t.f.lgh):'–'}</td><td>${esc(r.q.n)}</td><td>${esc(r.fl)}</td><td>${m2(r.a)}</td><td>${r.v?'<span class="tg soon">Vakant</span>':'<span class="tg okk">Uthyrd</span>'}</td><td>${esc(r.n)}</td><td>${r.t?esc(fpTxt(r.t.f))||'–':'–'}</td></tr>`).join('')}<tr><td><b>${R.length} lokaler</b></td><td></td><td></td><td></td><td><b>${m2(sum(R.map(r=>r.a)))}</b></td><td></td><td></td><td></td></tr></table></div>`}
function lkView(){const{T,V}=mgData(),u=sum(T.flatMap(t=>t.R.map(x=>x[2]))),v=sum(V.map(x=>x.x[2])),pc=u+v?Math.round(u/(u+v)*100):0;
  $('pane').innerHTML=pg_('Hyresgäster och lokaler','Alla lokaler med status och hyresgäst. Tryck på ett namn eller i-knappen för kontaktuppgifter, lägenhetsnummer och signerat avtal.')
  +kp_([[T.length,'Hyresgäster'],[T.reduce((c,t)=>c+t.R.length,0)+V.length,'Lokaler'],[m2(u),'Uthyrt'],[m2(v),'Vakant',v?'color:#c98a1e':''],[pc+' %','Uthyrningsgrad (yta)']])
  +seg_([['all','Alla'],['u','Uthyrda'],['v','Vakanta']],LF,'lkF')+`<div class="chips"><input class="srch" style="max-width:380px" placeholder="Sök lägenhetsnummer, hyresgäst, lokal, fastighet..." value="${esc(LQ)}" oninput="LQ=this.value;$('lkr').innerHTML=lkRes()"></div><div id="lkr">${lkRes()}</div>`}
const lkF=f=>{LF=f;render()};

/* Ekonomi */
function ekView(){const{T,V}=mgData(),rows=P.map((q,pi)=>{const t=T.filter(x=>x.pi==pi),v=V.filter(x=>x.pi==pi),u=sum(t.map(x=>x.ar)),va=sum(v.map(x=>x.x[2])),mon=sum(t.map(x=>x.mon)),ra=sum(t.filter(x=>x.mon).map(x=>x.ar));
    return{q,n:t.length,u,va,mon,ra,miss:t.filter(x=>!x.mon).length}}),U_=sum(rows.map(r=>r.u)),VA=sum(rows.map(r=>r.va)),MON=sum(rows.map(r=>r.mon)),RA=sum(rows.map(r=>r.ra)),pc=U_+VA?Math.round(VA/(U_+VA)*100):0;
  $('pane').innerHTML=pg_('Ekonomi','Hyresintäkter och nyckeltal per fastighet. Hyran hämtas från hyresgästens info (Hyra kr/mån).')
  +kp_([[kr(MON*12),'Hyresintäkt per år'],[kr(MON),'Per månad'],[RA?nf(MON*12/RA)+' kr':'–','Snitt per m² och år'],[pc+' %','Vakansgrad (yta)',pc>10?'color:#c98a1e':'']])
  +`<div class="tbw"><table><tr><th>Fastighet</th><th>Avtal</th><th>Uthyrt</th><th>Vakant</th><th>Vakansgrad</th><th>Hyra/mån</th><th>Hyra/år</th><th>kr/m²/år</th></tr>${rows.map(r=>`<tr><td><a class="tnl" onclick="goTo(${P.indexOf(r.q)},'Hyresgäster')">${esc(r.q.n)}</a>${r.miss?`<div style="color:#c98a1e;font-size:12px">${r.miss} hyresgäst${r.miss>1?'er':''} saknar hyra</div>`:''}</td><td>${r.n}</td><td>${m2(r.u)}</td><td>${m2(r.va)}</td><td>${r.u+r.va?Math.round(r.va/(r.u+r.va)*100)+' %':'–'}</td><td>${r.mon?kr(r.mon):'–'}</td><td>${r.mon?kr(r.mon*12):'–'}</td><td>${r.ra?nf(r.mon*12/r.ra):'–'}</td></tr>`).join('')}<tr><td><b>Totalt</b></td><td><b>${sum(rows.map(r=>r.n))}</b></td><td><b>${m2(U_)}</b></td><td><b>${m2(VA)}</b></td><td><b>${pc} %</b></td><td><b>${kr(MON)}</b></td><td><b>${kr(MON*12)}</b></td><td><b>${RA?nf(MON*12/RA):'–'}</b></td></tr></table></div>
  <div class="hint" style="margin-top:12px">Tips: fyll i hyra per hyresgäst så blir nyckeltalen rätt. Vakansgrad räknas på yta.</div>`}

/* Startsida: instrumentpanel + genvägar */
function dashHtml(){const{T,V}=mgData(),td=iso(0),u=sum(T.flatMap(t=>t.R.map(x=>x[2]))),v=sum(V.map(x=>x.x[2])),pc=u+v?Math.round(u/(u+v)*100):0,mon=sum(T.map(t=>t.mon)),
   ex=T.filter(t=>t.fk=='exp12').length,en=T.filter(t=>t.fk=='ended').length,miss=T.filter(t=>t.fk=='miss').length,
   late=P.reduce((c,q)=>c+[...q.rem.map(r=>[0,r[1]]),...autoRem(q)].filter(r=>r[1]<td).length,0);
  const C=[['ten','Hyresgäster','Lokaler, status och kontakter',"gtGo('Hyresgäster')"],['avt','Avtal','Start, slut och hyra',"gtGo('Avtal')"],['eko','Ekonomi','Hyra och nyckeltal',"gtGo('Ekonomi')"],['und','Underhåll','Åtgärder och kostnader',"gtGo('Underhåll')"],['frb','Förbrukning','El, värme, vatten',"gtGo('Totalförbrukning')"],['utr','Utrustning','Alla fabrikat',"gtGo('Alla fabrikat')"],['prt','Skriv ut','Informationsblad som PDF',"printBox()"],['fst','Fastigheter','Gå till '+(P[0]?P[0].n:''),"goTo(0,'Översikt')"],['prt','Profil och delning','Bjud in medlemmar','profBox()']];
  return kp_([[pc+' %','Uthyrningsgrad',''],[kr(mon*12),'Hyresintäkt per år','',"gtGo('Ekonomi')"],[ex+en,'Avtal att följa upp',(ex+en)?'color:#c98a1e':'',"gtGo('Avtal','"+(en?'ended':'exp12')+"')"],[miss,'Saknar avtalsuppgifter','',"gtGo('Avtal','miss')"],[late,'Försenade påminnelser',late?'color:#c0594a':'']])
   +`<div class="qn">${C.map(c=>`<button class="qc" onclick="${c[3]}"><span class="qi">${ico(c[0])}</span><b>${c[1]}</b><small>${c[2]}</small></button>`).join('')}</div>`}
(function(){const h0=homeView;homeView=function(){h0.apply(this,arguments);try{$('pane').innerHTML=dashHtml()+$('pane').innerHTML}catch(e){console.error(e)}}})();
/* Avtal som går ut blir påminnelser */
(function(){const a0=autoRem;autoRem=function(q){const r=a0.apply(this,arguments),td=iso(0);try{Object.entries(q.tn||{}).forEach(([n,f])=>{if(ISO(f.ave)&&f.ave>=td)r.push(['Avtal går ut: '+n,f.ave,'Hyresgäster'])})}catch(e){}return r.sort((x,y)=>x[1]<y[1]?-1:1)}})();

/* Signerade avtal (bifogas i fastighetens filer, mapp Avtal) */
const tnDocList=(q,n)=>(q.files||[]).map((f,i)=>({f,i})).filter(x=>x.f.fm=='Avtal'&&x.f.name.startsWith(n+' – '));
function tnDocs(pi,e,ro){const q=P[pi],n=decodeURIComponent(e),L=tnDocList(q,n);
  return `<div class="lbl">Signerat avtal</div><div class="sgrp">${L.map(x=>`<div class="srow"><span style="cursor:pointer" onclick="fk.open(P[${pi}].files[${x.i}].path)">${esc(x.f.name.slice(n.length+3))}<small>Klicka för att öppna</small></span>${ro?'':`<button class="btn ghost" title="Ta bort" onclick="tnDocDel(${pi},'${e}',${x.i})">×</button>`}</div>`).join('')||'<div class="srow"><span class="hint">Inget avtal bifogat ännu.</span></div>'}</div>${ro?'':`<div class="chips" style="margin-top:8px"><button class="btn" onclick="tnDocAdd(${pi},'${e}')">＋ Bifoga avtal</button></div>`}`+(typeof tnHist=='function'?tnHist(pi,e,ro):'')}
function tnDocAdd(pi,e,nb){const q=P[pi],n=decodeURIComponent(e),i=$('fi');i.value='';i.accept='.pdf,image/*,.doc,.docx';i.multiple=true;
  i.onchange=async()=>{for(const x of i.files){const b=await x.arrayBuffer(),nm=n+' – '+x.name;q.files=q.files||[];q.files.push({name:nm,path:await fk.importFile(dir(q),'Avtal',nm,b),img:x.type.startsWith('image/'),fm:'Avtal'})}save();render();if(!nb)tnBox(pi,e)};i.click()}
function tnDocDel(pi,e,i,nb){const q=P[pi],f=q.files[i];if(!f)return;if(!confirm('Ta bort avtalet "'+f.name.slice(decodeURIComponent(e).length+3)+'"? Det går inte att ångra.'))return;try{fk.remove(f.path)}catch(z){}q.files.splice(i,1);save();render();if(!nb)tnBox(pi,e)}
(function(){const r0=tnRen;tnRen=function(pi,e,v){const q=P[pi],o=decodeURIComponent(e),nv=String(v).trim();if(q&&nv&&nv!==o)(q.files||[]).forEach(f=>{if(f.fm=='Avtal'&&f.name.startsWith(o+' – '))f.name=nv+' – '+f.name.slice(o.length+3)});return r0.apply(this,arguments)}})();
(function(){const l0=tnLink;tnLink=function(q,n){const g=tnInfo(q,n).lgh;return l0.apply(this,arguments)+(g?`<span class="tnk"> · Lgh ${esc(g)}</span>`:'')}})();
(function(){const g0=gsearch;gsearch=function(v){g0.apply(this,arguments);const s=String(v).trim().toLowerCase();if(s.length<1)return;let h='';
  P.forEach((q,pi)=>Object.entries(q.tn||{}).forEach(([n,f])=>{if((f.lgh||'').toLowerCase().includes(s)||(s.length>1&&n.toLowerCase().includes(s)))h+=`<button class="prop" onclick="gtGo('Hyresgäster');LQ='${esc(f.lgh||n).replace(/'/g,'')}';render()">${esc(q.n)} › Hyresgäst<small>${f.lgh?'Lgh '+esc(f.lgh)+' · ':''}${esc(n)}</small></button>`}));
  if(h)$('gr').innerHTML+=h}})();

function avDocs(t){const e=tnEnc(t.n),d=tnDocList(t.q,t.n);
  return d.map(x=>`<div style="display:flex;align-items:center;gap:4px;max-width:210px"><a class="tnl" style="overflow:hidden;text-overflow:ellipsis" title="${esc(x.f.name.slice(t.n.length+3))}" onclick="fk.open(P[${t.pi}].files[${x.i}].path)">${esc(x.f.name.slice(t.n.length+3))}</a>${RO?'':`<button class="btn ghost" style="padding:0 6px" title="Ta bort avtalet" onclick="tnDocDel(${t.pi},'${e}',${x.i},1)">×</button>`}</div>`).join('')+(RO?(d.length?'':'<span style="color:var(--mu)">Saknas</span>'):`<button class="btn" style="padding:3px 10px;margin-top:${d.length?4:0}px" onclick="tnDocAdd(${t.pi},'${e}',1)">＋ Bifoga</button>`)}
