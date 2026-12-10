const tg=(d,td)=>d<td?'<span class="tg late">Försenad</span>':d<new Date(Date.now()+60*864e5).toISOString().slice(0,10)?'<span class="tg soon">Snart</span>':'';
function p_(k,v){P[cur][k]=k=='y'?(+v||v):v;save();render()}
function R_(t,i,j,v){P[cur].D[t][i][j]=v;save()}
function addP(){const v=$('nn').value.trim();if(!v)return;P.push(norm({id:Date.now(),n:v,a:'',y:new Date().getFullYear(),w:12,d:8,ar:'–',fl:['Källare','Plan 1','Plan 2'],note:'',D:D0(),rem:[],c:{El:Array(12).fill(0),Värme:Array(12).fill(0),Vatten:Array(12).fill(0)}}));cur=P.length-1;adding=false;G=false;tab='Översikt';E=true;save();render();build()}
function addR(){const t=$('rt').value.trim(),d=$('rd').value;if(!t||!d)return;P[cur].rem.push([t,d]);save();render()}
const EQT=['Kylskåp','Frys','Kyl/frys','Toalett','Handfat','Dusch','Badkar','Element','Fönster','Dörr','Armatur','Diskmaskin','Spis','Ugn','Köksfläkt','Kökskran','Handfatskran','Tvättmaskin','Torktumlare','Torkskåp','Diskho','Varmvattenberedare','Annat'];
const ST=['OK','Behöver åtgärd','Ur funktion'],EST=[...ST,'Utbytt'];
const TY=[['villa','Villa'],['radhus','Radhus'],['lagenhet','Lägenhetshus'],['hoghus','Höghus']];
const stc=x=>x=='OK'?'var(--au)':x=='Ur funktion'?'#c0594a':x=='Utbytt'?'var(--mu)':'#d29a2d';
const SVF=[['sv','Serviceföretag','t'],['tel','Telefon','t']];
const MD={
 'Hissar':{data:'hissar',one:'hiss',nm:'Hiss',sub:'Hissar, våningar, besiktning och service.',fs:[['typ','Typ','s',['Personhiss','Trapphiss','Lasthiss','Plattformshiss','Bilhiss','Annan']],['fab','Fabrikat','t'],['mod','Modell','t'],['fr','Går från våning','f'],['til','Går till våning','f'],['yr','Installationsår','t'],...SVF,['lb','Senaste besiktning','d'],['nb','Nästa besiktning','d','r'],['ls','Senaste service','d'],['ns','Nästa service','d','r'],['st','Status','s',ST],['no','Anteckning','a']]},
 'Garageportar':{data:'portar',one:'garageport',nm:'Garageport',sub:'Garageportar, drivning och service.',fs:[['typ','Typ','s',['Sektionsport','Rullport','Vikport','Slagport','Skjutport','Annan']],['fab','Fabrikat','t'],['mod','Modell','t'],['pl','Plats','t'],['dr','Drivning','s',['Motor','Manuell']],['yr','Installationsår','t'],['ant','Antal fjärrkontroller','t'],...SVF,['ls','Senaste service','d'],['ns','Nästa service','d','r'],['st','Status','s',ST],['no','Anteckning','a']]},
 'Grindar':{data:'grindar',one:'grind',nm:'Grind',sub:'Elektriska grindar, bommar och styrning.',fs:[['typ','Typ','s',['Skjutgrind','Draggrind','Slagport','Bom','Annan']],['fab','Fabrikat','t'],['mod','Modell','t'],['pl','Plats','t'],['sty','Styrning','s',['Fjärrkontroll','Kod','Tag/bricka','Porttelefon','Mobil']],['yr','Installationsår','t'],...SVF,['ls','Senaste service','d'],['ns','Nästa service','d','r'],['st','Status','s',ST],['no','Anteckning','a']]},
 'Kontakter':{data:'kontakter',one:'kontakt',nm:'Kontakt',sub:'Serviceföretag, jour och viktiga personer.',fs:[['roll','Roll','s',['Elektriker','Rörmokare','Ventilation','Hissbolag','Vaktmästare','Fastighetsskötare','Hyresgäst','Försäkringsbolag','Jour/akut','Annan']],['fi','Företag','t'],['tel','Telefon','t'],['mail','E-post','t'],['no','Anteckning','a']]}
};
const PH={Planritningar:'Rita eller importera planlösningar, våning för våning.',Hyresgäster:'Lokaler och ytor per hyresgäst, uthyrt och vakant, hämtat från planlösningarna och rumslistan.',Värme:'Värmesystem, undercentral och service. Alla rader går att ändra.',Vatten:'Avstängning, mätare och stammar. Alla rader går att ändra.',El:'Elcentral, säkringar och laddning. Alla rader går att ändra.',Filer:'Dokument, bilder och ritningar för fastigheten.',Påminnelser:'Datum du vill hålla koll på.'};
const pgh=(t,sub,act)=>`<div class="ph"><div><h2>${t}</h2><p>${sub||''}</p></div><div class="chips" style="margin:0">${act||''}</div></div>`;
function hideTab(t){p.tabs=p.tabs.filter(x=>x!=t);if(tab==t)tab='Översikt';save();render()}
function addTab(t){p.tabs.push(t);tab=t;nt_=t;tm=false;save();render()}
let dt_=null;
function tdS(e,t){dt_=t;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',t);e.currentTarget.classList.add('drag')}
function tdO(e,t){if(!dt_||dt_==t)return;e.preventDefault();const r=e.currentTarget.getBoundingClientRect(),after=t=='Översikt'||e.clientX>r.left+r.width/2;document.querySelectorAll('.tab.dl,.tab.dr').forEach(x=>x.classList.remove('dl','dr'));e.currentTarget.classList.add(after?'dr':'dl')}
function tdL(e){e.currentTarget.classList.remove('dl','dr')}
function tdD(e,t){e.preventDefault();if(!dt_||dt_==t)return tdE();const r=e.currentTarget.getBoundingClientRect(),after=t=='Översikt'||e.clientX>r.left+r.width/2,a=p.tabs.filter(x=>x!=dt_);a.splice(a.indexOf(t)+(after?1:0),0,dt_);p.tabs=a;nt_=dt_;tdE();save();render()}
function tdE(){dt_=null;document.querySelectorAll('.tab.drag,.tab.dl,.tab.dr').forEach(x=>x.classList.remove('drag','dl','dr'))}
function tabCtx(e,t){e.preventDefault();if(t!='Översikt')tabAsk(t)}
function tabAsk(t){cfm(`Är du säker på att du vill ta bort fliken "${t}"? Uppgifterna sparas och kommer tillbaka om du lägger till fliken igen.`,()=>leaveTab(t),'Ja, ta bort')}
function leaveTab(t){const b=document.querySelector('[data-t="'+t+'"]');if(b){b.classList.add('leave');setTimeout(()=>hideTab(t),400)}else hideTab(t)}
const mdl=q=>`<div class="lbl">Byggnadstyp</div><select onchange="P[cur].typ=this.value;save();build()">${TY.map(t=>`<option value="${t[0]}" ${q.typ==t[0]?'selected':''}>${t[1]}</option>`).join('')}</select><div class="chips" style="margin:8px 0 4px"><input type="number" style="width:47%" title="Bredd i meter" value="${q.w}" onchange="P[cur].w=+this.value||12;save();build()"><input type="number" style="width:47%" title="Djup i meter" value="${q.d}" onchange="P[cur].d=+this.value||8;save();build()"></div><div class="hint">Bredd × djup i meter. Antal våningar räknas från planritningarna.</div>`;

/* bekräftelseruta */
let cfn=null;
const WI='<div class="wi"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg></div>';
function cfm(t,fn,y){cfn=fn||null;$('mo').innerHTML=`<div class="mo"><div>${fn?WI:''}<p>${t}</p><div class="chips" style="margin:0">${fn?`<button class="btn dng" onclick="cfy()">${y||'Ja, radera'}</button><button class="btn on" onclick="cfx()">Nej, avbryt</button>`:'<button class="btn on" onclick="cfx()">OK</button>'}</div></div></div>`}
function cfx(){cfn=null;const m=document.querySelector('#mo .mo');if(m){m.classList.add('out');setTimeout(()=>{if(m.isConnected&&m.classList.contains('out'))m.remove()},190)}}
function cfy(){const f=cfn;cfx();if(f)f()}
function ask(i){if(P.length<2)return cfm('Minst en fastighet måste finnas kvar.');cfm(`Är du säker på att du vill radera ${esc(P[i].n)}?`,()=>ok(i))}
function ok0(i){P.splice(i,1);cur=Math.min(cur>i?cur-1:cur==i?0:cur,P.length-1);E=false;tab='Översikt';save();render();build()}
function delFloor(){if(p.fl.length<2)return cfm('Minst en våning måste finnas kvar.');
  cfm(`Är du säker på att du vill ta bort våningen "${esc(p.fl[fl])}"? Planlösningen för den våningen raderas.`,()=>{const i=fl,sh=o=>{const n={};Object.keys(o||{}).forEach(k=>{const j=+k;if(j<i)n[j]=o[k];else if(j>i)n[j-1]=o[k]});return n};
    p.pl=sh(p.pl);p.plans=sh(p.plans);p.fl.splice(i,1);fl=Math.min(fl,p.fl.length-1);sel=null;Object.keys(gh).forEach(k=>{if(k.startsWith(p.id+'_'))delete gh[k]});save();render();build()})}

/* Information (utrustning) */
let iq='',it_='Alla';
function eqTable(){const L=p.eq.map((e,i)=>[e,i]).filter(([e])=>(it_=='Alla'||e.t==it_)&&(!iq||Object.values(e).join(' ').toLowerCase().includes(iq.toLowerCase())));
  const c=(i,k,v,d)=>`<td><input ${d?'type="date" ':''}value="${esc(v||'')}" onchange="eqs(${i},'${k}',this.value)"></td>`;
  return `<div class="tw"><table class="tb2"><tr><th>Typ</th><th>Fabrikat</th><th>Modell</th><th>Plats / hyresgäst</th><th>Installerad</th><th>Garanti t.o.m.</th><th>Status</th><th>Notering</th><th>Foto och detaljer</th><th></th></tr>${L.map(([e,i])=>`<tr><td><select onchange="eqs(${i},'t',this.value)">${[...new Set([...EQT,e.t])].map(x=>`<option ${x==e.t?'selected':''}>${esc(x)}</option>`).join('')}</select></td>${c(i,'b',e.b)}${c(i,'m',e.m)}${c(i,'l',e.l)}${c(i,'d',e.d,1)}${c(i,'g',e.g,1)}<td><select style="color:${stc(e.s)};font-weight:500" onchange="eqs(${i},'s',this.value)">${EST.map(x=>`<option ${x==e.s?'selected':''}>${x}</option>`).join('')}</select></td>${c(i,'n',e.n)}<td>${phCell(e,i)}</td><td><button class="btn dng" title="Ta bort" onclick="delEq(${i})">×</button></td></tr>`).join('')||'<tr><td colspan="10" style="text-align:center;color:var(--mu);padding:26px">Inga poster ännu. Välj typ ovan och klicka på "+ Lägg till".</td></tr>'}</table></div>`}
function infoTab(h){const n=x=>p.eq.filter(e=>e.s==x).length,types=[...new Set(p.eq.map(e=>e.t))];
  h.innerHTML=pgh('Information','Fabrikat och modeller på utrustning, så att du vet exakt vad som ska bytas när något går sönder.',`<select id="nt" style="width:auto">${EQT.map(x=>`<option>${x}</option>`).join('')}</select><div class="mw"><button class="btn" onclick="mnu(this)">Fler ▾</button><div class="mnu" hidden><button onclick="pick('eqx')">Importera Excel/CSV</button><button onclick="lbO={pi:cur,t:'Alla',mk:'Alla',cp:1,sel:null};labelBox()">Skapa etiketter</button></div></div><button class="btn pri" onclick="addEq()">+ Lägg till</button>`)
  +`<div class="kp"><div><b>${p.eq.length}</b><span>Poster</span></div><div><b>${n('Behöver åtgärd')}</b><span>Behöver åtgärd</span></div><div><b>${n('Ur funktion')}</b><span>Ur funktion</span></div></div><div class="chips"><input class="srch" style="max-width:300px" placeholder="Sök fabrikat, modell, plats/hyresgäst..." value="${esc(iq)}" oninput="iq=this.value;$('eqt').innerHTML=eqTable()"><select class="srch" style="width:auto" onchange="it_=this.value;$('eqt').innerHTML=eqTable()"><option>Alla</option>${types.map(x=>`<option ${x==it_?'selected':''}>${x}</option>`).join('')}</select></div><div id="eqt">${eqTable()}</div>`}
function addEq(){p.eq.unshift({t:$('nt').value,b:'',m:'',l:'',d:'',g:'',s:'OK',n:''});it_='Alla';iq='';save();render()}
function eqs(i,k,v){p.eq[i][k]=v;save();if(k=='s'||k=='t')render()}
function delEq(i){const e=p.eq[i];cfm(`Är du säker på att du vill ta bort ${esc(e.t+' '+(e.b||''))}?`,()=>{p.eq.splice(i,1);save();render()})}

/* Hissar, garageportar, grindar, kontakter */
function card(tb,o,i){const m=MD[tb],a=m.data,td=new Date().toISOString().slice(0,10);
  const fld=f=>{const k=f[0],l=f[1],t=f[2],x=f[3],v=o[k]||'',on=`onchange="mi('${a}',${i},'${k}',this.value)"`;
    const inp=t=='s'?`<select ${on}><option value=""></option>${x.map(z=>`<option ${z==v?'selected':''}>${z}</option>`).join('')}</select>`:t=='f'?`<select ${on}><option value=""></option>${p.fl.map(z=>`<option ${z==v?'selected':''}>${esc(z)}</option>`).join('')}</select>`:t=='d'?`<input type="date" value="${v}" ${on}>`:t=='a'?`<textarea rows="2" ${on}>${esc(v)}</textarea>`:`<input value="${esc(v)}" ${on}>`;
    return `<label class="fld ${t=='a'?'wide':''}"><span>${l}</span>${inp}</label>`};
  const due=m.fs.filter(f=>f[3]=='r'&&o[f[0]]).map(f=>tg(o[f[0]],td)).join('');
  return `<div class="mc"><div class="mh"><input value="${esc(o.n||'')}" title="Byt namn" onchange="mi('${a}',${i},'n',this.value)">${o.st?`<span class="tg" style="color:${stc(o.st)};border-color:${stc(o.st)}">${o.st}</span>`:''}${due}<button class="btn dng" title="Ta bort" onclick="delIt('${tb}',${i})">×</button></div><div class="mf">${m.fs.map(fld).join('')}</div></div>`}
function modTab(h,tb){const m=MD[tb],L=p[m.data];
  h.innerHTML=pgh(tb,m.sub,`<button class="btn pri" onclick="addIt('${tb}')">+ Lägg till ${m.one}</button>`)+(L.length?`<div class="mg">${L.map((o,i)=>card(tb,o,i)).join('')}</div>`:`<div class="empty">Inga ${tb.toLowerCase()} inlagda ännu.<br>Klicka på "+ Lägg till ${m.one}".</div>`)}
function mi(a,i,k,v){p[a][i][k]=v;save();if(k=='st')render()}
function addIt(tb){const m=MD[tb],a=m.data,o={n:m.nm+' '+(p[a].length+1)};if(m.fs.some(f=>f[0]=='st'))o.st='OK';p[a].push(o);save();render()}
function delIt(tb,i){const a=MD[tb].data;cfm(`Är du säker på att du vill ta bort ${esc(p[a][i].n||'den här posten')}?`,()=>{p[a].splice(i,1);save();render()})}

/* Påminnelser, åtgärder, sök */
const ISO=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'');
function autoRem(q){const r=[];
  q.eq.forEach(e=>{if(ISO(e.g)&&e.s!='Utbytt')r.push([`Garanti går ut: ${e.t} ${e.b||''}`.trim(),e.g,'Information'])});
  Object.entries(MD).forEach(([tbn,m])=>(q[m.data]||[]).forEach(o=>m.fs.forEach(f=>{if(f[3]=='r'&&ISO(o[f[0]]))r.push([`${o.n}: ${f[1].toLowerCase()}`,o[f[0]],tbn])})));
  Object.entries(q.D).forEach(([tb,R])=>R.forEach(x=>{if(ISO(x[1])&&/^nästa/i.test(x[0]))r.push([`${tb}: ${x[0].toLowerCase()}`,x[1],tb])}));
  return r.sort((a,b)=>a[1]<b[1]?-1:1)}
const allRem=q=>[...q.rem,...autoRem(q)].sort((a,b)=>a[1]<b[1]?-1:1);
function autoHtml(q){const td=new Date().toISOString().slice(0,10),a=autoRem(q);
  return a.length?`<h2>Automatiska påminnelser</h2><p class="hint">Hämtas från garantier, hissar, portar, grindar och rader som börjar med "Nästa".</p><div class="card">${a.map(r=>`<div class="row"><div>${esc(r[0])}</div><div class="chips" style="margin:0">${tg(r[1],td)}<span>${r[1]}</span></div></div>`).join('')}</div>`:''}
function todoHtml(){const r=[];
  P.forEach(q=>{q.eq.forEach(e=>{if(e.s&&e.s!='OK'&&e.s!='Utbytt')r.push([q.n,'Information',`${e.t} ${e.b||''}${e.l?' ('+e.l+')':''}`,e.s])});Object.entries(MD).forEach(([tb,m])=>(q[m.data]||[]).forEach(o=>{if(o.st&&o.st!='OK')r.push([q.n,tb,o.n,o.st])}))});
  return `<h2>Att åtgärda</h2><div class="card">${r.map(x=>`<div class="row"><div>${esc(x[0])} <span style="color:var(--mu)">› ${x[1]} · ${esc(x[2])}</span></div><span class="tg ${x[3]=='Ur funktion'?'late':'soon'}">${x[3]}</span></div>`).join('')||'<div class="row"><span>Inget att åtgärda just nu. Bra jobbat!</span></div>'}</div>`}
