const modal=(h,w)=>{$('mo').innerHTML=`<div class="mo"><div style="max-width:${w||560}px;width:100%">${h}</div></div>`};
const sw=(id,on,fn,sm)=>`<input type="checkbox" class="sw ${sm?'sm':''}" id="${id}" ${on?'checked':''} ${fn?`onchange="${fn}"`:''}>`;
const isDark=()=>{const r=document.documentElement;return r.dataset.theme?r.dataset.theme=='dark':matchMedia('(prefers-color-scheme:dark)').matches};
const setTheme=d=>{document.documentElement.dataset.theme=d?'dark':'light';try{localStorage.setItem('fk.theme',d?'dark':'light')}catch(e){}};
try{const t=localStorage.getItem('fk.theme');if(t)document.documentElement.dataset.theme=t}catch(e){}

/* ---- Förbrukning ---- */
const yl=q=>[...new Set([...yrs(),...Object.keys(q.cy||{}).map(Number)])].sort((a,b)=>b-a);
const area=q=>{const m=String(q.ar||'').replace(/\s/g,'').replace(',','.').match(/[\d.]+/);return m?+m[0]:0};
const yt=(q,y,k)=>sum(cyr(q,y,k));
const kwm=(q,y)=>{const a=area(q),e=yt(q,y,'El')+yt(q,y,'Värme');return a>0&&e>0?e/a:null};
const f1=v=>v==null?'–':v.toFixed(1).replace('.',',');
const pct=(a,b)=>b>0?(a/b-1)*100:null;
const pcs_=v=>v==null?'–':`<span style="color:${v>5?'#c0594a':v<-5?'var(--au)':'var(--mu)'};font-weight:600">${v>0?'+':''}${Math.round(v)} %</span>`;
const devs=(q,last)=>{const y=YR(),r=[],now=new Date().getMonth();K.forEach(k=>{const a=cyr(q,y,k),b=cyr(q,y-1,k);for(let i=Math.max(0,last?now-2:0);i<=now;i++)if(a[i]>0&&b[i]>0){const pc=(a[i]/b[i]-1)*100;if(Math.abs(pc)>=25)r.push({k,i,pc,y})}});return r};
function recalcMr(q,k){q.mrd=q.mrd||{};(q.mrd[k]||[]).forEach(s=>{const[y,m]=s.split('-');cyv(q,+y,k)[+m]=0});
  const mp={},a=q.mr[k];for(let i=1;i<a.length;i++){const df=a[i].v-a[i-1].v;if(df<0)continue;const key=a[i].d.slice(0,4)+'-'+(+a[i].d.slice(5,7)-1);mp[key]=(mp[key]||0)+df}
  Object.entries(mp).forEach(([s,v])=>{const[y,m]=s.split('-');cyv(q,+y,k)[+m]=Math.round(v*10)/10});q.mrd[k]=Object.keys(mp)}
let cmsg='',ckk='El',py=YR();
function addMr(k){const d=$('mrd_'+k).value,v=parseFloat(String($('mrv_'+k).value).replace(',','.'));
  if(!d||isNaN(v)){cmsg='Fyll i både datum och mätarställning.';return render()}
  const a=p.mr[k],ex=a.findIndex(r=>r.d==d);if(ex>=0)a[ex].v=v;else a.push({d,v});a.sort((x,y)=>x.d<y.d?-1:1);recalcMr(p,k);
  const i=a.findIndex(r=>r.d==d);cmsg='Avläsningen är sparad.';
  if(i>0){const df=v-a[i-1].v;if(df<0)cmsg='Värdet är lägre än föregående avläsning (mätarbyte?). Ingen förbrukning räknades.';
   else{const y=+d.slice(0,4),m=+d.slice(5,7)-1,pv=cyr(p,y-1,k)[m];cmsg=`${k}: ${nf(df)} ${U[k]} sedan förra avläsningen.`;
    if(pv>0&&Math.abs(df/pv-1)>=.25)cmsg+=` Avviker ${df>pv?'+':''}${Math.round((df/pv-1)*100)} % från samma månad ${y-1}.`}}
  save();render()}
function delMr(k,i){p.mr[k].splice(i,1);recalcMr(p,k);save();render()}
function cs_(k,y,i,v){cyv(p,y,k)[i]=+String(v).replace(',','.')||0;save();render()}
function cmpSvg(a,b){const mx=Math.max(1,...a,...b);let s='';
  M.forEach((m,i)=>{const x=50+i*48,ha=a[i]/mx*185,hb=b[i]/mx*185;s+=`<rect x="${x}" y="${210-hb}" width="14" height="${hb}" rx="3" fill="var(--mu)" opacity=".45"/><rect x="${x+16}" y="${210-ha}" width="14" height="${ha}" rx="3" fill="var(--au)"/><text x="${x+15}" y="228" text-anchor="middle" font-size="11" fill="var(--mu)">${m}</text>`});
  return `<svg viewBox="0 0 640 236"><text x="4" y="14" font-size="11" fill="var(--mu)">${nf(mx)} ${U[ckk]}</text><line x1="46" y1="210" x2="636" y2="210" stroke="var(--ln)"/>${s}</svg>`}
function consTab(h){const q=p,ys=yl(q),y=ys.includes(py)?py:YR(),pv=y-1,mrk=K.map(k=>{const a=q.mr[k].slice().reverse();
  return `<div class="mc"><div class="mh"><b style="font-size:16px">${k}</b><span class="hint" style="margin-left:auto">${U[k]}</span></div><div class="chips" style="margin:0 0 8px"><input type="date" id="mrd_${k}" value="${iso(0)}" style="flex:1"><input id="mrv_${k}" inputmode="decimal" placeholder="Mätarställning" style="flex:1" onkeydown="if(event.key=='Enter')addMr('${k}')"><button class="btn pri" onclick="addMr('${k}')">Spara</button></div>`+
  (a.length?a.slice(0,5).map((r,j)=>{const prev=a[j+1],df=prev?r.v-prev.v:null;return `<div class="li" style="cursor:default"><div>${r.d}<small>${prev?(df<0?'Lägre än föregående':'+'+nf(df)+' '+U[k]):'Första avläsningen'}</small></div><div class="chips" style="margin:0"><b>${nf(r.v)}</b><button class="btn ghost" title="Ta bort" onclick="delMr('${k}',${q.mr[k].length-1-j})">×</button></div></div>`}).join(''):'<div class="hint">Inga avläsningar ännu.</div>')+`</div>`}).join('');
  const dv=devs(q,false).filter(d=>d.y==YR()),yrows=ys.filter(z=>K.some(k=>yt(q,z,k)>0)||z==y);
  h.innerHTML=pgh('Förbrukning','Månadsvärden, mätaravläsningar och jämförelse mellan år.',`<div class="seg">${ys.slice(0,6).map(z=>`<button class="btn ${z==y?'on':''}" onclick="py=${z};render()">${z}</button>`).join('')}</div>`)
  +`<div class="kp">${K.map(k=>`<div><b>${nf(yt(q,y,k))}<small> ${U[k]}</small></b><span>${k} ${y}</span><em>${pcs_(pct(yt(q,y,k),yt(q,pv,k)))} mot ${pv}</em></div>`).join('')}<div><b>${f1(kwm(q,y))}<small> kWh/m²</small></b><span>El + värme per m²</span><em>${area(q)?'Yta '+nf(area(q))+' m²':'Fyll i yta för nyckeltal'}</em></div></div>`
  +`<h2>Jämförelse ${pv} och ${y}</h2><div class="chips"><div class="seg">${K.map(k=>`<button class="btn ${k==ckk?'on':''}" onclick="ckk='${k}';render()">${k}</button>`).join('')}</div></div><div class="chart">${cmpSvg(cyr(q,y,ckk),cyr(q,pv,ckk))}<div class="lg"><span><i style="background:var(--mu);opacity:.45"></i>${pv}</span><span><i style="background:var(--au)"></i>${y}</span></div></div>`
  +`<h2>Mätaravläsning</h2><p class="hint" style="margin:-4px 0 12px">Skriv in mätarställningen så räknas förbrukningen ut åt dig och läggs på månaden för avläsningsdatumet.</p>${cmsg?`<div class="tg soon" style="margin-bottom:12px;display:inline-block">${esc(cmsg)}</div>`:''}<div class="mg">${mrk}</div>`
  +`<h2>Avvikelser ${YR()}</h2><div class="card wide">${dv.slice(0,12).map(d=>`<div class="li" style="cursor:default"><div>${d.k} · ${M[d.i]}<small>Mot samma månad ${d.y-1}</small></div>${pcs_(d.pc)}</div>`).join('')||'<div class="row"><span>Inga avvikelser. Förbrukningen ligger inom ±25 % av förra året.</span></div>'}</div>`
  +`<h2>Månadsvärden ${y}</h2><table><tr><th>Månad</th>${K.map(k=>`<th>${k} (${U[k]})</th>`).join('')}</tr>${M.map((m,i)=>`<tr><td>${m}</td>${K.map(k=>`<td><input type="number" step="any" value="${cyr(q,y,k)[i]}" onchange="cs_('${k}',${y},${i},this.value)"></td>`).join('')}</tr>`).join('')}<tr><td><b>Totalt</b></td>${K.map(k=>`<td><b>${nf(yt(q,y,k))}</b></td>`).join('')}</tr></table>`
  +`<h2>År för år</h2><table><tr><th>År</th>${K.map(k=>`<th>${k} (${U[k]})</th>`).join('')}<th>kWh/m²</th><th>El + värme mot året innan</th></tr>${yrows.map(z=>`<tr><td><b>${z}</b></td>${K.map(k=>`<td>${nf(yt(q,z,k))}</td>`).join('')}<td>${f1(kwm(q,z))}</td><td>${pcs_(pct(yt(q,z,'El')+yt(q,z,'Värme'),yt(q,z-1,'El')+yt(q,z-1,'Värme')))}</td></tr>`).join('')}</table>`;cmsg=''}
function total(){
  const ys=[...new Set(P.flatMap(q=>yl(q)))].sort((a,b)=>b-a).slice(0,6),y=ys.includes(gy)?gy:YR(),td=iso(0);
  window.kk=window.kk||'El';const ts=K.map(k=>sum(P.map(q=>yt(q,y,k)))),mx=Math.max(1,...M.map((_,i)=>sum(P.map(q=>cyr(q,y,kk)[i]))));
  let bars='';M.forEach((m,i)=>{let yy=220;P.forEach((q,j)=>{const hh=(cyr(q,y,kk)[i]||0)/mx*200;yy-=hh;bars+=`<rect x="${50+i*48}" y="${yy}" width="32" height="${hh}" fill="${COL[j%6]}"/>`});bars+=`<text x="${66+i*48}" y="238" text-anchor="middle" font-size="11" fill="var(--mu)">${m}</text>`});
  $('pane').innerHTML=`<div class="chips"><div class="seg">${ys.map(z=>`<button class="btn ${z==y?'on':''}" onclick="gy=${z};render()">${z}</button>`).join('')}</div></div><div class="tot">${K.map((k,i)=>`<div><span>${k} ${y}</span><b>${nf(ts[i])} ${U[k]}</b><em>${pcs_(pct(ts[i],sum(P.map(q=>yt(q,y-1,k)))))} mot ${y-1}</em></div>`).join('')}</div>
  <div class="chips"><div class="seg">${K.map(k=>`<button class="btn ${k==kk?'on':''}" onclick="kk='${k}';render()">${k}</button>`).join('')}</div></div>
  <div class="chart"><svg viewBox="0 0 640 250"><text x="4" y="14" font-size="11" fill="var(--mu)">${nf(mx)} ${U[kk]}</text><line x1="46" y1="220" x2="636" y2="220" stroke="var(--ln)"/>${bars}</svg><div class="lg">${P.map((q,j)=>`<span><i style="background:${COL[j%6]}"></i>${esc(q.n)}</span>`).join('')}</div></div>
  <h2>Per fastighet ${y}</h2><table><tr><th>Fastighet</th>${K.map(k=>`<th>${k} (${U[k]})</th>`).join('')}<th>kWh/m²</th><th>Mot ${y-1}</th></tr>${P.map(q=>`<tr><td>${esc(q.n)}</td>${K.map(k=>`<td>${nf(yt(q,y,k))}</td>`).join('')}<td>${f1(kwm(q,y))}</td><td>${pcs_(pct(yt(q,y,'El')+yt(q,y,'Värme'),yt(q,y-1,'El')+yt(q,y-1,'Värme')))}</td></tr>`).join('')}<tr><td><b>Totalt</b></td>${ts.map(t=>`<td><b>${nf(t)}</b></td>`).join('')}<td></td><td></td></tr></table>`}
let gy=YR();

/* ---- Att åtgärda + Startsida ---- */
function todoList(){const r=[];P.forEach((q,pi)=>{q.eq.forEach(e=>{if(e.s&&e.s!='OK'&&e.s!='Utbytt')r.push({pn:q.n,pi,tab:'Information',t:`${e.t} ${e.b||''}${e.l?' ('+e.l+')':''}`.trim(),s:e.s})});Object.entries(MD).forEach(([tb,m])=>(q[m.data]||[]).forEach(o=>{if(o.st&&o.st!='OK')r.push({pn:q.n,pi,tab:tb,t:o.n,s:o.st})}))});return r}
function todoHtml(){const r=todoList();return `<h2>Att åtgärda</h2><div class="card">${r.map(x=>`<div class="row"><div>${esc(x.pn)} <span style="color:var(--mu)">› ${x.tab} · ${esc(x.t)}</span></div><span class="tg ${x.s=='Ur funktion'?'late':'soon'}">${x.s}</span></div>`).join('')||'<div class="row"><span>Inget att åtgärda just nu. Bra jobbat!</span></div>'}</div>`}
function homeView(){const td=iso(0),sn=iso(60),rem=[];
  P.forEach((q,pi)=>[...q.rem.map((r,ri)=>[r[0],r[1],'Påminnelser',ri]),...autoRem(q)].forEach(r=>rem.push({pn:q.n,pi,t:r[0],d:r[1],tab:r[2]||'Påminnelser',ri:r[3]})));
  rem.sort((a,b)=>a.d<b.d?-1:1);const late=rem.filter(r=>r.d<td),soon=rem.filter(r=>r.d>=td&&r.d<sn),att=todoList(),dv=P.flatMap((q,pi)=>devs(q,true).map(d=>({...d,pn:q.n,pi})));
  const li=(x,tag)=>`<div class="li" onclick="goTo(${x.pi},'${x.tab}')"><div>${esc(x.t)}<small>${esc(x.pn)} · ${x.tab}</small></div><div class="chips" style="margin:0">${tag}</div></div>`;
  const att1=[...late,...soon].slice(0,10);
  $('pane').innerHTML=wkHtml(rem,att,td)+`<div class="chips" style="margin:-8px 0 18px"><button class="btn" onclick="exportIcs(-1)">Exportera påminnelser till kalender (.ics)</button></div>`+`<div class="kp"><div><b>${P.length}</b><span>Fastigheter</span></div><div><b style="${late.length?'color:#c0594a':''}">${late.length}</b><span>Försenat</span></div><div><b>${soon.length}</b><span>Inom 60 dagar</span></div><div><b>${att.length}</b><span>Att åtgärda</span></div><div><b>${dv.length}</b><span>Avvikelser i förbrukning</span></div></div>
  <div class="hg"><div><h2>Kräver uppmärksamhet</h2><div class="card wide">${att1.map(x=>li(x,`${x.d<td?'<span class="tg late">Försenad</span>':'<span class="tg soon">Snart</span>'}<span class="hint">${x.d}</span>${x.ri!=null?`<button class="btn" onclick="doneRem(${x.pi},${x.ri},event)">Klar ✓</button>`:''}`)).join('')||'<div class="row"><span>Inget är försenat eller på väg. Lugnt läge.</span></div>'}</div></div>
  <div><h2>Att åtgärda</h2><div class="card wide">${att.slice(0,6).map(x=>li(x,`<span class="tg ${x.s=='Ur funktion'?'late':'soon'}">${x.s}</span>`)).join('')||'<div class="row"><span>Inget att åtgärda just nu.</span></div>'}</div>
  <h2>Förbrukning att titta på</h2><div class="card wide">${dv.slice(0,5).map(d=>`<div class="li" onclick="goTo(${d.pi},'Förbrukning')"><div>${esc(d.pn)} · ${d.k}<small>${M[d.i]} mot ${d.y-1}</small></div>${pcs_(d.pc)}</div>`).join('')||'<div class="row"><span>Inga ovanliga avvikelser senaste månaderna.</span></div>'}</div></div></div>
  <h2>Fastigheter</h2><div class="pcs">${P.map((q,i)=>{const l=rem.filter(r=>r.pi==i&&r.d<td).length,s=rem.filter(r=>r.pi==i&&r.d>=td&&r.d<sn).length;return `<div class="pcd" onclick="goTo(${i},'Översikt')"><b>${esc(q.n)}</b><small>${esc(q.a||'–')}</small><div class="chips" style="margin:10px 0 0">${l?`<span class="tg late">${l} försenat</span>`:''}${s?`<span class="tg soon">${s} snart</span>`:''}${!l&&!s?'<span class="hint">Allt i dag</span>':''}</div><div style="margin-top:8px">${leafTag(q)}</div></div>`}).join('')}</div>`}
const greet=()=>{const h=new Date().getHours();return(h<5?'God natt':h<10?'God morgon':h<17?'Goddag':'God kväll')+(pname()?', '+pname():'')+' · '+new Date().toLocaleDateString('sv-SE',{weekday:'long',day:'numeric',month:'long'})};

/* ---- Nycklar och koder ---- */
let kshow=false;const NKT=['Kod','Nyckel','Bricka/tag','Larm','Wi‑Fi','Annat'];
function keysTab(h){const L=p.nk;
  h.innerHTML=pgh('Nycklar och koder','Portkoder, nycklar, brickor och larm. Värdena är dolda tills du slår på Visa koder.',`<div class="swl"><span>Visa koder</span>${sw('ksw',kshow,"kshow=this.checked;render()")}</div><button class="btn pri" onclick="p.nk.unshift({n:'',t:'Kod',v:'',p:'',no:''});save();render()">+ Lägg till</button>`)
  +`<div class="tw"><table class="tb2"><tr><th>Namn</th><th>Typ</th><th>Kod / nummer</th><th>Plats</th><th>Notering</th><th></th></tr>${L.map((o,i)=>`<tr><td><input value="${esc(o.n||'')}" placeholder="T.ex. Portkod huvudentré" onchange="p.nk[${i}].n=this.value;save()"></td><td><select onchange="p.nk[${i}].t=this.value;save()">${NKT.map(x=>`<option ${x==o.t?'selected':''}>${x}</option>`).join('')}</select></td><td><input type="${kshow?'text':'password'}" autocomplete="off" value="${esc(o.v||'')}" onchange="p.nk[${i}].v=this.value;save()"></td><td><input value="${esc(o.p||'')}" onchange="p.nk[${i}].p=this.value;save()"></td><td><input value="${esc(o.no||'')}" onchange="p.nk[${i}].no=this.value;save()"></td><td><button class="btn dng" onclick="delNk(${i})">×</button></td></tr>`).join('')||'<tr><td colspan="6" style="text-align:center;color:var(--mu);padding:26px">Inga nycklar eller koder ännu.</td></tr>'}</table></div><p class="hint" style="margin-top:12px">Koderna sparas som vanlig text i data.json på din dator och tas bara med i delning om du väljer det.</p>`}
