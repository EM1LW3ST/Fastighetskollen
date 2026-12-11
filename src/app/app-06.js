function delNk(i){cfm(`Är du säker på att du vill ta bort ${esc(p.nk[i].n||'raden')}?`,()=>{p.nk.splice(i,1);save();render()})}

/* ---- Foton på utrustning ---- */
let eqI=0;
const phCell=(e,i)=>{const n=(e.h||[]).length+(e.docs||[]).length;return `<div class="chips" style="margin:0;flex-wrap:nowrap">${e.ph?`<img class="eqi" src="${U_(e.ph)}" alt="Foto" onclick="phView(${i})">`:`<button class="btn" onclick="phAdd(${i})">＋ Foto</button>`}<button class="btn" onclick="eqBox(${i})">Detaljer${n?' · '+n:''}</button></div>`};
function phAdd(i){eqI=i;pick('eqimg')}
function phView(i){eqI=i;const e=p.eq[i];modal(`<p>${esc(e.t+' '+(e.b||''))}</p><img src="${U_(e.ph)}" alt="" style="max-width:100%;max-height:60vh;border-radius:12px;display:block;margin:0 auto 16px"><div class="chips" style="margin:0"><button class="btn" onclick="cfx();phAdd(${i})">Byt foto</button><button class="btn dng" onclick="phDel(${i})">Ta bort foto</button><button class="btn on" onclick="cfx()">Stäng</button></div>`,720)}
function phDel(i){const e=p.eq[i];try{fk.remove(e.ph)}catch(x){}delete e.ph;save();cfx();render()}

/* ---- Lager ---- */
const LY={rum:true,hyr:true,dw:true,obj:true,brand:true,el:true,vatten:true,varme:true,nod:true};
const LYM={E:'el',B:'brand',L:'brand',V:'vatten',P:'varme',F:'varme',N:'nod'};
const LYN=[['rum','Rum'],['hyr','Hyresgäster'],['dw','Dörrar och fönster'],['obj','Utrustning'],['brand','Brand'],['el','El'],['vatten','Vatten'],['varme','Värme'],['nod','Nödutgång']];
let lyo=false;
const lyHtml=()=>lyo?`<div class="lyr"><div class="lyg">${LYN.map(([k,n])=>`<label class="swl">${sw('ly_'+k,LY[k],`LY['${k}']=this.checked;draw()`,1)}<span>${n}</span></label>`).join('')}</div><div class="seg"><button class="btn" onclick="lyP('all')">Alla</button><button class="btn" onclick="lyP('brand')">Bara brand</button><button class="btn" onclick="lyP('el')">Bara el</button><button class="btn" onclick="lyP('vatten')">Bara vatten</button></div></div>`:'';
function lyP(k){LYN.forEach(([x])=>LY[x]=k=='all'||x==k||(x=='rum'));LYN.forEach(([x])=>{const c=$('ly_'+x);if(c)c.checked=LY[x]});draw()}
function body(k,o_){o_=o_||{};const ly=o_.all?null:LY,on=x=>!ly||ly[x]!==false,T=tn();let h='';
  if(on('rum'))k.r.forEach(r=>{const tt=on('hyr')?r.t:null,c=tt?COL[T.indexOf(r.t)%6]:null,m=ar(r).toFixed(1).replace('.',','),cy=r.y+r.h/2;
    h+=`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${c||'var(--pn)'}" fill-opacity="${c?0.35:1}" stroke="var(--tx)" stroke-width="1.2"/><text x="${r.x+r.w/2}" y="${cy-(tt?1.5:0)}" text-anchor="middle" font-size="3.4" fill="var(--tx)">${esc(r.n)}</text>`+(tt?`<text x="${r.x+r.w/2}" y="${cy+2}" text-anchor="middle" font-size="2.6" fill="var(--au)">${esc(r.t)}</text>`:'')+`<text x="${r.x+r.w/2}" y="${cy+(tt?5.2:3.8)}" text-anchor="middle" font-size="2.6" fill="var(--mu)">${m} m²</text>`});
  if(on('dw')){k.d.forEach(o=>h+=dD(o));k.w.forEach(o=>h+=dW(o))}
  if(on('obj'))(k.o||[]).forEach(o=>h+=objG(o));
  k.k.forEach(o=>{if(!on(LYM[o.m]||'el'))return;const m=MK.find(q=>q[0]==o.m)||MK[0];h+=`<g><title>${esc(o.n||m[1])}</title><circle cx="${o.x}" cy="${o.y}" r="2.2" fill="${m[2]}" stroke="var(--pn)" stroke-width=".4"/><path transform="translate(${o.x-1.5} ${o.y-1.5}) scale(.125)" d="${m[3]}" fill="#fff"/></g>`});
  return h}

/* ---- Skriv ut / PDF ---- */
const PS=[['varme','Värme'],['vatten','Vatten'],['el','El'],['eq','Utrustning'],['md','Hissar, portar och grindar'],['kon','Kontakter'],['pl','Planritningar'],['hyr','Hyresgäster'],['nk','Nycklar och koder']];
let pO={pi:0,fl:'all',s:{varme:1,vatten:1,el:1,eq:1,md:1,kon:1,pl:1,hyr:1,nk:0}};
function printBox(){const AL=pO.pi==-1,q=AL?P[0]:(P[pO.pi]||P[cur]);modal(`<p>Skriv ut informationsblad</p><div class="lbl" style="margin-top:0">Fastighet</div><select onchange="pO.pi=+this.value;pO.fl='all';printBox()">${P.length>1?`<option value="-1" ${AL?'selected':''}>Alla fastigheter (${P.length} st)</option>`:''}${P.map((x,i)=>`<option value="${i}" ${i==pO.pi?'selected':''}>${esc(x.n)}</option>`).join('')}</select>${AL?'':`<div class="lbl">Planritningar och hyresgäster</div><select onchange="pO.fl=this.value"><option value="all">Hela fastigheten</option>${q.fl.map((x,i)=>`<option value="${i}" ${pO.fl==i?'selected':''}>${esc(x)}</option>`).join('')}</select>`}<div class="lbl">Innehåll</div><div class="sgrp">${PS.map(([k,n])=>`<div class="srow"><span>${n}${k=='nk'?'<small>Koder skrivs ut i klartext</small>':''}</span>${sw('ps_'+k,pO.s[k],`pO.s['${k}']=this.checked?1:0`)}</div>`).join('')}</div><div class="chips" style="margin:18px 0 0"><button class="btn pri" onclick="doPrint()">Skapa PDF</button><button class="btn ghost" onclick="cfx()">Avbryt</button></div>`)}
function planSvg(k){const a=[...k.r.map(r=>[r.x,r.y,r.x+r.w,r.y+r.h]),...[...k.d,...k.w,...k.k].map(o=>[o.x,o.y,o.x,o.y])];if(!a.length)return '';
  const x1=Math.min(...a.map(z=>z[0]))-6,y1=Math.min(...a.map(z=>z[1]))-6,w=Math.max(...a.map(z=>z[2]))-x1+6,h=Math.max(...a.map(z=>z[3]))-y1+6,V={'--pn':'#ffffff','--tx':'#111111','--mu':'#666666','--au':'#0e8f5f','--ln':'#dddddd','--bg':'#ffffff'};
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x1} ${y1} ${w} ${h}" style="width:100%;max-height:150mm">${body(k,{all:true}).replace(/var\((--[\w-]+)\)/g,(_,v)=>V[v]||'#000')}</svg>`}
function buildSheet(q,o){const e=esc,tb=(h,rows)=>rows.length?`<table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${e(c==null?'':c)}</td>`).join('')}</tr>`).join('')}</table>`:'',S=o.s;let b='';
  const cons=t=>{const ys=yl(q).filter(y=>yt(q,y,t)>0).slice(0,4);if(!ys.length)return '';const n=v=>v?nf(v):'–';
    return `<h3>Förbrukning ${t.toLowerCase()} (${U[t]})</h3><table class="cs"><tr><th>År</th>${M.map(m=>`<th>${m}</th>`).join('')}<th>Totalt</th></tr>${ys.map(y=>`<tr><td>${y}</td>${cyr(q,y,t).map(v=>`<td>${n(v)}</td>`).join('')}<td><b>${nf(yt(q,y,t))}</b></td></tr>`).join('')}</table>`};
  [['varme','Värme'],['vatten','Vatten'],['el','El']].forEach(([k,t])=>{if(!S[k])return;const c=cons(t);if((q.D[t]&&q.D[t].length)||c)b+=`<h2>${t}</h2>`+((q.D[t]&&q.D[t].length)?tb(['Uppgift','Värde'],q.D[t]):'')+c});
  if(S.eq&&q.eq.length)b+='<h2>Utrustning</h2>'+tb(['Typ','Fabrikat','Modell','Plats','Installerad','Garanti','Status'],q.eq.map(x=>[x.t,x.b,x.m,x.l,x.d,x.g,x.s]));
  if(S.md)Object.entries(MD).filter(([t])=>t!='Kontakter').forEach(([t,m])=>{const L=q[m.data]||[];if(L.length)b+=`<h2>${t}</h2>`+tb(['Namn','Typ','Fabrikat','Senaste service/besiktning','Nästa','Status'],L.map(x=>[x.n,x.typ,x.fab,x.lb||x.ls,x.nb||x.ns,x.st]))});
  if(S.kon&&q.kontakter.length)b+='<h2>Kontakter</h2>'+tb(['Namn','Roll','Företag','Telefon','E-post'],q.kontakter.map(x=>[x.n,x.roll,x.fi,x.tel,x.mail]));
  if(S.hyr&&typeof tnCollect=='function'){const{L,free}=tnCollect(q),f1=v=>(+v||0).toFixed(1).replace('.',','),fi=x=>o.fl=='all'||q.fl[o.fl]==x[0],ns=Object.keys(L).filter(n=>L[n].some(fi));
    if(ns.length)b+='<h2>Hyresgäster</h2>'+tb(['Hyresgäst / företag','Lgh/lokalnr','Kontakt','Mobil / tel','E-post','Lokaler','Förråd / P-plats','Avtal','Hyra'],ns.map(n=>{const f=tnInfo(q,n),R=L[n].filter(fi);return [n===TN_NONAME?'(utan namn)':n,f.lgh,f.kon,[f.mob,f.tel].filter(Boolean).join(' / '),f.em,R.map(x=>(x[0]?x[0]+': ':'')+x[1]+' ('+f1(x[2])+' m²)').join(', '),[f.for&&'Förråd '+f.for,f.par&&'P '+f.par].filter(Boolean).join(', '),[f.avs,f.ave].filter(Boolean).join(' – '),f.hyr]}));
    const fr=free.filter(fi);if(fr.length)b+='<h2>Vakanta lokaler</h2>'+tb(['Våning','Lokal','Yta'],fr.map(x=>[x[0],x[1],f1(x[2])+' m²']))}
  if(S.nk&&q.nk.length)b+='<h2>Nycklar och koder</h2>'+tb(['Namn','Typ','Kod / nummer','Plats','Notering'],q.nk.map(x=>[x.n,x.t,x.v,x.p,x.no]));
  if(S.pl)Object.entries(q.pl||{}).forEach(([i,k])=>{if(o.fl!='all'&&o.fl!=i)return;const s=planSvg(k);if(s)b+=`<div class="pb"><h2>Planritning · ${e(q.fl[i])}</h2>${s}</div>`});
  return `<!doctype html><html lang="sv"><head><meta charset="utf-8"><title>${e(q.n)}</title><style>@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:10.5pt/1.4 "Segoe UI",system-ui,Arial,sans-serif;color:#111;margin:0}h1{font-size:24pt;margin:0 0 2pt;letter-spacing:-.02em}h2{font-size:13pt;margin:18pt 0 6pt;padding-bottom:3pt;border-bottom:1.5pt solid #0e8f5f}.sub{color:#555;margin-bottom:10pt}.meta{display:flex;gap:18pt;margin:8pt 0;color:#333}.meta b{display:block;font-size:13pt}table{width:100%;border-collapse:collapse;font-size:9.5pt;page-break-inside:auto}tr{page-break-inside:avoid}th{text-align:left;color:#555;font-weight:600;border-bottom:1pt solid #bbb;padding:3pt 5pt}td{padding:3pt 5pt;border-bottom:.5pt solid #e3e3e3;vertical-align:top}.pb{page-break-before:always}h3{font-size:10.5pt;margin:12pt 0 4pt}.cs th,.cs td{font-size:7.5pt;padding:2pt 3pt;text-align:right}.cs th:first-child,.cs td:first-child{text-align:left}.ft{margin-top:20pt;color:#888;font-size:8.5pt}</style></head><body><h1>${e(q.n)}</h1><div class="sub">${e(q.a||'')}</div><div class="meta"><div><b>${e(q.y)}</b>Byggår</div><div><b>${q.fl.length}</b>Våningar</div><div><b>${e(q.ar||'–')}</b>Yta</div></div>${b||'<p>Inget valt att skriva ut.</p>'}<div class="ft">Fastighetskollen · utskrivet ${new Date().toLocaleDateString('sv-SE')}</div></body></html>`}
async function doPrint(){let q,html;
  if(pO.pi==-1){const o={...pO,fl:'all'},hs=P.map(x=>buildSheet(x,o)),bd=h=>h.slice(h.indexOf('<body>')+6,h.lastIndexOf('</body>'));
    html=hs[0].slice(0,hs[0].indexOf('<body>')+6).replace(/<title>.*?<\/title>/,'<title>Alla fastigheter</title>')+hs.map((h,i)=>`<div style="${i?'page-break-before:always':''}">${bd(h)}</div>`).join('')+'</body></html>';q={n:'Alla fastigheter'}}
  else{q=P[pO.pi];html=buildSheet(q,pO)}
  cfx();let ok=false;try{ok=await fk.pdf(html,q.n+' informationsblad')}catch(x){}
  if(!ok&&!window.__PREVIEW&&!window.__WEB){/* avbrutet */}}

/* ---- Inställningar och säkerhetskopia ---- */
const stg=()=>{try{return fk.settingsGet?fk.settingsGet():null}catch(e){return null}};
const FQ=[['daily','Dagligen'],['weekly','Varje vecka'],['monthly','Varje månad']];
function setBox(m){const s=stg(),b=s&&s.backup;
  modal(`<p>Inställningar</p><div class="sgrp"><div class="srow"><span>Mörkt läge</span>${sw('dk',isDark(),"setTheme(this.checked)")}</div></div>`+(b?`<div class="lbl">Säkerhetskopia</div><div class="sgrp"><div class="srow"><span>Automatisk säkerhetskopia<small>Kopierar data och filer till en annan mapp.</small></span>${sw('bko',b.on,"bkSet({on:this.checked})")}</div>${b.on?`<div class="srow"><span>Hur ofta</span><div class="seg">${FQ.map(([k,n])=>`<button class="btn ${b.freq==k?'on':''}" onclick="bkSet({freq:'${k}'})">${n}</button>`).join('')}</div></div>`:''}<div class="srow"><span>Mapp<small>${esc(b.dir||'')}</small></span><button class="btn" onclick="bkDir()">Välj mapp</button></div><div class="srow"><span>Senaste kopia<small>${b.last?new Date(b.last).toLocaleString('sv-SE'):'Ingen ännu'}</small></span><button class="btn" onclick="bkNow()">Kopiera nu</button></div></div><div class="hint" id="bkm" style="min-height:18px;margin:10px 0">${esc(m||'')}</div><div class="chips" style="margin:0"><button class="btn" onclick="fk.openRoot()">Öppna datamappen</button></div>`:'<div class="hint" style="margin:14px 0">Säkerhetskopiering finns i den installerade appen.</div>')+`<div class="chips" style="margin:16px 0 0"><button class="btn on" onclick="cfx()">Klar</button></div>`,640)}
function bkSet(o){fk.settingsSet({backup:o});setBox()}
async function bkDir(){const d=await fk.pickDir();if(d)bkSet({dir:d})}
async function bkNow(){const r=await fk.backupNow();setBox(r&&r.ok?'Kopian är sparad.':'Kunde inte kopiera: '+((r&&r.error)||'okänt fel'))}

/* ---- Import från Excel/CSV ---- */
const EF=[['t','Typ'],['b','Fabrikat'],['m','Modell'],['l','Plats / hyresgäst'],['d','Installerad'],['g','Garanti t.o.m.'],['s','Status'],['n','Notering']];
async function inflRaw(u){const ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(u);w.close();return new Uint8Array(await new Response(ds.readable).arrayBuffer())}
async function unzip(buf){const u=new Uint8Array(buf),dv=new DataView(buf);let e=u.length-22;while(e>=0&&dv.getUint32(e,true)!=0x06054b50)e--;if(e<0)throw new Error('zip');
  const n=dv.getUint16(e+10,true);let o=dv.getUint32(e+16,true);const out={};
  for(let i=0;i<n;i++){if(dv.getUint32(o,true)!=0x02014b50)break;const meth=dv.getUint16(o+10,true),csz=dv.getUint32(o+20,true),nl=dv.getUint16(o+28,true),el=dv.getUint16(o+30,true),cl=dv.getUint16(o+32,true),lo=dv.getUint32(o+42,true),name=new TextDecoder().decode(u.subarray(o+46,o+46+nl));o+=46+nl+el+cl;
    const st=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true);out[name]={meth,data:u.subarray(st,st+csz)}}
  return async nm=>{const f=out[nm];if(!f)return null;return new TextDecoder().decode(f.meth==0?f.data:await inflRaw(f.data))};}
async function parseXlsx(buf){const rd=await unzip(buf),dp=new DOMParser(),X=s=>dp.parseFromString(s,'application/xml');
  const sst=await rd('xl/sharedStrings.xml'),ss=sst?[...X(sst).getElementsByTagName('si')].map(si=>[...si.getElementsByTagName('t')].map(t=>t.textContent).join('')):[];
  let nm='xl/worksheets/sheet1.xml';if(!(await rd(nm))){for(let i=2;i<12;i++)if(await rd('xl/worksheets/sheet'+i+'.xml')){nm='xl/worksheets/sheet'+i+'.xml';break}}
  const sh=await rd(nm);if(!sh)throw new Error('sheet');const rows=[];
  [...X(sh).getElementsByTagName('row')].forEach(r=>{const a=[];[...r.getElementsByTagName('c')].forEach(c=>{const ref=c.getAttribute('r')||'',L=ref.replace(/\d/g,''),ci=[...L].reduce((x,ch)=>x*26+ch.charCodeAt(0)-64,0)-1,t=c.getAttribute('t'),v=c.getElementsByTagName('v')[0];
    let val='';if(t=='s'&&v)val=ss[+v.textContent]||'';else if(t=='inlineStr')val=[...c.getElementsByTagName('t')].map(x=>x.textContent).join('');else if(v)val=v.textContent;a[ci<0?a.length:ci]=val});
    rows.push(Array.from(a,x=>x==null?'':String(x)))});return rows}
function parseCsv(txt){txt=txt.replace(/^﻿/,'');const l1=txt.split(/\r?\n/)[0]||'',d=[';','\t',','].map(c=>[c,l1.split(c).length]).sort((a,b)=>b[1]-a[1])[0][0],rows=[];let r=[],c='',q=false;
  for(let i=0;i<txt.length;i++){const ch=txt[i];if(q){if(ch=='"'){if(txt[i+1]=='"'){c+='"';i++}else q=false}else c+=ch}else if(ch=='"')q=true;else if(ch==d){r.push(c);c=''}else if(ch=='\n'||ch=='\r'){if(ch=='\r'&&txt[i+1]=='\n')i++;r.push(c);c='';rows.push(r);r=[]}else c+=ch}
  if(c||r.length){r.push(c);rows.push(r)}return rows}
function guessMap(h){const used=new Set(),R=[['g',/garanti/],['d',/install|monter|datum|^år|ibruk/],['b',/fabrikat|tillverk|märke/],['m',/modell|artikel|typbeteckn/],['s',/status|skick|tillstånd/],['l',/plats|hyresg|lokal|lägenhet|placering|rum|våning/],['t',/^(typ|sort|kategori|utrust|produkt|benämn|art)/],['n',/not|kommentar|anm|övrigt|info/]];
  return h.map(x=>{const s=String(x).toLowerCase().trim();for(const[k,re]of R)if(!used.has(k)&&re.test(s)){used.add(k);return k}return ''})}
async function readTable(f){const buf=await f.arrayBuffer();let rows;
  if(/\.xlsx$/i.test(f.name))rows=await parseXlsx(buf);else{let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch(e){t=new TextDecoder('windows-1252').decode(buf)}rows=parseCsv(t)}
  rows=rows.filter(r=>r.some(c=>String(c||'').trim()));const hi=rows.findIndex(r=>r.filter(c=>String(c||'').trim()).length>=2);if(hi<0)throw new Error('tom');
  return{h:rows[hi].map(x=>String(x||'')),rows:rows.slice(hi+1)}}
let IMP=null;
async function impFile(f){try{const t=await readTable(f);IMP={h:t.h,rows:t.rows,map:guessMap(t.h),skip:true};impBox()}catch(e){modal(`<p>Importera utrustning</p><div class="hint" style="margin-bottom:14px">Filen kunde inte läsas. Spara den som .xlsx eller .csv och pröva igen.</div><button class="btn on" onclick="cfx()">Stäng</button>`)}}
