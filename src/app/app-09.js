let MF=0;
async function mat(q,o,k){const m0=lsg('fk.rk')||{},have={};
    if(o)[...(o.files||[]).map(f=>f.path),...Object.values(o.plans||{}),...Object.values(o.skp||{}),o.glb,...(o.eq||[]).map(e=>e.ph),...(o.eq||[]).flatMap(e=>(e.docs||[]).map(d=>d.path))].filter(Boolean).forEach(pa=>{if(m0[pa])have[m0[pa]]=pa});
    q.dir=(o&&o.dir)||q.dir;dir(q);
    const get=async(rk,name,cat)=>{if(have[rk])return have[rk];try{stat('Hämtar '+name+'…');const b=await stor('GET',rk),pa=await fk.importFile(q.dir,cat,name,b),m=lsg('fk.rk')||{},u=lsg('fk.up')||{};m[pa]=rk;lss('fk.rk',m);u[ses().u+'/'+rk]=1;lss('fk.up',u);have[rk]=pa;return pa}catch(e){MF++;return null}};
    if(Array.isArray(q.files)){const F=[];for(const f of q.files){const pa=f.rk&&await get(f.rk,f.name,f.fm||'Övrigt');if(pa)F.push({name:f.name,img:f.img,fm:f.fm,path:pa})}q.files=F}else q.files=o?o.files:[];
    if(q.plansR){const pl={};for(const[n,r]of Object.entries(q.plansR)){const pa=await get(r.rk,r.name,'Planritningar');if(pa)pl[n]=pa}q.plans=pl;delete q.plansR}else q.plans=o?o.plans:{};
    if(q.skpR){const sk={};for(const[n,r]of Object.entries(q.skpR)){const pa=await get(r.rk,r.name,'Planritningar');if(pa)sk[n]=pa}q.skp=sk;delete q.skpR}else q.skp=o?o.skp:{};
    if(q.glbR){q.glb=await get(q.glbR.rk,q.glbR.name,'3D-modell');delete q.glbR}else q.glb=o?o.glb:null;
    for(const e of q.eq||[]){if(e.phR){const pa=await get(e.phR.rk,e.phR.name,'Utrustning');if(pa)e.ph=pa;delete e.phR}else{const oe=((o&&o.eq)||[]).find(x=>x.id&&x.id==e.id);if(oe&&oe.ph)e.ph=oe.ph}
      if(e.docsR){e.docs=[];for(const d of e.docsR){const pa=await get(d.rk,d.name,'Utrustning');if(pa)e.docs.push({name:d.name,path:pa})}delete e.docsR}else{const oe=((o&&o.eq)||[]).find(x=>x.id&&x.id==e.id);if(oe&&oe.docs)e.docs=oe.docs}}
    if(!k)q.nk=o?o.nk:[];return norm(q)}
async function applyRemote(row){const old=new Map(P.map(q=>[q.id,q])),k=syn().keys,m0=lsg('fk.rk')||{};let fail=0;const np=[];
  MF=0;for(const q of (row.data&&row.data.P)||[]){np.push(await mat(q,old.get(q.id),k))}fail=MF;
  if(fail){stat(fail+' fil(er) kunde inte hämtas. Inget har ändrats.');return fail}
  SYNCING=true;try{P.filter(q=>q.sh).forEach(q=>np.push(q));P=np;if(!P.length)P=[norm({id:Date.now(),n:'Ny fastighet',a:'',y:YR(),ar:'–',fl:['Källare','Plan 1'],D:D0(),rem:[]})];cur=Math.min(cur,P.length-1);save();const s=syn();s.seen=row.updated_at;s.dirty=false;s.last=Date.now();lss('fk.syn',s)}finally{SYNCING=false}render();build();return 0}
async function syncStart0(){if(!cfg()||!ses())return;stat('Synkar…');try{const row=await pullRow(),s=syn();
  if(!row){await pushNow();return}
  if(row.updated_at===s.seen){if(s.dirty)await pushNow();else stat('Synkad');return}
  if(s.seen&&!s.dirty){if(!await applyRemote(row)){stat('Uppdaterad från molnet');toast('Uppdaterad från molnet')}return}
  askSync(row)}catch(e){stat(e.net?'Offline – synkas senare':'Synkfel: '+e.message)}}
function askSync(row){const n=((row.data&&row.data.P)||[]).length;modal(`<p>Vilken version vill du använda?</p><div class="hint" style="margin-bottom:14px">Molnet innehåller ${n} fastighet(er), senast ändrat ${new Date(row.updated_at).toLocaleString('sv-SE')}. Den här enheten har ${P.length}. Inget skrivs över förrän du väljer.</div><div class="chips" style="margin:0;flex-direction:column;align-items:stretch"><button class="btn pri" onclick="cfx();pickRemote()">Hämta från molnet<br><small style="font-weight:400">Ersätter data på den här enheten</small></button><button class="btn" onclick="cfx();pickLocal()">Behåll den här enheten<br><small style="font-weight:400">Skriver över molnet</small></button><button class="btn ghost" onclick="cfx();stat('Ej synkad')">Avgör senare</button></div>`)}
async function pickRemote(){try{if(!await applyRemote(await pullRow()))stat('Hämtad från molnet')}catch(e){stat('Synkfel: '+e.message)}}
async function pickLocal(){try{await pushNow()}catch(e){stat('Synkfel: '+e.message)}}
function onSaved0(){if(!CLOUD||SYNCING||!ses()||!syn().on)return;const s=syn();s.dirty=true;lss('fk.syn',s);clearTimeout(pTm);pTm=setTimeout(()=>pushNow().catch(e=>stat(e.net?'Offline – synkas senare':'Synkfel: '+e.message)),2500)}
async function logOut(){try{const t=ses()&&ses().a;if(t)await api('/auth/v1/logout',{m:'POST',t})}catch(e){}lss('fk.ses',null);cfx();profBadge();toast('Utloggad')}
const sqlTxt=`create table if not exists fk_data (
  user_id uuid primary key default auth.uid(),
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table fk_data enable row level security;
drop policy if exists "egen data" on fk_data;
create policy "egen data" on fk_data for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public)
  values ('fk-files', 'fk-files', false) on conflict do nothing;
drop policy if exists "egna filer visa" on storage.objects;
create policy "egna filer visa" on storage.objects for select
  using (bucket_id = 'fk-files' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "egna filer ladda upp" on storage.objects;
create policy "egna filer ladda upp" on storage.objects for insert
  with check (bucket_id = 'fk-files' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "egna filer ersatt" on storage.objects;
create policy "egna filer ersatt" on storage.objects for update
  using (bucket_id = 'fk-files' and (storage.foldername(name))[1] = auth.uid()::text);

create table if not exists fk_shared (
  key text primary key,
  owner uuid not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid
);
create table if not exists fk_shares (
  key text not null,
  owner uuid not null,
  prop_name text,
  member_email text not null,
  role text not null check (role in ('read','edit')),
  created_at timestamptz default now(),
  primary key (key, member_email)
);
alter table fk_shared enable row level security;
alter table fk_shares enable row level security;

drop policy if exists "shares visa" on fk_shares;
drop policy if exists "shares skapa" on fk_shares;
drop policy if exists "shares andra" on fk_shares;
drop policy if exists "shares ta bort" on fk_shares;
create policy "shares visa" on fk_shares for select
  using (owner = auth.uid() or lower(member_email) = lower(auth.jwt()->>'email'));
create policy "shares skapa" on fk_shares for insert
  with check (owner = auth.uid() and left(key, 8) = left(auth.uid()::text, 8));
create policy "shares andra" on fk_shares for update
  using (owner = auth.uid()) with check (owner = auth.uid());
drop policy if exists "shares ta bort" on fk_shares;
create policy "shares ta bort" on fk_shares for delete
  using (owner = auth.uid() or lower(member_email) = lower(auth.jwt()->>'email'));

drop policy if exists "shared visa" on fk_shared;
drop policy if exists "shared skapa" on fk_shared;
drop policy if exists "shared andra" on fk_shared;
drop policy if exists "shared ta bort" on fk_shared;
create policy "shared visa" on fk_shared for select
  using (owner = auth.uid() or exists (select 1 from fk_shares s where s.key = fk_shared.key
    and s.owner = fk_shared.owner and lower(s.member_email) = lower(auth.jwt()->>'email')));
create policy "shared skapa" on fk_shared for insert
  with check (owner = auth.uid() and left(key, 8) = left(auth.uid()::text, 8));
drop policy if exists "shared andra" on fk_shared;
create policy "shared andra" on fk_shared for update
  using (owner = auth.uid() or exists (select 1 from fk_shares s where s.key = fk_shared.key
    and s.owner = fk_shared.owner and s.role = 'edit' and lower(s.member_email) = lower(auth.jwt()->>'email')))
  with check (owner = auth.uid() or exists (select 1 from fk_shares s where s.key = fk_shared.key
    and s.owner = fk_shared.owner and s.role = 'edit' and lower(s.member_email) = lower(auth.jwt()->>'email')));
drop policy if exists "shared ta bort" on fk_shared;
create policy "shared ta bort" on fk_shared for delete using (owner = auth.uid());

drop policy if exists "delade filer visa" on storage.objects;
drop policy if exists "delade filer ladda upp" on storage.objects;
drop policy if exists "delade filer ersatt" on storage.objects;
create policy "delade filer visa" on storage.objects for select
  using (bucket_id = 'fk-files' and (storage.foldername(name))[1] = 's' and (
    left((storage.foldername(name))[2], 8) = left(auth.uid()::text, 8)
    or exists (select 1 from fk_shares s where s.key = (storage.foldername(name))[2]
      and lower(s.member_email) = lower(auth.jwt()->>'email'))));
drop policy if exists "delade filer ladda upp" on storage.objects;
create policy "delade filer ladda upp" on storage.objects for insert
  with check (bucket_id = 'fk-files' and (storage.foldername(name))[1] = 's' and (
    left((storage.foldername(name))[2], 8) = left(auth.uid()::text, 8)
    or exists (select 1 from fk_shares s where s.key = (storage.foldername(name))[2]
      and s.role = 'edit' and lower(s.member_email) = lower(auth.jwt()->>'email'))));
drop policy if exists "delade filer ersatt" on storage.objects;
create policy "delade filer ersatt" on storage.objects for update
  using (bucket_id = 'fk-files' and (storage.foldername(name))[1] = 's' and (
    left((storage.foldername(name))[2], 8) = left(auth.uid()::text, 8)
    or exists (select 1 from fk_shares s where s.key = (storage.foldername(name))[2]
      and s.role = 'edit' and lower(s.member_email) = lower(auth.jwt()->>'email'))));`;
function cfgUrl(x){x=(x||'').trim();try{const t=new URL(x);let m=/supabase\.com\/dashboard\/project\/([a-z0-9]+)/i.exec(t.href);if(m)return 'https://'+m[1]+'.supabase.co';return t.protocol==='https:'?t.origin:''}catch(e){return ''}}
function cfgSave(){const u=cfgUrl($('cu').value),k=$('ck').value.replace(/\s+/g,'');if(!u||k.length<20)return aMsg('Fyll i både Project URL (https://xxxx.supabase.co) och anon-nyckel.');lss('fk.cfg',{url:u,key:k});profBox()}
function profBox(){profBadge();
  if(!CLOUD)return modal(`<p>Min profil</p><div class="hint" style="margin-bottom:14px">Konton och synkning mellan enheter finns i den installerade appen.</div><button class="btn on" onclick="cfx()">Stäng</button>`);
  const c=cfg(),s=ses(),sy=syn();let h=`<p>Min profil</p><div class="lbl" style="margin-top:0">Ditt namn</div><input value="${esc(pname())}" placeholder="Visas på startsidan" onchange="lss('fk.name',this.value.trim());profBadge()">`;
  if(!c)h+=`<div class="lbl">Synka mellan enheter</div><div class="hint" style="margin-bottom:10px">För inloggning och synk används en gratis molndatabas (Supabase). Du slipper egen server, men gör engångsinställningen nedan (ca 10 minuter). Finns filen <b>cloud.json</b> i appens mapp fylls detta i automatiskt.</div><ol class="hint" style="padding-left:18px;margin:0 0 10px"><li>Skapa ett gratis projekt på supabase.com.</li><li>Öppna SQL Editor, klistra in koden nedan och kör den.</li><li>Gå till Project Settings › API och kopiera Project URL och anon public key hit.</li></ol><textarea class="sql" readonly onclick="this.select()">${esc(sqlTxt)}</textarea><input id="cu" placeholder="Project URL, https://xxxx.supabase.co" style="margin-top:10px"><input id="ck" placeholder="anon public key" style="margin-top:8px"><div class="aem" id="aem"></div><button class="btn pri" onclick="cfgSave()">Spara</button>`;
  else if(!s)h+=`<div class="lbl">Logga in</div>${authForm(0)}<button class="lnk" onclick="lss('fk.cfg',null);profBox()" style="margin-top:6px">Ändra molninställningar</button>`;
  else h+=`<div class="lbl">Konto</div><div class="sgrp"><div class="srow"><span>${esc(s.em||'')}<small>${esc(badgeS().split(' · ')[0])}</small></span><button class="btn" onclick="syncNow()">Synka nu</button></div><div class="srow"><span>Synka automatiskt<small>Skickar ändringar några sekunder efter att du sparat.</small></span>${sw('sya',sy.on,"setSyn({on:this.checked})")}</div><div class="srow"><span>Synka nycklar och koder<small>Av som standard. Koderna lagras i klartext i molnet om du slår på detta.</small></span>${sw('syk',sy.keys,"setSyn({keys:this.checked})")}</div></div><div class="hint" style="margin:10px 0">Allt synkas: information, foton, planritningar, dokument och 3D-modeller. Saknas fillagringen, kör SQL-koden nedan en gång i Supabase.</div><details style="margin-bottom:10px"><summary class="hint" style="cursor:pointer">Visa SQL-koden</summary><textarea class="sql" readonly onclick="this.select()">${esc(sqlTxt)}</textarea></details><div class="hint" style="display:none"></div><div class="chips" style="margin:0"><button class="btn dng" onclick="logOut()">Logga ut</button></div>`;
  modal(h+`<div class="chips" style="margin:18px 0 0"><button class="btn on" onclick="cfx()">Klar</button></div>`,520)}
function setSyn(o){const s=Object.assign(syn(),o);if('keys' in o)s.dirty=true;lss('fk.syn',s);if(s.on&&s.dirty)onSaved()}
async function syncNow0(){stat('Synkar…');try{const row=await pullRow(),s=syn();if(row&&row.updated_at!==s.seen){if(s.dirty||!s.seen)return askSync(row);if(!await applyRemote(row))stat('Uppdaterad från molnet')}else await pushNow()}catch(e){stat(e.net?'Offline – synkas senare':'Synkfel: '+e.message)}profBox()}
async function boot(){if(booted||!CLOUD)return;booted=true;profBadge();if(!cfg())return;if(!ses()){if(lsg('fk.skip')&&!lsg('fk.cfg'))return;return gate()}await syncStart()}
if(CLOUD){document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ses()&&!syn().dirty&&!$('gate')&&!document.querySelector('#mo .mo'))syncStart()});setInterval(()=>{const a=document.activeElement;if(ses()&&!syn().dirty&&!document.hidden&&!(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName))&&!document.querySelector('#mo .mo'))syncStart()},3e5)}
let lastG='';
function tabRows(){const tb=$('tabs'),g=tb&&tb.querySelector('.seg.grp');if(!g||G)return;const add=tb.querySelector('.tab.add'),pills=[...tb.querySelectorAll('.tab:not(.add)')],cg=tgOf(tab),sl=cg!=lastG;lastG=cg;
  const r1=document.createElement('div');r1.className='trow1';r1.append(g);if(add){add.classList.add('plusb');r1.append(add)}
  tb.append(r1);if(pills.length){const r2=document.createElement('div');r2.className='trow2'+(sl?' slide':'');pills.forEach(x=>r2.append(x));tb.append(r2)}tb.classList.add('two')}
function mnu(b){const m=b.nextElementSibling;const o=m.hidden;document.querySelectorAll('.mnu').forEach(x=>x.hidden=true);m.hidden=!o}
document.addEventListener('click',e=>{if(!e.target.closest('.mw'))document.querySelectorAll('.mnu').forEach(x=>x.hidden=true)});
function render(){if(tab!='Nycklar')kshow=false;const rp=!!(RO||roP());document.body.classList.toggle('ro',rp);document.body.classList.toggle('rop',!RO&&rp);if(rp){E=false;tl='h'}render0();gl[tgOf(tab)]=tab;tabRows();if(rp)applyRO();profBadge()}


/* ===== v1.7 ===== */
const nid=()=>Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join('');
