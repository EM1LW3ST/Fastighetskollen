const normT=v=>{v=String(v||'').trim();if(!v)return 'Annat';const f=EQT.find(x=>x.toLowerCase()==v.toLowerCase());return f||v.charAt(0).toUpperCase()+v.slice(1)};
const normS=v=>{v=String(v||'').toLowerCase();return /ur funk|trasig|defekt|ur drift/.test(v)?'Ur funktion':/åtgärd|behöver|service|slitt/.test(v)?'Behöver åtgärd':/utbytt|bytt/.test(v)?'Utbytt':'OK'};
const normD=v=>{v=String(v||'').trim();let m;if(/^\d{4}-\d{2}-\d{2}/.test(v))return v.slice(0,10);if(m=v.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/))return `${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;if(/^(19|20)\d\d$/.test(v))return v+'-01-01';
  if(/^\d+(\.\d+)?$/.test(v)&&+v>20000&&+v<60000)return new Date(Date.UTC(1899,11,30)+Math.floor(+v)*864e5).toISOString().slice(0,10);return ''};
function impRows(){const mp={};IMP.map.forEach((k,i)=>{if(k&&!(k in mp))mp[k]=i});const ex=new Set(p.eq.map(e=>[e.t,e.b,e.m,e.l].join('|').toLowerCase())),out=[];let dup=0;
  IMP.rows.forEach(r=>{const g=k=>k in mp?String(r[mp[k]]==null?'':r[mp[k]]).trim():'';const e={t:normT(g('t')),b:g('b'),m:g('m'),l:g('l'),d:normD(g('d')),g:normD(g('g')),s:normS(g('s')),n:g('n')};
    if(!(e.b||e.m||g('t')))return;const key=[e.t,e.b,e.m,e.l].join('|').toLowerCase();if(IMP.skip&&ex.has(key)){dup++;return}ex.add(key);out.push(e)});return{out,dup}}
function impBox(){const{out,dup}=impRows();modal(`<p>Importera utrustning</p><div class="hint" style="margin-bottom:10px">Matcha kolumnerna i filen mot rätt fält. ${IMP.rows.length} rader hittades.</div><div class="tw" style="max-height:230px;overflow:auto"><table class="tb2"><tr>${IMP.h.map((x,i)=>`<th><div style="font-weight:500;margin-bottom:4px">${esc(x||'Kolumn '+(i+1))}</div><select onchange="IMP.map[${i}]=this.value;impBox()"><option value="">Hoppa över</option>${EF.map(([k,n])=>`<option value="${k}" ${IMP.map[i]==k?'selected':''}>${n}</option>`).join('')}</select></th>`).join('')}</tr>${IMP.rows.slice(0,4).map(r=>`<tr>${IMP.h.map((x,i)=>`<td>${esc(r[i]||'')}</td>`).join('')}</tr>`).join('')}</table></div><div class="sgrp" style="margin-top:14px"><div class="srow"><span>Hoppa över dubbletter<small>Samma typ, fabrikat, modell och plats som redan finns.</small></span>${sw('impd',IMP.skip,"IMP.skip=this.checked;impBox()")}</div></div><div class="hint" style="margin:10px 0">${dup?dup+' dubbletter hoppas över. ':''}Datum som inte kan tolkas lämnas tomma.</div><div class="chips" style="margin:0"><button class="btn pri" ${out.length?'':'disabled'} onclick="impGo()">Importera ${out.length} poster</button><button class="btn ghost" onclick="cfx()">Avbryt</button></div>`,820)}
function impGo(){const{out}=impRows();p.eq.unshift(...out);IMP=null;it_='Alla';iq='';save();cfx();render()}

/* ---- Pick (utökad) ---- */
function pick(w){const i=$('fi');i.value='';i.accept=w=='glb'?'.glb':w=='plan'||w=='eqimg'?'image/*':w=='eqx'?'.xlsx,.csv,.tsv,.txt':'*';i.multiple=w=='file';i.onchange=async()=>{
  if(w=='eqx'){if(i.files[0])await impFile(i.files[0]);return}
  const pp=P[cur],f=fx(pp);for(const x of i.files){const b=await x.arrayBuffer();
    if(w=='glb'){pp.glb=await fk.importFile(dir(pp),'3D-modell',x.name,b);build()}
    else if(w=='plan'){pp.plans[fl]=await fk.importFile(dir(pp),'Planritningar',x.name,b)}
    else if(w=='eqimg'){const e=pp.eq[eqI];if(e){if(e.ph){try{fk.remove(e.ph)}catch(z){}}e.ph=await fk.importFile(dir(pp),'Utrustning',x.name,b)}}
    else{const fm=f.fm=='Alla'?'Övrigt':f.fm;pp.files.push({name:x.name,path:await fk.importFile(dir(pp),fm,x.name,b),img:x.type.startsWith('image/'),fm})}}
  save();render()};i.click()}

/* ---- Delning ---- */
function shareBox(){if(window.__WEB)return cfm('Delning av fastigheter och förhandsvisning finns i den installerade appen. Här kan du dela själva sidan med dess länk.');
  modal(`<p>Dela med kollegor</p><div class="lbl" style="margin-top:0">Välj fastigheter</div><div class="sl">${P.map((q,i)=>`<label><input type="checkbox" class="sc" value="${i}" checked> ${esc(q.n)}</label>`).join('')}</div><div class="sgrp" style="margin:14px 0"><div class="srow"><span>Skrivskyddad förhandsvisning<small>Kollegan kan titta och söka, men inte ändra.</small></span>${sw('sro',true)}</div><div class="srow"><span>Ta med nycklar och koder<small>Gäller bara filen du skickar, aldrig förhandsvisningen.</small></span>${sw('snk',false)}</div></div><div class="shb">${CLOUD?'<button class="btn" onclick="collabBox()">Samarbeta live</button><span>Dela den valda fastigheten med kollegors konton som läsare eller redigerare. Ändringar synkas automatiskt.</span>':''}<button class="btn pri" onclick="shExp()">Skicka fastigheter</button><span>Sparar en .fkdata-fil med all information och dina filer. Kollegan väljer Dela › Ta emot fastigheter i sin app.</span><button class="btn" onclick="shImp()">Ta emot fastigheter</button><span>Läser in en .fkdata-fil du fått av en kollega.</span><button class="btn" onclick="shPrev()">Förhandsvisning</button><span>Skapar en enda HTML-fil som kollegor öppnar i webbläsaren utan installation.</span></div><div class="hint" id="shm" style="min-height:18px;margin:12px 0"></div><button class="btn on" onclick="cfx()">Stäng</button>`)}
async function shExp(){const a=selP();if(!a.length)return msg('Välj minst en fastighet.');const keys=$('snk').checked,c=cl_(a);if(!keys)c.forEach(q=>q.nk=[]);msg((await fk.exportPkg(c,{keys}))?'Filen är sparad. Skicka den till din kollega.':'Avbrutet eller inte tillgängligt här.')}
async function shPrev(){const a=selP();if(!a.length)return msg('Välj minst en fastighet.');const c=cl_(a);c.forEach(q=>{q.files=[];q.plans=q.plans||{};delete q.glb;q.nk=[];q.tabs=q.tabs.filter(t=>t!='Nycklar');q.eq.forEach(e=>{delete e.ph;delete e.docs});q.plans={};q.skp={}});
  msg((await fk.preview(JSON.stringify({P:c}),{ro:$('sro').checked}))?'Förhandsvisningen är sparad. Skicka HTML-filen till kollegorna.':'Avbrutet eller inte tillgängligt här.')}

/* ---- Skrivskyddat läge ---- */
function applyRO(){const re=/^(＋|\+)|Importera|Ta bort|Rita planlösning|Standardmodell|Lägg till|Rensa|Redigera|^Dela$|Ångra|Gör om|Radera|^×$|Skriv ut|Inställningar|Etiketter|^Fler|Klar ✓|Klar$/;
  document.querySelectorAll(RO?'main button,aside button,header button':'main button,header button').forEach(b=>{if(b.classList.contains('keep')||b.closest('.nvw')||b.closest('.ctl'))return;if(re.test(b.textContent.trim()))b.style.display='none'})}
if(RO){ask=()=>{};tabCtx=e=>e.preventDefault();tabAsk=()=>{};tdS=e=>e.preventDefault();tdD=e=>e.preventDefault();undo=()=>{};redo=()=>{}}
function render(){if(tab!='Nycklar')kshow=false;if(RO){E=false;tl='h'}render0();if(RO)applyRO()}
$('th').onclick=()=>setTheme(!isDark());
$('th').textContent='Tema';
/* ===== v1.5 ===== */
/* ---- Påminnelser: upprepning, klar, konfetti ---- */
const REP=[[0,'Upprepas inte'],[1,'Varje månad'],[3,'Var 3:e månad'],[6,'Var 6:e månad'],[12,'Varje år'],[36,'Vart 3:e år'],[60,'Vart 5:e år']];
const repT=n=>(REP.find(r=>r[0]==n)||[0,''])[1];
const addM=(d,k)=>{const x=new Date(d+'T12:00:00Z'),day=x.getUTCDate();x.setUTCDate(1);x.setUTCMonth(x.getUTCMonth()+k);const last=new Date(Date.UTC(x.getUTCFullYear(),x.getUTCMonth()+1,0)).getUTCDate();x.setUTCDate(Math.min(day,last));return x.toISOString().slice(0,10)};
function addR(){const t=$('rt').value.trim(),d=$('rd').value,rp=+($('rr')||{}).value||0;if(!t||!d)return;P[cur].rem.push(rp?[t,d,rp]:[t,d]);save();render()}
function toast(t){const e=document.createElement('div');e.className='toast';e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),2900)}
function cheer(ev){const x=ev&&ev.clientX||innerWidth/2,y=ev&&ev.clientY||innerHeight/2,C=['#34c759','#0e8f5f','#8cbf5a','#3a86b8','#d2a63c'];
  for(let i=0;i<26;i++){const e=document.createElement('i');e.className='cf';e.style.cssText=`left:${x}px;top:${y}px;background:${C[i%5]};--dx:${(Math.random()-.5)*260}px;--dy:${-60-Math.random()*180}px;--r:${Math.random()*720-360}deg`;document.body.appendChild(e);setTimeout(()=>e.remove(),1200)}}
function doneRem(pi,ri,ev){if(ev)ev.stopPropagation();const q=P[pi],r=q.rem[ri];if(!r)return;let msg='Klart!';
  if(r[2]){let d=r[1],n=0;do{d=addM(d,r[2]);n++}while(d<=iso(0)&&n<400);r[1]=d;msg='Klart! Nästa gång: '+d}else q.rem.splice(ri,1);
  save();cheer(ev);toast(msg);render()}

/* ---- Veckan, blad och startsida ---- */
const leafSvg=(s,c)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="${c||'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14z"/><path d="M5 19c3-4 6-7 10-9"/></svg>`;
const ytd=(q,y)=>{const n=new Date().getMonth();let s=0;for(let i=0;i<=n;i++)s+=cyr(q,y,'El')[i]+cyr(q,y,'Värme')[i];return s};
const leafTag=q=>{const c=pct(ytd(q,YR()),ytd(q,YR()-1));if(c==null)return '';return c<=-5?`<span class="lf">${leafSvg(14)}${Math.round(c)} % energi mot ifjol</span>`:c>=5?`<span class="lf up">${leafSvg(14)}+${Math.round(c)} % energi mot ifjol</span>`:`<span class="lf up">${leafSvg(14)}Stabil energi</span>`};
function wkHtml(rem,att,td){const w=iso(7),ur=att.filter(x=>x.s=='Ur funktion'),a=rem.filter(r=>r.d<=w),n=a.length+ur.length;
  const it=[...a.map(x=>({t:x.t,s:x.pn+' · '+(x.d<td?'försenad sedan '+x.d:x.d==td?'idag':x.d),pi:x.pi,tab:x.tab,ri:x.ri})),...ur.map(x=>({t:x.t,s:x.pn+' · ur funktion',pi:x.pi,tab:x.tab}))].slice(0,3);
  if(!n)return `<div class="wkc"><svg class="wki" viewBox="0 0 44 44" fill="none"><circle cx="22" cy="22" r="20" stroke="var(--au)" stroke-width="2.5" opacity=".35"/><path class="ckc" d="M13 23l7 7 12-14" stroke="var(--au)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg><div><h3>Lugn vecka</h3><div class="hint" style="margin:0">Inget brådskar de närmaste sju dagarna.</div></div></div>`;
  return `<div class="wkc"><div style="color:var(--au)">${leafSvg(44)}</div><div style="flex:1;min-width:0"><h3>${n} ${n==1?'sak kräver':'saker kräver'} dig den här veckan</h3><div class="hint">Det viktigaste först.</div>${it.map(x=>`<div class="li" onclick="goTo(${x.pi},'${x.tab}')"><div>${esc(x.t)}<small>${esc(x.s)}</small></div>${x.ri!=null?`<button class="btn" onclick="doneRem(${x.pi},${x.ri},event)">Klar ✓</button>`:''}</div>`).join('')}</div></div>`}

/* ---- Etiketter med QR-kod ---- */
/* ---- QR-kod (byte-läge, felrättning M, version 1-10) ---- */
const QRV=[0,[10,1,16,0,0],[16,1,28,0,0],[26,1,44,0,0],[18,2,32,0,0],[24,2,43,0,0],[16,4,27,0,0],[18,4,31,0,0],[22,2,38,2,39],[22,3,36,2,37],[26,4,43,1,44]];
const QRA=[0,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
const QRVI=[0,0,0,0,0,0,0,0x07C94,0x085BC,0x09A99,0x0A4D3];
const GF=(()=>{const e=[],l=[];let x=1;for(let i=0;i<255;i++){e[i]=x;l[x]=i;x<<=1;if(x&256)x^=0x11d}for(let i=255;i<512;i++)e[i]=e[i-255];return{e,l}})();
const gmul=(a,b)=>a&&b?GF.e[GF.l[a]+GF.l[b]]:0;
function rsGen(n){let g=[1];for(let i=0;i<n;i++){const ng=Array(g.length+1).fill(0);for(let j=0;j<g.length;j++){ng[j]^=g[j];ng[j+1]^=gmul(g[j],GF.e[i])}g=ng}return g}
function rsEnc(d,n){const g=rsGen(n),r=Array(n).fill(0);d.forEach(b=>{const f=b^r[0];r.shift();r.push(0);if(f)for(let i=0;i<n;i++)r[i]^=gmul(g[i+1],f)});return r}
function qrMake(text){
  const bytes=[...new TextEncoder().encode(text)];let v=1;
  for(;v<=10;v++){const[,b1,d1,b2,d2]=QRV[v];if(4+(v<10?8:16)+8*bytes.length<=8*(b1*d1+b2*d2))break}
  if(v>10)return null;
  const[ec,b1,d1,b2,d2]=QRV[v],cap=b1*d1+b2*d2,bits=[],put=(x,l)=>{for(let i=l-1;i>=0;i--)bits.push((x>>i)&1)};
  put(4,4);put(bytes.length,v<10?8:16);bytes.forEach(b=>put(b,8));
  for(let i=0;i<4&&bits.length<cap*8;i++)bits.push(0);while(bits.length%8)bits.push(0);
  const cw=[];for(let i=0;i<bits.length;i+=8)cw.push(parseInt(bits.slice(i,i+8).join(''),2));
  for(let i=0;cw.length<cap;i++)cw.push(i%2?0x11:0xEC);
  const blocks=[],ecs=[];let o=0;for(let i=0;i<b1+b2;i++){const k=i<b1?d1:d2,d=cw.slice(o,o+k);o+=k;blocks.push(d);ecs.push(rsEnc(d,ec))}
  const out=[];for(let i=0;i<Math.max(d1,d2);i++)blocks.forEach(b=>{if(i<b.length)out.push(b[i])});for(let i=0;i<ec;i++)ecs.forEach(e=>out.push(e[i]));
  const n=17+4*v,m=Array.from({length:n},()=>Array(n).fill(false)),fn=Array.from({length:n},()=>Array(n).fill(false)),set=(r,c,x)=>{m[r][c]=x;fn[r][c]=true};
  const finder=(r,c)=>{for(let i=-1;i<=7;i++)for(let j=-1;j<=7;j++){const rr=r+i,cc=c+j;if(rr<0||cc<0||rr>=n||cc>=n)continue;set(rr,cc,(i>=0&&i<=6&&(j==0||j==6))||(j>=0&&j<=6&&(i==0||i==6))||(i>=2&&i<=4&&j>=2&&j<=4))}};
  finder(0,0);finder(0,n-7);finder(n-7,0);
  for(let i=8;i<n-8;i++){set(6,i,i%2==0);set(i,6,i%2==0)}
  const ap=QRA[v],la=ap[ap.length-1];ap.forEach(r=>ap.forEach(c=>{if((r==6&&c==6)||(r==6&&c==la)||(r==la&&c==6))return;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)set(r+i,c+j,Math.max(Math.abs(i),Math.abs(j))!=1)}));
  for(let i=0;i<9;i++){if(!fn[8][i])set(8,i,false);if(!fn[i][8])set(i,8,false)}for(let i=0;i<8;i++){set(8,n-1-i,false);set(n-1-i,8,false)}
  if(v>=7)for(let i=0;i<18;i++){set(Math.floor(i/3),i%3+n-11,false);set(i%3+n-11,Math.floor(i/3),false)}
  set(4*v+9,8,true);
  const db=[];out.forEach(b=>{for(let i=7;i>=0;i--)db.push((b>>i)&1)});
  let k=0,up=true;for(let c=n-1;c>0;c-=2){if(c==6)c--;for(let t=0;t<n;t++){const r=up?n-1-t:t;for(let j=0;j<2;j++){const cc=c-j;if(!fn[r][cc])m[r][cc]=k<db.length?!!db[k++]:false}}up=!up}
  const MK=[(r,c)=>(r+c)%2==0,(r,c)=>r%2==0,(r,c)=>c%3==0,(r,c)=>(r+c)%3==0,(r,c)=>(Math.floor(r/2)+Math.floor(c/3))%2==0,(r,c)=>(r*c)%2+(r*c)%3==0,(r,c)=>((r*c)%2+(r*c)%3)%2==0,(r,c)=>((r+c)%2+(r*c)%3)%2==0];
  const fmt=mk=>{const d=mk;let r=d<<10;for(let i=14;i>=10;i--)if((r>>i)&1)r^=0x537<<(i-10);return((d<<10)|r)^0x5412};
  const build=mk=>{const q=m.map((row,r)=>row.map((x,c)=>fn[r][c]?x:x!==MK[mk](r,c)));const f=fmt(mk);
    for(let i=0;i<15;i++){const x=((f>>i)&1)==1;if(i<6)q[i][8]=x;else if(i<8)q[i+1][8]=x;else q[n-15+i][8]=x;if(i<8)q[8][n-i-1]=x;else if(i<9)q[8][15-i-1+1]=x;else q[8][15-i-1]=x}
    q[n-8][8]=true;if(v>=7)for(let i=0;i<18;i++){const x=((QRVI[v]>>i)&1)==1;q[Math.floor(i/3)][i%3+n-11]=x;q[i%3+n-11][Math.floor(i/3)]=x}return q};
  const pen=q=>{let p=0;for(let a=0;a<2;a++){for(let i=0;i<n;i++){let run=1;for(let j=1;j<n;j++){const x=a?q[j][i]:q[i][j],y=a?q[j-1][i]:q[i][j-1];if(x==y){run++;if(run==5)p+=3;else if(run>5)p++}else run=1}
      for(let j=0;j+10<n;j++){const g=t=>a?q[j+t][i]:q[i][j+t];const s=[...Array(11)].map((_,t)=>g(t)?1:0).join('');if(s=='10111010000'||s=='00001011101')p+=40}}}
    for(let i=0;i<n-1;i++)for(let j=0;j<n-1;j++)if(q[i][j]==q[i+1][j]&&q[i][j]==q[i][j+1]&&q[i][j]==q[i+1][j+1])p+=3;
    const dk=q.flat().filter(Boolean).length;p+=10*Math.floor(Math.abs(dk*100/(n*n)-50)/5);return p};
  let best=null,bp=1e9;for(let mk=0;mk<8;mk++){const q=build(mk),p=pen(q);if(p<bp){bp=p;best=q}}return best}
