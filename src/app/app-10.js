const extL=n=>{const m=String(n).match(/\.([A-Za-z0-9]+)$/);return m?m[1].toUpperCase():'FIL'};
const isDraw=n=>/\.(pdf|png|jpe?g|skp)$/i.test(n);
const pdfEmbed0=u=>`<embed data-fp="${esc(u)}" src="${U_(u)}#view=FitH" type="application/pdf" style="width:100%;height:74vh;border:0;border-radius:12px;background:#fff"><div class="hint" style="margin-top:8px">Syns inte PDF:en? <button class="btn" onclick="fk.open(P[cur].plans[fl])">Öppna i PDF-läsare</button></div>`;
const skpNote=()=>{const s=(p.skp||{})[fl];if(!s)return '';return `<div class="card wide" style="margin-bottom:12px"><div class="row"><div>SketchUp-fil: <b>${esc(bname(s))}</b><small style="display:block;color:var(--mu)">SketchUp-filer kan inte visas i appen. Exportera en PNG eller PDF ur SketchUp (Arkiv › Exportera › 2D-grafik) och importera den här.</small></div><div class="chips" style="margin:0"><button class="btn pri keep" onclick="fk.open(P[cur].skp[fl])">Öppna i SketchUp</button><button class="btn ghost" onclick="delete P[cur].skp[fl];save();render()">Ta bort</button></div></div></div>`};
function planAs(i){modal(`<p>Använd som planritning</p><div class="lbl" style="margin-top:0">Våning</div><select id="paf">${p.fl.map((x,j)=>`<option value="${j}" ${j==fl?'selected':''}>${esc(x)}</option>`).join('')}</select><div class="chips" style="margin:16px 0 0"><button class="btn pri" onclick="usePlan(${i})">Använd</button><button class="btn ghost" onclick="cfx()">Avbryt</button></div>`)}
function usePlan(i){const f=P[cur].files[i],n=+$('paf').value;if(/\.skp$/i.test(f.name)){P[cur].skp=P[cur].skp||{};P[cur].skp[n]=f.path}else P[cur].plans[n]=f.path;fl=n;cfx();save();tab='Planritningar';render()}

/* ---- Objekt i planritningen ---- */
const OC={wet:'#3a86b8',cold:'#2f9e73',dry:'#7a8780',heat:'#d9775e'};
const oRc=(w,h,C,x=0,y=0,rx=.4)=>`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="${rx}" fill="var(--pn)" stroke="${C}" stroke-width=".35"/>`;
const oCi=(r,C,x=0,y=0,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f||'none'}" stroke="${C}" stroke-width=".3"/>`;
const oLn=(x1,y1,x2,y2,C)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C}" stroke-width=".3"/>`;
const oTx=(t,C,y=0,s=1.4)=>`<text x="0" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${s}" font-weight="700" fill="${C}">${t}</text>`;
const OBJ={
 'Handfat':{w:3,h:2.4,c:'wet',e:'Handfat',d:(w,h,C)=>oRc(w,h,C,0,0,.6)+`<ellipse cx="0" cy=".25" rx="${w*.32}" ry="${h*.28}" fill="none" stroke="${C}" stroke-width=".3"/>`+oCi(.22,C,0,-h/2+.45,C)},
 'Toalett':{w:2.2,h:3.6,c:'wet',e:'Toalett',d:(w,h,C)=>oRc(w-.4,1,C,0,-h/2+.5,.3)+`<ellipse cx="0" cy="${.55}" rx="${w*.42}" ry="${h*.33}" fill="var(--pn)" stroke="${C}" stroke-width=".35"/>`},
 'Dusch':{w:4.5,h:4.5,c:'wet',e:'Dusch',d:(w,h,C)=>oRc(w,h,C)+oLn(-w/2,-h/2,w/2,h/2,C)+oLn(w/2,-h/2,-w/2,h/2,C)+oCi(.5,C,0,0,'var(--pn)')},
 'Badkar':{w:8.5,h:3.5,c:'wet',e:'Badkar',d:(w,h,C)=>oRc(w,h,C,0,0,1.2)+oRc(w-1.4,h-1.2,C,0,0,1)+oCi(.3,C,-w/2+.9,0,C)},
 'Diskho':{w:6,h:3,c:'wet',e:'Diskho',d:(w,h,C)=>oRc(w,h,C)+oRc(2.3,h-1,C,-1.4,.1,.4)+oRc(1.7,h-1,C,1.7,.1,.4)+oCi(.22,C,0,-h/2+.4,C)},
 'Diskmaskin':{w:3,h:3,c:'wet',e:'Diskmaskin',d:(w,h,C)=>oRc(w,h,C)+oLn(-w/2+.4,-.4,w/2-.4,-.4,C)+oLn(-w/2+.4,.5,w/2-.4,.5,C)+oLn(-w/2,h/2-.35,w/2,h/2-.35,C)},
 'Kylskåp':{w:3,h:3,c:'cold',e:'Kylskåp',d:(w,h,C)=>oRc(w,h,C)+oTx('K',C)},
 'Frysskåp':{w:3,h:3,c:'cold',e:'Frys',d:(w,h,C)=>oRc(w,h,C)+oTx('F',C,.2)+oTx('*',C,-.9,1.6)},
 'Kombiskåp':{w:3,h:3.4,c:'cold',e:'Kyl/frys',d:(w,h,C)=>oRc(w,h,C)+oLn(-w/2,-.4,w/2,-.4,C)+oTx('F',C,-1,1.2)+oTx('K',C,.9,1.2)},
 'Tvättmaskin':{w:3,h:3,c:'wet',e:'Tvättmaskin',d:(w,h,C)=>oRc(w,h,C)+oCi(1,C,0,.35)+oCi(.5,C,0,.35)+oCi(.2,C,w/2-.5,-h/2+.5,C)},
 'Torktumlare':{w:3,h:3,c:'dry',e:'Torktumlare',d:(w,h,C)=>oRc(w,h,C)+oCi(1,C,0,.35)+`<path d="M-.6 .35q.3-.5.6 0t.6 0" fill="none" stroke="${C}" stroke-width=".25"/>`+oCi(.2,C,w/2-.5,-h/2+.5,C)},
 'Torkskåp':{w:3,h:3.6,c:'dry',e:'Torkskåp',d:(w,h,C)=>oRc(w,h,C)+[-1,-.2,.6,1.4].map(y=>oLn(-w/2+.4,y,w/2-.4,y,C)).join('')},
 'Spis':{w:3,h:3,c:'dry',e:'Spis',d:(w,h,C)=>oRc(w,h,C)+[[-.75,-.75],[.75,-.75],[-.75,.6],[.75,.6]].map(([x,y])=>oCi(.5,C,x,y)).join('')+oLn(-w/2+.4,h/2-.3,w/2-.4,h/2-.3,C)},
 'Köksfläkt':{w:3,h:2,c:'dry',e:'Köksfläkt',d:(w,h,C)=>oRc(w,h,C)+oCi(.6,C)+oLn(-.6,0,.6,0,C)+oLn(0,-.6,0,.6,C)},
 'Element':{w:6,h:1,c:'heat',e:'Element',d:(w,h,C)=>oRc(w,h,C,0,0,.2)+Array.from({length:9},(_,i)=>oLn(-w/2+.6+i*.6,-h/2+.15,-w/2+.6+i*.6,h/2-.15,C)).join('')},
 'Varmvattenberedare':{w:3,h:3,c:'heat',e:'Varmvattenberedare',d:(w,h,C)=>oCi(1.5,C,0,0,'var(--pn)')+oTx('VV',C,0,1.2)}
};
let ot='Kylskåp';
const objG=o=>{const d=OBJ[o.t];if(!d)return '';const C=OC[d.c];return `<g transform="translate(${o.x} ${o.y}) rotate(${o.r||0})"><title>${esc(o.n||o.t)}</title>${d.d(d.w,d.h,C)}</g>`};
const selObj=o=>{const d=OBJ[o.t]||{w:3,h:3};return `<rect transform="translate(${o.x} ${o.y}) rotate(${o.r||0})" x="${-d.w/2-.7}" y="${-d.h/2-.7}" width="${d.w+1.4}" height="${d.h+1.4}" fill="none" stroke="var(--au)" stroke-width=".5" stroke-dasharray="1.5 1"/>`};
const inO=(o,x,y)=>{const d=OBJ[o.t];if(!d)return false;const a=-(o.r||0)*Math.PI/180,dx=x-o.x,dy=y-o.y,rx=dx*Math.cos(a)-dy*Math.sin(a),ry=dx*Math.sin(a)+dy*Math.cos(a);return Math.abs(rx)<=d.w/2+.5&&Math.abs(ry)<=d.h/2+.5};
const opalHtml=()=>`<div class="lyr" style="gap:8px"><div class="opal">${Object.entries(OBJ).map(([k,d])=>`<button class="ob ${k==ot?'on':''}" title="${k}" onclick="ot='${k}';render()"><svg viewBox="${-d.w/2-.8} ${-d.h/2-.8} ${d.w+1.6} ${d.h+1.6}" width="44" height="34">${d.d(d.w,d.h,OC[d.c])}</svg><span>${k}</span></button>`).join('')}</div><div class="hint">Klicka i ritningen för att placera <b>${ot}</b>. Markera ett objekt för att rotera det eller koppla det till en utrustningspost.</div></div>`;
function roomEq(r){const k=ck(),c={};(k.o||[]).forEach(o=>{if(o.x>=r.x&&o.x<=r.x+r.w&&o.y>=r.y&&o.y<=r.y+r.h)c[o.t]=(c[o.t]||0)+1});const t=Object.entries(c).map(([n,v])=>v+' '+n.toLowerCase()).join(', ');return t?`<span class="hint" style="margin-left:8px">I rummet: ${esc(t)}</span>`:''}
function locEq(id,qq){qq=qq||p;for(const[f,k]of Object.entries(qq.pl||{}))for(let i=0;i<(k.o||[]).length;i++)if(k.o[i].q==id)return{q:qq,fl:+f,i};return null}
function showOnPlan(id){const l=locEq(id);if(!l)return;G=false;tab='Planritningar';fl=l.fl;sel={t:'o',i:l.i};tl='s';render()}
function objPanel(o){const e=o.q&&p.eq.find(x=>x.id==o.q),eqs=p.eq.map(x=>`<option value="${x.id}" ${o.q==x.id?'selected':''}>${esc([x.t,x.b,x.m].filter(Boolean).join(' ')+(x.l?' ('+x.l+')':''))}</option>`).join('');
  return `<input style="width:170px" value="${esc(o.n||'')}" onchange="ed('n',this.value)"><button class="btn" onclick="ed('r',${((o.r||0)+90)%360})">↻ Rotera</button><select style="width:240px" onchange="ed('q',this.value)"><option value="">Koppla till utrustning…</option>${eqs}</select>${e?`<button class="btn" onclick="openEqFromPlan('${e.id}')">Visa posten</button>`:`<button class="btn" onclick="objEq()">Skapa utrustningspost</button>`}`}
function objEq(){const k=ck(),o=k.o[sel.i],r=k.r.find(r=>o.x>=r.x&&o.x<=r.x+r.w&&o.y>=r.y&&o.y<=r.y+r.h),e={t:OBJ[o.t].e,b:'',m:'',l:r?r.n:'',d:'',g:'',s:'OK',n:'',id:nid()};p.eq.unshift(e);ed('q',e.id);toast('Utrustningspost skapad. Fyll i fabrikat och modell under Information.')}
function openEqFromPlan(id){const i=p.eq.findIndex(x=>x.id==id);if(i<0)return;tab='Information';render();eqBox(i)}

/* ---- Detaljer: historik och dokument ---- */
function eqBox(i){const e=p.eq[i];if(!e)return;eqI=i;e.h=e.h||[];e.docs=e.docs||[];const loc=locEq(e.id);
  modal(`<p>${esc([e.t,e.b,e.m].filter(Boolean).join(' ')||'Utrustning')}</p><div class="hint" style="margin:-8px 0 14px">${esc(e.l||'Ingen plats angiven')} · ID ${e.id}</div>
  <div class="sgrp"><div class="srow"><span>Foto</span><div class="chips" style="margin:0">${e.ph?`<img class="eqi" src="${U_(e.ph)}" alt="" onclick="phView(${i})">`:''}<button class="btn" onclick="cfx();phAdd(${i})">${e.ph?'Byt foto':'Lägg till foto'}</button></div></div>
  <div class="srow"><span>Placering på ritning<small>${loc?esc(p.fl[loc.fl])+', klicka för att visa':'Ej placerad. Lägg ut ett objekt i planritningen och koppla det hit.'}</small></span>${loc?`<button class="btn" onclick="cfx();showOnPlan('${e.id}')">Visa</button>`:''}</div></div>
  <h2 style="font-size:17px;margin:18px 0 8px">Historik</h2><div class="chips" style="margin:0 0 8px"><input type="date" id="hd_" value="${iso(0)}" style="width:150px"><input id="ht_" placeholder="Vad hände? T.ex. bytte pump, service" style="flex:1" onkeydown="if(event.key=='Enter')hAdd(${i})"><button class="btn pri" onclick="hAdd(${i})">Lägg till</button></div>
  <div class="sgrp">${e.h.map((x,j)=>`<div class="srow"><span>${esc(x.t)}<small>${x.d}</small></span><button class="btn ghost" title="Ta bort" onclick="hDel(${i},${j})">×</button></div>`).join('')||'<div class="srow"><span class="hint">Ingen historik ännu.</span></div>'}</div>
  <h2 style="font-size:17px;margin:18px 0 8px">Dokument</h2><div class="sgrp">${e.docs.map((x,j)=>`<div class="srow"><span style="cursor:pointer" onclick="fk.open(p.eq[${i}].docs[${j}].path)">${esc(x.name)}<small>Klicka för att öppna</small></span><button class="btn ghost" title="Ta bort" onclick="dDel(${i},${j})">×</button></div>`).join('')||'<div class="srow"><span class="hint">Inga dokument. Lägg till manual, garantibevis eller faktura.</span></div>'}</div>
  <div class="chips" style="margin:14px 0 0"><button class="btn" onclick="cfx();eqI=${i};pick('eqdoc')">＋ Lägg till dokument</button><button class="btn on" onclick="cfx()">Klar</button></div>`,640)}
function eqRef(){const t=$('eqt');if(t)t.innerHTML=eqTable()}
function hAdd(i){const t=$('ht_').value.trim(),d=$('hd_').value;if(!t||!d)return;const e=p.eq[i];e.h.push({d,t});e.h.sort((a,b)=>a.d<b.d?1:-1);save();eqRef();eqBox(i)}
function hDel(i,j){p.eq[i].h.splice(j,1);save();eqRef();eqBox(i)}
function dDel(i,j){const d=p.eq[i].docs[j];try{fk.remove(d.path)}catch(x){}p.eq[i].docs.splice(j,1);save();eqRef();eqBox(i)}

/* ---- Kalender (.ics) ---- */
const icsE=t=>String(t).replace(/\\/g,'\\\\').replace(/;/g,'\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
const icsF=l=>{let o='';while(l.length>70){o+=l.slice(0,70)+'\r\n ';l=l.slice(70)}return o+l};
function buildIcs(pi){const now=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Fastighetskollen//SV','CALSCALE:GREGORIAN','X-WR-CALNAME:Fastighetskollen'];
  P.forEach((q,qi)=>{if(pi>=0&&qi!=pi)return;[...q.rem.map((r,ri)=>[r[0],r[1],r[2]||0,'m'+ri]),...autoRem(q).map((r,ri)=>[r[0],r[1],0,'a'+ri])].forEach(([t,d,rp,k])=>{if(!ISO(d))return;const d2=d.replace(/-/g,''),nx=addM(d,0),dn=new Date(d+'T12:00:00Z');dn.setUTCDate(dn.getUTCDate()+1);
    L.push('BEGIN:VEVENT','UID:'+q.id+'-'+k+'-'+d2+'@fastighetskollen',...[`DTSTAMP:${now}`,`DTSTART;VALUE=DATE:${d2}`,`DTEND;VALUE=DATE:${dn.toISOString().slice(0,10).replace(/-/g,'')}`].map(x=>x),icsF('SUMMARY:'+icsE(q.n+': '+t)),icsF('DESCRIPTION:'+icsE('Fastighet: '+q.n)));
    if(rp)L.push('RRULE:FREQ=MONTHLY;INTERVAL='+rp);L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Påminnelse','TRIGGER:-P7D','END:VALARM','END:VEVENT')})});
  L.push('END:VCALENDAR');return L.join('\r\n')+'\r\n'}
async function exportIcs(pi){const txt=buildIcs(pi),nm=pi<0?'Fastighetskollen-paminnelser':P[pi].n+'-paminnelser';let ok=false;
  try{if(fk.saveText)ok=await fk.saveText(nm,'ics',txt)}catch(e){}
  if(!fk.saveText){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/calendar'}));a.download=nm+'.ics';a.click();ok=true}
  if(ok)toast('Kalenderfilen är sparad. Öppna den för att lägga in påminnelserna i din kalender.')}

/* ---- Import/pick ---- */
function pick(w){const i=$('fi');i.value='';i.accept=w=='glb'?'.glb':w=='plan'?'.png,.jpg,.jpeg,.pdf,.skp,image/*':w=='eqimg'?'image/*':w=='eqx'?'.xlsx,.csv,.tsv,.txt':'*';i.multiple=w=='file'||w=='eqdoc';i.onchange=async()=>{
  if(w=='eqx'){if(i.files[0])await impFile(i.files[0]);return}
  const pp=P[cur],f=fx(pp);for(const x of i.files){const b=await x.arrayBuffer();
    if(w=='glb'){pp.glb=await fk.importFile(dir(pp),'3D-modell',x.name,b);build()}
    else if(w=='plan'){const pa=await fk.importFile(dir(pp),'Planritningar',x.name,b);if(/\.skp$/i.test(x.name)){pp.skp=pp.skp||{};pp.skp[fl]=pa}else pp.plans[fl]=pa;if(!pp.files.some(z=>z.path==pa))pp.files.push({name:x.name,path:pa,img:x.type.startsWith('image/'),fm:'Ritningar'});if(/\.pdf$/i.test(x.name))await pdfAuto(pp,x.name,b,pa)}
    else if(w=='eqimg'){const e=pp.eq[eqI];if(e){if(e.ph){try{fk.remove(e.ph)}catch(z){}}e.ph=await fk.importFile(dir(pp),'Utrustning',x.name,b)}}
    else if(w=='eqdoc'){const e=pp.eq[eqI];if(e)(e.docs=e.docs||[]).push({name:x.name,path:await fk.importFile(dir(pp),'Utrustning',x.name,b)})}
    else{const fm=f.fm=='Alla'?'Övrigt':f.fm;pp.files.push({name:x.name,path:await fk.importFile(dir(pp),fm,x.name,b),img:x.type.startsWith('image/'),fm})}}
  save();render();if(w=='eqdoc')eqBox(eqI)};i.click()}

/* ===== v1.7.1: flytande objektverktyg ===== */
function objFloatHide(){const e=$('ofl');if(e)e.remove()}
function objFloat(){objFloatHide();if(!sel||sel.t!='o'||typeof ck!='function'||RO)return;const k=ck(),o=k&&(k.o||[])[sel.i],s=$('ps');if(!o||!s||!s.getScreenCTM)return;
  const pt=s.createSVGPoint();pt.x=o.x;pt.y=o.y;const q=pt.matrixTransform(s.getScreenCTM()),r=s.getBoundingClientRect();
  if(q.x<r.left||q.x>r.right||q.y<r.top||q.y>r.bottom)return;
  const d=document.createElement('div');d.id='ofl';d.className='ofl';
  d.innerHTML=`<button title="Rotera åt vänster (R)" onclick="objRot(-90)">↺</button><button title="Rotera 90° (R)" onclick="objRot(90)">↻</button><button class="x" title="Ta bort (Delete)" onclick="delSel()">🗑</button>`;
  d.style.left=Math.round(q.x)+'px';d.style.top=Math.round(Math.max(r.top+4,q.y-58))+'px';document.body.appendChild(d)}
function objRot(a){if(!sel||sel.t!='o')return;const o=ck().o[sel.i];if(!o)return;hp();o.r=(((o.r||0)+a)%360+360)%360;save();draw();panel()}
