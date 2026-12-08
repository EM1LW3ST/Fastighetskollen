function rlFocus(i){const n=document.querySelectorAll('#rlb .rlr:not(.rlh)')[i];if(n){const e=n.querySelector('input,select');if(e)e.focus()}}
function rlPick(i,v){const r=p.rl[fl][i];if(!r)return;if(v=='__'){r.c=1;r.n='';rlRef();rlFocus(i);return}r.n=v;save()}
function rlList(i){const r=p.rl[fl][i];if(!r)return;r.c=0;if(!RT.includes(r.n))r.n='';save();rlRef();rlFocus(i)}
function rlAdd(foc){p.rl[fl].push({n:'',a:'',t:''});save();rlRef();rlFocus(p.rl[fl].length-1)}
(function(){const r0=render;render=function(){r0.apply(this,arguments);document.querySelectorAll('embed[data-fp]').forEach(async el=>{const pa=el.dataset.fp;try{if(!window.BC[pa]){const buf=await fk.read(pa);if(!buf)return;window.BC[pa]=URL.createObjectURL(new Blob([buf],{type:'application/pdf'}))}el.src=window.BC[pa]+'#view=FitH'}catch(x){}})}})();

/* ===== v1.9: PDF -> bild, kontraktsinnehavare, uthyrt ===== */
let PJL=null;const PTH={};
async function pdfLib(){if(PJL)return PJL;let m;
  if(window.PDFJS_CDN){const C=window.PDFJS_CDN;try{const g=async n=>{const r=await fetch(C+n);if(!r.ok)throw new Error('Fel '+r.status);return r.blob()};const [a1,w1]=await Promise.all([g('pdf.min.mjs'),g('pdf.worker.min.mjs')]);
      m=await import(URL.createObjectURL(new Blob([a1],{type:'text/javascript'})));m.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([w1],{type:'text/javascript'}))}
    catch(e){m=await import(C+'pdf.min.mjs');m.GlobalWorkerOptions.workerSrc=C+'pdf.worker.min.mjs'}return PJL=m}
  if(!window.PDFJS_BASE&&fk.asset){const a=await fk.asset('pdf.min.mjs'),w=await fk.asset('pdf.worker.min.mjs');if(!a||!w)throw new Error('PDF-läsaren saknas (mappen src/pdfjs i appen)');
    m=await import(URL.createObjectURL(new Blob([a],{type:'text/javascript'})));m.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([w],{type:'text/javascript'}))}
  else{const base=window.PDFJS_BASE||new URL('./pdfjs/',location.href).href;m=await import(base+'pdf.min.mjs');m.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs'}
  return PJL=m}
async function pdfOpen(buf){const lib=await pdfLib();return lib.getDocument({data:new Uint8Array(buf).slice()}).promise}
async function pdfPage(doc,n,maxW){const pg=await doc.getPage(n),v1=pg.getViewport({scale:1}),sc=Math.min(3,maxW/v1.width),vp=pg.getViewport({scale:sc}),c=document.createElement('canvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:vp}).promise;return c}
const cvPng=c=>new Promise(r=>c.toBlob(b=>b.arrayBuffer().then(r),'image/png'));
async function pdfToPngs(buf,pp,base,max){const doc=await pdfOpen(buf),n=Math.min(doc.numPages,max||8),out=[];for(let i=1;i<=n;i++){const c=await pdfPage(doc,i,2600),nm=base.replace(/\.pdf$/i,'')+(doc.numPages>1?' sida '+i:'')+'.png';out.push({name:nm,path:await fk.importFile(dir(pp),'Planritningar',nm,await cvPng(c))})}return {out,total:doc.numPages}}
async function pdfAuto(pp,name,buf,pdfPath){try{toast('Gör om PDF till bild…');const r=await pdfToPngs(buf,pp,name);pp.plans[fl]=r.out[0].path;r.out.forEach(o=>{if(!pp.files.some(z=>z.path==o.path))pp.files.push({name:o.name,path:o.path,img:true,fm:'Ritningar'})});toast(r.total>1?'PDF omvandlad. Sida 1 används som planritning, övriga sidor finns under Filer (Som planritning).':'PDF omvandlad till bild. Nu kan du lägga ikoner och objekt på den.');return true}catch(e){console.error(e);toast('PDF-fel: '+(e&&e.message||e));return false}}
async function pdfConv(){const pa=p.plans&&p.plans[fl];if(!pa)return;const buf=await fk.read(pa);if(!buf)return;const ok=await pdfAuto(p,bname(pa),buf,pa);if(ok){save();render()}}
async function usePlan(i){const f=P[cur].files[i],n=+$('paf').value;cfx();
  if(/\.pdf$/i.test(f.name)){try{const buf=await fk.read(f.path),r=await pdfToPngs(buf,P[cur],f.name,1);const o=r.out[0];P[cur].plans[n]=o.path;if(!P[cur].files.some(z=>z.path==o.path))P[cur].files.push({name:o.name,path:o.path,img:true,fm:'Ritningar'})}catch(e){P[cur].plans[n]=f.path;toast('PDF-fel: '+(e&&e.message||e))}}
  else if(/\.skp$/i.test(f.name)){P[cur].skp=P[cur].skp||{};P[cur].skp[n]=f.path}else P[cur].plans[n]=f.path;
  fl=n;save();tab='Planritningar';render()}
function pdfEmbed(u){return `<div class="pdfp" data-fp="${esc(u)}"><div class="hint">Läser in PDF…</div></div><div class="chips" style="margin-top:10px"><button class="btn pri" onclick="pdfConv()">Gör om till bild (för ikoner och objekt)</button><button class="btn" onclick="fk.open(P[cur].plans[fl])">Öppna i PDF-läsare</button></div>`}
async function pdfThumb(pa,w){if(PTH[pa])return PTH[pa];const buf=await fk.read(pa);if(!buf)throw 0;const doc=await pdfOpen(buf),c=await pdfPage(doc,1,w);return PTH[pa]=c.toDataURL('image/jpeg',.8)}
(function(){const r0=render;render=function(){r0.apply(this,arguments);
  document.querySelectorAll('.pdfp[data-fp]').forEach(async el=>{try{const u=await pdfThumb(el.dataset.fp,1400);el.innerHTML=`<img src="${u}" alt="PDF" style="max-width:100%;display:block">`}catch(e){el.innerHTML='<div class="hint">PDF:en kunde inte läsas in: '+esc((e&&e.message)||e)+'. Använd knapparna nedan.</div>'}});
  document.querySelectorAll('.ft[data-pdf]').forEach(async el=>{try{const u=await pdfThumb(el.dataset.pdf,360);el.textContent='';el.style.backgroundImage=`url(${u})`;el.style.backgroundSize='contain';el.style.backgroundRepeat='no-repeat';el.style.backgroundPosition='center';el.style.background=`#fff url(${u}) center/contain no-repeat`}catch(e){}})}})();

/* ---- Rum: kontraktsinnehavare och uthyrt ---- */
function rlSum(){const sum=l=>{let a=0,u=0;l.forEach(r=>{a+=rlNum(r.a);if(r.u)u+=rlNum(r.a)});return {a,u,n:l.length,nu:l.filter(r=>r.u).length}},L=sum(p.rl[fl]||[]),T=sum(Object.values(p.rl||{}).flat()),pc=x=>x.a?Math.round(x.u/x.a*100):0,one=(x,t)=>`<span class="rls1"><b>${t}</b>${x.n} rum · ${rlF(x.a)} m² · <i class="ok">uthyrt ${rlF(x.u)} m² (${pc(x)}%)</i> · <i class="vac">vakant ${rlF(x.a-x.u)} m²</i></span>`;
  return one(L,'Denna våning')+(Object.keys(p.rl||{}).filter(k=>(p.rl[k]||[]).length).length>1?one(T,'Alla våningar'):'')}
function rlHtml(){p.rl=p.rl||{};const L=p.rl[fl]=p.rl[fl]||[];
  const nm=(r,i)=>{const known=!r.n||RT.includes(r.n);if(known&&!r.c)return `<select onchange="rlPick(${i},this.value)"><option value="">Välj rum…</option>${RT.map(x=>`<option ${x==r.n?'selected':''}>${x}</option>`).join('')}<option value="__">Eget namn…</option></select>`;
    return `<div class="rlc"><input value="${esc(r.n||'')}" placeholder="Eget rumsnamn" onchange="rlSet(${i},'n',this.value)"><button class="btn ghost" title="Välj ur listan" onclick="rlList(${i})">▾</button></div>`};
  return `<h2 style="font-size:20px;margin:26px 0 4px">Rum och ytor</h2><div class="hint" style="margin-bottom:10px">Välj rum ur listan eller skriv eget namn och fyll i ytan för ${esc(p.fl[fl])}. Ange kontraktsinnehavare och bocka i Uthyrd. Allt räknas in i totalen och i fliken Hyresgäster.</div>
  <div class="sgrp" id="rlb">${L.length?`<div class="srow rlr rlh"><span>Rum</span><span>Yta</span><span>Kontraktsinnehavare</span><span>Uthyrd</span><span></span></div>`:''}${L.map((r,i)=>`<div class="srow rlr">${nm(r,i)}<label class="rla"><input inputmode="decimal" value="${r.a===''||r.a==null?'':rlF(rlNum(r.a))}" placeholder="0" onchange="rlSet(${i},'a',this.value)" onkeydown="if(event.key=='Enter'){this.blur();rlAdd(true)}"><b>m²</b></label><input value="${esc(r.t||'')}" placeholder="Företag eller person" onchange="rlSet(${i},'t',this.value)"><span class="rlu" title="Uthyrd">${sw('rlu'+i,!!r.u,`rlU(${i},this.checked)`)}</span><button class="btn ghost" title="Ta bort rummet" onclick="rlDel(${i})">×</button></div>`).join('')||'<div class="srow"><span class="hint">Inga rum inlagda för den här våningen.</span></div>'}</div>
  <div class="chips" style="margin:10px 0 0"><button class="btn" onclick="rlAdd()">＋ Lägg till rum</button></div><div class="rlt" id="rls">${rlSum()}</div>`}
function rlSet(i,k,v){const r=p.rl[fl][i];if(!r)return;r[k]=k=='a'?(String(v).trim()===''?'':rlNum(v)):v.trim();if(k=='t'&&r.t&&r.u===undefined){r.u=true;const c=$('rlu'+i);if(c)c.checked=true}save();const e=$('rls');if(e)e.innerHTML=rlSum()}
function rlU(i,v){const r=p.rl[fl][i];if(!r)return;r.u=!!v;save();const e=$('rls');if(e)e.innerHTML=rlSum()}

render();init();
const it=$('intro'),cls=()=>{if(!window.__b){window.__b=1;setTimeout(boot,300)}it.classList.add('off');setTimeout(()=>it.style.display='none',800)};it.onclick=cls;setTimeout(cls,8200);
if(window.__PREVIEW){const bn=document.createElement('div');bn.className='pvb';bn.textContent=RO?'Skrivskyddad förhandsvisning – du kan titta och söka, men inte ändra':'Förhandsvisning – dina ändringar sparas bara i den här webbläsaren';document.body.prepend(bn)}

