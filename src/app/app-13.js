/* ===== v1.10: mobil/webb (PWA) – länk som fyller i molninställningen på mobilen ===== */
const WEB_URL='https://em1lw3st.github.io/Fastighetskollen/';
function mobLink(){const c=cfg();if(!c)return;
  const l=WEB_URL+'#cfg='+encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify({url:c.url,key:c.key})))));
  const done=()=>{const b=document.getElementById('mlb');if(b){b.textContent='Kopierad ✓';setTimeout(()=>{b.textContent='Kopiera mobillänk'},2500)}};
  const fb=()=>{const t=document.getElementById('mlt');if(t){t.style.display='block';t.value=l;t.select()}};
  try{navigator.clipboard.writeText(l).then(done,fb)}catch(e){fb()}}
const DL_URL='https://github.com/EM1LW3ST/Fastighetskollen/releases/latest';
function inviteText(code){return 'Hej! Så här kommer du igång med Fastighetskollen:\n\n• Mobil: öppna '+WEB_URL+' i Safari och välj Dela › Lägg till på hemskärmen.\n• Windows-dator: ladda ner Setup-filen här: '+DL_URL+'\n\nSkapa konto med din e-post, ett lösenord och inbjudningskoden: '+code}
async function copyInvite(){const c=window.__inv;if(!c)return;const done=()=>{const b=document.getElementById('ivb');if(b){b.textContent='Kopierad ✓';setTimeout(()=>{b.textContent='Kopiera inbjudan'},2500)}};
  const fb=()=>{const t=document.getElementById('ivt');if(t){t.style.display='block';t.value=inviteText(c);t.select()}};
  try{await navigator.clipboard.writeText(inviteText(c));done()}catch(e){fb()}}
(function(){const r0=profBox;profBox=function(){r0.apply(this,arguments);
  const m0=document.querySelector('#mo .mo>div');
  if(window.__PWA&&m0&&!document.getElementById('fkv')){const v=document.createElement('div');v.id='fkv';v.className='hint';v.style.marginTop='14px';v.textContent='Webbversion '+(window.__FKV||'?');m0.insertBefore(v,[...m0.querySelectorAll('.chips')].pop()||null)}
  if(!cfg()||!ses()||!m0||document.getElementById('ivb'))return;
  (async()=>{try{const t=await token();const c=await api('/rest/v1/rpc/fk_invite_code',{m:'POST',t,b:{}});
    const m=document.querySelector('#mo .mo>div');if(!m||!c||typeof c!='string'||document.getElementById('ivb'))return;window.__inv=c;
    const d=document.createElement('div');d.style.marginTop='14px';
    d.innerHTML='<div class="lbl">Bjud in medlemmar</div><div class="hint" style="margin-bottom:8px">Inbjudningskod: <b style="user-select:all;-webkit-user-select:all">'+esc(c)+'</b><br>Skicka texten nedan till den du vill bjuda in. De skapar sitt eget konto med koden.</div><button class="btn" id="ivb" onclick="copyInvite()">Kopiera inbjudan</button><textarea id="ivt" readonly style="display:none;margin-top:8px" rows="6" onclick="this.select()"></textarea>';
    const ch=[...m.querySelectorAll('.chips')].pop();m.insertBefore(d,ch||null)}catch(e){}})()}})();
