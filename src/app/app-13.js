/* ===== v1.10: mobil/webb (PWA) – länk som fyller i molninställningen på mobilen ===== */
const WEB_URL='https://em1lw3st.github.io/Fastighetskollen/';
function mobLink(){const c=cfg();if(!c)return;
  const l=WEB_URL+'#cfg='+encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify({url:c.url,key:c.key})))));
  const done=()=>{const b=document.getElementById('mlb');if(b){b.textContent='Kopierad ✓';setTimeout(()=>{b.textContent='Kopiera mobillänk'},2500)}};
  const fb=()=>{const t=document.getElementById('mlt');if(t){t.style.display='block';t.value=l;t.select()}};
  try{navigator.clipboard.writeText(l).then(done,fb)}catch(e){fb()}}
(function(){const r0=profBox;profBox=function(){r0.apply(this,arguments);
  const m0=document.querySelector('#mo .mo>div');
  if(window.__PWA&&m0&&!document.getElementById('fkv')){const v=document.createElement('div');v.id='fkv';v.className='hint';v.style.marginTop='14px';v.textContent='Webbversion '+(window.__FKV||'?');m0.insertBefore(v,[...m0.querySelectorAll('.chips')].pop()||null)}
  if(window.__PWA||!cfg()||!ses())return;
  const m=document.querySelector('#mo .mo>div');if(!m||document.getElementById('mlb'))return;
  const d=document.createElement('div');
  d.innerHTML='<div class="lbl">Mobilen</div><div class="hint" style="margin-bottom:8px">Öppna <b>'+WEB_URL.replace('https://','')+'</b> på mobilen och logga in med samma konto. Slipper du skriva nyckeln för hand: kopiera länken nedan, skicka den till dig själv och öppna den på mobilen. Länken innehåller bara din anon-nyckel (publik per design), men dela den inte med andra.</div><button class="btn" id="mlb" onclick="mobLink()">Kopiera mobillänk</button><textarea id="mlt" readonly style="display:none;margin-top:8px" rows="3" onclick="this.select()"></textarea>';
  const ch=[...m.querySelectorAll('.chips')].pop();m.insertBefore(d,ch||null)}})();
