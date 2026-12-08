function gsearch(q){q=q.trim().toLowerCase();const r=[];
  if(q.length>1)P.forEach((pp,pi)=>{const add=(tb,t)=>{if(r.length<14&&String(t).toLowerCase().includes(q))r.push([pi,tb,t])};
    add('Översikt',pp.n);add('Översikt',pp.a||'');
    pp.eq.forEach(e=>add('Information',[e.t,e.b,e.m,e.l,e.id].filter(Boolean).join(' · ')));
    Object.entries(MD).forEach(([tb,m])=>pp[m.data].forEach(o=>add(tb,[o.n,o.fab,o.fi,o.mod,o.tel,o.roll].filter(Boolean).join(' · '))));
    (pp.nk||[]).forEach(o=>add('Nycklar',[o.n,o.t,o.p].filter(Boolean).join(' · ')));
    Object.entries(pp.D).forEach(([tb,R])=>R.forEach(x=>add(tb,x[0]+': '+x[1])));
    Object.values(pp.pl||{}).forEach(k=>k.r.forEach(rr=>{if(rr.t)add('Hyresgäster',rr.t+' · '+rr.n)}))});
  $('gr').innerHTML=r.map(x=>`<button class="prop" onclick="goTo(${x[0]},'${x[1]}')">${esc(P[x[0]].n)} › ${x[1]}<small>${esc(x[2])}</small></button>`).join('')}
function goTo(pi,tb){G=false;cur=pi;tab=tb;E=false;fl=1;$('gs').value='';$('gr').innerHTML='';const pp=P[pi];if(!pp.tabs.includes(tb))pp.tabs.push(tb);render();build()}

/* Delning */
function shareBox(){if(window.__WEB)return cfm('Delning av fastigheter och förhandsvisning finns i den installerade appen. Här kan du dela själva sidan med dess länk.');
  $('mo').innerHTML=`<div class="mo"><div style="max-width:560px"><p>Dela med kollegor</p><div class="lbl" style="margin-top:0">Välj fastigheter</div><div class="sl">${P.map((q,i)=>`<label><input type="checkbox" class="sc" value="${i}" checked> ${esc(q.n)}</label>`).join('')}</div><div class="shb">${CLOUD?'<button class="btn" onclick="collabBox()">Samarbeta live</button><span>Dela den valda fastigheten med kollegors konton som läsare eller redigerare. Ändringar synkas automatiskt.</span>':''}<button class="btn pri" onclick="shExp()">Skicka fastigheter</button><span>Sparar en .fkdata-fil med all information och dina filer. Kollegan väljer Dela › Ta emot fastigheter i sin app.</span><button class="btn" onclick="shImp()">Ta emot fastigheter</button><span>Läser in en .fkdata-fil du fått av en kollega.</span><button class="btn" onclick="shPrev()">Förhandsvisning</button><span>Skapar en enda HTML-fil som kollegor öppnar i webbläsaren utan installation. Ändringar där sparas bara hos dem.</span></div><div class="hint" id="shm" style="min-height:18px;margin:12px 0"></div><button class="btn on" onclick="cfx()">Stäng</button></div></div>`}
const selP=()=>[...document.querySelectorAll('.sc:checked')].map(x=>P[+x.value]);
const msg=t=>{const m=$('shm');if(m)m.textContent=t};
const cl_=a=>JSON.parse(JSON.stringify(a));
async function shExp(){const a=selP();if(!a.length)return msg('Välj minst en fastighet.');msg((await fk.exportPkg(cl_(a).map(q=>(delete q.sh,q))))?'Filen är sparad. Skicka den till din kollega.':'Avbrutet eller inte tillgängligt här.')}
async function shImp(){const r=await fk.importPkg();if(!r||!r.props)return msg('Ingen fil vald.');r.props.forEach((q,i)=>{delete q.sh;q.id=Date.now()+i;if(P.some(x=>x.n==q.n))q.n+=' (importerad)';P.push(norm(q))});save();render();msg(r.props.length+' fastighet(er) importerade.')}
async function shPrev(){const a=selP();if(!a.length)return msg('Välj minst en fastighet.');const c=cl_(a);c.forEach(q=>{delete q.sh;q.files=[];q.plans={};delete q.glb});msg((await fk.preview(JSON.stringify({P:c})))?'Förhandsvisningen är sparad. Skicka HTML-filen till kollegorna.':'Avbrutet eller inte tillgängligt här.')}

/* Alla fabrikat (alla fastigheter) */
let fQ='',fT='Alla',fB='Alla',fP='Alla',fS='Alla',fM='alla',grp=[];
const allRows=()=>P.flatMap((q,pi)=>q.eq.map(e=>({...e,pn:q.n,pi})));
function eqFilter(){const w=fQ.toLowerCase().split(/\s+/).filter(Boolean);return allRows().filter(r=>(fT=='Alla'||r.t==fT)&&(fB=='Alla'||r.b==fB)&&(fP=='Alla'||r.pn==fP)&&(fS=='Alla'||r.s==fS)&&w.every(x=>[r.t,r.b,r.m,r.l,r.n,r.s,r.pn].join(' ').toLowerCase().includes(x)))}
function allEqRes(){const R=eqFilter(),pr=new Set(R.map(r=>r.pn)),head=`<div class="hint" style="margin:0 0 10px">${R.length} träffar · ${pr.size} fastigheter</div>`;
  if(!R.length)return head+'<div class="empty">Inga träffar. Pröva ett annat sökord eller nollställ filtren.</div>';
  const chip=x=>`<span class="tg" style="color:${stc(x)};border-color:${stc(x)}">${x}</span>`;
  if(fM=='alla')return head+`<div class="tw"><table class="tb2 at"><thead><tr><th>Fastighet</th><th>Typ</th><th>Fabrikat</th><th>Modell</th><th>Plats / hyresgäst</th><th>Installerad</th><th>Garanti t.o.m.</th><th>Status</th></tr></thead><tbody>${R.map(r=>`<tr title="Öppna i fastigheten" onclick="goTo(${r.pi},'Information')"><td>${esc(r.pn)}</td><td>${esc(r.t)}</td><td>${esc(r.b||'–')}</td><td>${esc(r.m||'–')}</td><td>${esc(r.l||'–')}</td><td>${r.d||'–'}</td><td>${r.g||'–'}</td><td>${chip(r.s)}</td></tr>`).join('')}</tbody></table></div>`;
  const g={};R.forEach(r=>{const k=[r.t,r.b,r.m].join('|').toLowerCase();const o=g[k]=g[k]||{t:r.t,b:r.b,m:r.m,n:0,pp:{},l:[]};o.n++;o.pp[r.pn]=(o.pp[r.pn]||0)+1;if(r.l&&!o.l.includes(r.l))o.l.push(r.l)});
  grp=Object.values(g).sort((a,b)=>(a.t+a.b+a.m).localeCompare(b.t+b.b+b.m,'sv'));
  return head+`<div class="tw"><table class="tb2 at"><thead><tr><th>Typ</th><th>Fabrikat</th><th>Modell</th><th>Antal</th><th>Fastigheter</th><th>Platser</th></tr></thead><tbody>${grp.map((o,i)=>`<tr title="Visa alla poster av den här sorten" onclick="drill(${i})"><td>${esc(o.t)}</td><td>${esc(o.b||'–')}</td><td>${esc(o.m||'–')}</td><td><b>${o.n}</b></td><td>${Object.entries(o.pp).map(([k,v])=>esc(k)+' ('+v+')').join(', ')}</td><td>${esc(o.l.slice(0,3).join(', ')||'–')}${o.l.length>3?' …':''}</td></tr>`).join('')}</tbody></table></div>`}
function drill(i){const o=grp[i];fT=o.t;fB=o.b||'Alla';fQ=o.m||'';fP='Alla';fS='Alla';fM='alla';render()}
function allEq(){const rows=allRows(),uq=k=>[...new Set(rows.map(r=>r[k]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'sv')),
  sel=(v,l,set,lab)=>`<select class="srch" style="width:auto" title="${lab}" onchange="${set}=this.value;$('aeq').innerHTML=allEqRes()"><option value="Alla">${lab}</option>${l.map(x=>`<option ${x==v?'selected':''}>${esc(x)}</option>`).join('')}</select>`;
  $('pane').innerHTML=`<div class="ph"><div><h2>Alla fabrikat</h2><p>Allt som är registrerat under Information, i alla fastigheter. Sök på fabrikat, modell, plats/hyresgäst eller typ.</p></div><div class="chips" style="margin:0"><button class="btn" onclick="labelAll()">Etiketter</button></div></div>
  <div class="kp"><div><b>${rows.length}</b><span>Poster</span></div><div><b>${uq('b').length}</b><span>Fabrikat</span></div><div><b>${new Set(rows.map(r=>[r.t,r.b,r.m].join('|').toLowerCase())).size}</b><span>Unika modeller</span></div></div>
  <div class="chips"><input class="srch" style="max-width:340px" placeholder="Sök fabrikat, modell, plats/hyresgäst, typ..." value="${esc(fQ)}" oninput="fQ=this.value;$('aeq').innerHTML=allEqRes()">${sel(fT,uq('t'),'fT','Alla typer')}${sel(fB,uq('b'),'fB','Alla fabrikat')}${sel(fP,uq('pn'),'fP','Alla fastigheter')}${sel(fS,EST,'fS','Alla statusar')}<div class="seg"><button class="btn ${fM=='alla'?'on':''}" onclick="fM='alla';render()">Alla poster</button><button class="btn ${fM=='unika'?'on':''}" onclick="fM='unika';render()">En av varje</button></div><button class="btn ghost" onclick="fQ='';fT=fB=fP=fS='Alla';render()">Nollställ</button></div>
  <div id="aeq">${allEqRes()}</div>`}

function total(){
  const td=new Date().toISOString().slice(0,10);window.kk=window.kk||'El';
  const ts=K.map(k=>sum(P.map(p=>sum(p.c[k]))));
  const mx=Math.max(1,...M.map((_,i)=>sum(P.map(p=>p.c[kk][i]))));
  let bars='';M.forEach((m,i)=>{let y=220;P.forEach((p,j)=>{const hh=(p.c[kk][i]||0)/mx*200;y-=hh;bars+=`<rect x="${50+i*48}" y="${y}" width="32" height="${hh}" fill="${COL[j%6]}"/>`});bars+=`<text x="${66+i*48}" y="238" text-anchor="middle" font-size="11" fill="var(--mu)">${m}</text>`});
  const rem=[];P.forEach(p=>allRem(p).forEach(r=>rem.push([p.n,...r])));rem.sort((a,b)=>a[2]<b[2]?-1:1);
  $('pane').innerHTML=`<div class="tot">${K.map((k,i)=>`<div><span>${k} per år</span><b>${nf(ts[i])} ${U[k]}</b></div>`).join('')}</div>
  <div class="chips">${K.map(k=>`<button class="btn ${k==kk?'on':''}" onclick="kk='${k}';render()">${k}</button>`).join('')}</div>
  <div class="chart"><svg viewBox="0 0 640 250"><text x="4" y="14" font-size="11" fill="var(--mu)">${nf(mx)} ${U[kk]}</text><line x1="46" y1="220" x2="636" y2="220" stroke="var(--ln)"/>${bars}</svg><div class="lg">${P.map((p,j)=>`<span><i style="background:${COL[j%6]}"></i>${p.n}</span>`).join('')}</div></div>
  <h2>Per fastighet</h2><table><tr><th>Fastighet</th>${K.map(k=>`<th>${k} (${U[k]})</th>`).join('')}</tr>${P.map(p=>`<tr><td>${p.n}</td>${K.map(k=>`<td>${nf(sum(p.c[k]))}</td>`).join('')}</tr>`).join('')}<tr><td><b>Totalt</b></td>${ts.map(t=>`<td><b>${nf(t)}</b></td>`).join('')}</tr></table>
  ${todoHtml()}<h2>Kommande påminnelser</h2><div class="card">${rem.slice(0,12).map(r=>`<div class="row"><div>${r[1]} <span style="color:var(--mu)">· ${r[0]}</span></div><div class="chips" style="margin:0">${tg(r[2],td)}<span>${r[2]}</span></div></div>`).join('')||'<div class="row"><span>Inga påminnelser</span></div>'}</div>`;
}
function pick(w){const i=$('fi');i.value='';i.accept=w=='glb'?'.glb':w=='plan'?'image/*':'*';i.multiple=w=='file';i.onchange=async()=>{const pp=P[cur],f=fx(pp);for(const x of i.files){const b=await x.arrayBuffer();
  if(w=='glb'){pp.glb=await fk.importFile(dir(pp),'3D-modell',x.name,b);build()}
  else if(w=='plan'){pp.plans[fl]=await fk.importFile(dir(pp),'Planritningar',x.name,b)}
  else{const fm=f.fm=='Alla'?'Övrigt':f.fm;pp.files.push({name:x.name,path:await fk.importFile(dir(pp),fm,x.name,b),img:x.type.startsWith('image/'),fm})}}
  save();render()};i.click()}

/* Planskiss */
const RT=['Vardagsrum','Kök','Sovrum','Badrum','Toalett','Hall','Entré','Förråd','Tvättstuga','Teknikrum','Kontor','Trapphus','Lokal'];
const MK=[['E','Elcentral','#e6b422','M13 2L4 14h6l-1 8 9-12h-6z'],['B','Brandsläckare','#d8412f','M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-10z'],['L','Brandvarnare','#d8412f','M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zM10 19a2 2 0 0 0 4 0z'],['V','Vattenavstängning','#2f7fd8','M12 2s6 7 6 12a6 6 0 0 1-12 0c0-5 6-12 6-12z'],['P','Värmecentral','#e8863a','M5 3h3v18H5zM10.5 3h3v18h-3zM16 3h3v18h-3z'],['F','Ventilation','#5f9a8a','M12 3c3 0 4 4 0 8-4-4-3-8 0-8zM21 12c0 3-4 4-8 0 4-4 8-3 8 0zM12 21c-3 0-4-4 0-8 4 4 3 8 0 8zM3 12c0-3 4-4 8 0-4 4-8 3-8 0z'],['N','Nödutgång','#2e9e5b','M3 10h11V5l8 7-8 7v-5H3z']];
let tl='s',rt='Vardagsrum',mt='E',dr=null,sel=null,zv={x:0,y:0,w:150,h:100};const gh={};const WW=300,WH=200;
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sn=v=>Math.round(v/5)*5,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),ck=()=>p.pl[fl];
const clx=(v,w)=>cl(v,Math.min(-20,WW-w-20),Math.max(20,WW+20-w)),cly=(v,h)=>cl(v,Math.min(-20,WH-h-20),Math.max(20,WH+20-h));
function pn(dx,dy){zv.x=clx(zv.x+dx*zv.w*.2,zv.w);zv.y=cly(zv.y+dy*zv.h*.2,zv.h);draw()}
const tn=()=>[...new Set(Object.values(p.pl||{}).flatMap(k=>k.r.map(r=>r.t).filter(Boolean)))];
const ar=r=>+(r.m||r.w*r.h/25);
const hs=()=>gh[p.id+'_'+fl]=gh[p.id+'_'+fl]||{u:[],r:[]};
function hp(){const h=hs();h.u.push(JSON.stringify(ck()));if(h.u.length>60)h.u.shift();h.r=[]}
function undo(){const h=hs();if(!h.u.length)return;h.r.push(JSON.stringify(ck()));p.pl[fl]=JSON.parse(h.u.pop());sel=null;save();draw();panel()}
function redo(){const h=hs();if(!h.r.length)return;h.u.push(JSON.stringify(ck()));p.pl[fl]=JSON.parse(h.r.pop());sel=null;save();draw();panel()}
const dD=o=>{const L=o.l||8,h=L/2,x=o.x,y=o.y,f=o.f?-1:1;return o.o=='h'?`<rect x="${x-h}" y="${y-1.2}" width="${L}" height="2.4" fill="var(--pn)"/><path d="M${x-h} ${y}v${L*f}A${L} ${L} 0 0 ${f>0?0:1} ${x+h} ${y}" fill="none" stroke="var(--au)" stroke-width=".6"/>`:`<rect x="${x-1.2}" y="${y-h}" width="2.4" height="${L}" fill="var(--pn)"/><path d="M${x} ${y-h}h${L*f}A${L} ${L} 0 0 ${f>0?1:0} ${x} ${y+h}" fill="none" stroke="var(--au)" stroke-width=".6"/>`};
const dW=o=>{const h=(o.l||10)/2,x=o.x,y=o.y;return o.o=='h'?`<rect x="${x-h}" y="${y-1}" width="${h*2}" height="2" fill="var(--pn)" stroke="var(--au)" stroke-width=".7"/><line x1="${x-h}" y1="${y}" x2="${x+h}" y2="${y}" stroke="var(--au)" stroke-width=".4"/>`:`<rect x="${x-1}" y="${y-h}" width="2" height="${h*2}" fill="var(--pn)" stroke="var(--au)" stroke-width=".7"/><line x1="${x}" y1="${y-h}" x2="${x}" y2="${y+h}" stroke="var(--au)" stroke-width=".4"/>`};

function draw(){
  const s=$('ps'),k=p.pl[fl];if(!s||!k)return;let h='';
  {const r=s.getBoundingClientRect();if(r.width)zv.h=zv.w*r.height/r.width}
  s.setAttribute('viewBox',`${zv.x} ${zv.y} ${zv.w} ${zv.h}`);s.style.cursor=tl=='h'?'grab':tl=='s'?'default':'crosshair';
  const st=zv.w>220?25:5;
  for(let x=0;x<=WW;x+=st)h+=`<line x1="${x}" y1="0" x2="${x}" y2="${WH}" stroke="var(--ln)" stroke-width="${x%50?.15:.35}"/>`;
  for(let y=0;y<=WH;y+=st)h+=`<line x1="0" y1="${y}" x2="${WW}" y2="${y}" stroke="var(--ln)" stroke-width="${y%50?.15:.35}"/>`;
  {const im=p.plans&&p.plans[fl];if(k.ov&&im&&!k.hb)h+=`<rect x="0" y="0" width="${WW}" height="${WH}" fill="var(--pn)"/><image href="${U_(im)}" x="0" y="0" width="${WW}" height="${WH}" preserveAspectRatio="xMidYMid meet"/>`}
  h+=body(k);
  if(dr)h+=`<rect x="${dr.x}" y="${dr.y}" width="${dr.w}" height="${dr.h}" fill="var(--au)" fill-opacity=".2" stroke="var(--au)" stroke-width=".6"/>`;
  const o=sel&&k[sel.t][sel.i];
  if(o)h+=sel.t=='r'?`<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" fill="none" stroke="var(--au)" stroke-width=".8" stroke-dasharray="2 1.5"/>`:sel.t=='o'?selObj(o):`<circle cx="${o.x}" cy="${o.y}" r="${sel.t=='k'?3.4:5.5}" fill="none" stroke="var(--au)" stroke-width=".6" stroke-dasharray="1.5 1"/>`;
  s.innerHTML=h;const zl=$('zl');if(zl)zl.textContent=Math.round(150/zv.w*100)+'%';
  const T=tn(),t=$('tl');if(t)t.innerHTML=T.map((n,i)=>`<span style="display:flex;align-items:center;gap:6px"><i style="background:${COL[i%6]};opacity:.7"></i>${esc(n)}: ${nf(sum(k.r.filter(r=>r.t==n).map(ar)))} m²</span>`).join('');
}
