function panel(){const e=$('pp');if(!e)return;const k=ck();
  if(!sel||!k[sel.t][sel.i]){e.innerHTML='<div class="pt" style="color:var(--mu);font-size:12px">Inget markerat.</div>';return}
  const o=k[sel.t][sel.i],x='<button class="btn" onclick="delSel()">Ta bort</button>';
  e.innerHTML='<div class="pt">'+(sel.t=='r'?`<input style="width:150px" placeholder="Rumsnamn" value="${esc(o.n)}" onchange="ed('n',this.value)"><input style="width:190px" list="tl2" placeholder="Hyresgäst / företag" value="${esc(o.t||'')}" onchange="ed('t',this.value.trim())"><datalist id="tl2">${tn().map(t=>`<option value="${esc(t)}">`).join('')}</datalist><input type="number" step=".1" style="width:90px" title="Yta i m²" value="${ar(o).toFixed(1)}" onchange="ed('m',+this.value||0)"> m²<input type="number" step=".2" style="width:80px" title="Bredd i m" value="${o.w/5}" onchange="ed('w',Math.max(1,Math.round(this.value*5)))"> ×<input type="number" step=".2" style="width:80px" title="Längd i m" value="${o.h/5}" onchange="ed('h',Math.max(1,Math.round(this.value*5)))"> m${roomEq(o)}`
   :sel.t=='o'?objPanel(o)
   :sel.t=='k'?`<input style="width:220px" placeholder="Namn, t.ex. Elcentral plan 1" value="${esc(o.n||'')}" onchange="ed('n',this.value)">`
   :`<button class="btn" onclick="wd(-2)">Smalare</button><button class="btn" onclick="wd(2)">Bredare</button>`+(sel.t=='d'?`<button class="btn" onclick="ed('f',${o.f?0:1})">Vänd svängning</button>`:''))+x+'</div>'}
function ed(k,v){hp();const o=ck()[sel.t][sel.i];o[k]=v;if(k=='w'||k=='h')delete o.m;save();draw();panel()}
function wd(d){const o=ck()[sel.t][sel.i];ed('l',Math.max(4,(o.l||(sel.t=='d'?8:10))+d))}
function delSel(){if(!sel)return;hp();ck()[sel.t].splice(sel.i,1);sel=null;save();draw();panel()}
function zm(f,cx=zv.x+zv.w/2,cy=zv.y+zv.h/2){const w=cl(zv.w*f,25,500),h=w*zv.h/zv.w;zv.x=clx(cx-(cx-zv.x)*w/zv.w,w);zv.y=cly(cy-(cy-zv.y)*h/zv.h,h);zv.w=w;zv.h=h;draw()}
function pt(e){const r=$('ps').getBoundingClientRect();return[zv.x+(e.clientX-r.left)/r.width*zv.w,zv.y+(e.clientY-r.top)/r.height*zv.h]}
function hit2(x,y){const k=ck(),n=(a,m)=>a.findIndex(o=>Math.hypot(o.x-x,o.y-y)<m);let i;
  if((i=n(k.k,3))>=0)return{t:'k',i};if((i=n(k.d,5))>=0)return{t:'d',i};if((i=n(k.w,6))>=0)return{t:'w',i};for(let z=(k.o||[]).length-1;z>=0;z--)if(inO(k.o[z],x,y))return{t:'o',i:z};
  let j=-1,a=1e9;k.r.forEach((r,q)=>{if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h&&r.w*r.h<a){a=r.w*r.h;j=q}});return j>=0?{t:'r',i:j}:null}
function edge(x,y){let b=null;
  ck().r.forEach(r=>[[r.x,r.y,r.x+r.w,r.y,'h'],[r.x,r.y+r.h,r.x+r.w,r.y+r.h,'h'],[r.x,r.y,r.x,r.y+r.h,'v'],[r.x+r.w,r.y,r.x+r.w,r.y+r.h,'v']].forEach(([x1,y1,x2,y2,o])=>{const px=cl(x,x1,x2),py=cl(y,y1,y2),d=Math.hypot(x-px,y-py);if(d<6*zv.w/150&&(!b||d<b.d))b={d,x:o=='h'?Math.round(px):x1,y:o=='h'?y1:Math.round(py),o}}));
  return b}
const onE=(q,r)=>(Math.abs(q.y-r.y)<.6||Math.abs(q.y-r.y-r.h)<.6)&&q.x>=r.x-.6&&q.x<=r.x+r.w+.6||(Math.abs(q.x-r.x)<.6||Math.abs(q.x-r.x-r.w)<.6)&&q.y>=r.y-.6&&q.y<=r.y+r.h+.6;
function bb(){const k=ck(),a=[...k.r.map(r=>[r.x,r.y,r.x+r.w,r.y+r.h]),...[...k.d,...k.w,...k.k,...(k.o||[])].map(o=>[o.x,o.y,o.x,o.y])];return a.length?[Math.min(...a.map(q=>q[0])),Math.min(...a.map(q=>q[1])),Math.max(...a.map(q=>q[2])),Math.max(...a.map(q=>q[3]))]:[0,0,150,100]}
function home(){const r=$('ps').getBoundingClientRect(),as=r.height/r.width;zv.w=Math.max(WW,WH/as);zv.h=zv.w*as;zv.x=(WW-zv.w)/2;zv.y=(WH-zv.h)/2;draw()}
function fit(){const q=bb(),r=$('ps').getBoundingClientRect(),as=r.height/r.width,w=Math.max(40,q[2]-q[0]+16,(q[3]-q[1]+16)/as);zv.w=w;zv.h=w*as;zv.x=(q[0]+q[2])/2-w/2;zv.y=(q[1]+q[3])/2-zv.h/2;draw()}
function fs(){$('wk').classList.toggle('fs');draw();setTimeout(draw,60)}
addEventListener('resize',()=>{if($('ps'))draw()});
function wire(){const s=$('ps');let a=null,m0=null,pan=null;
  s.onpointerdown=e=>{const[x,y]=pt(e),k=ck();s.setPointerCapture(e.pointerId);
    if(e.button==1||e.button==2||tl=='h'){pan={cx:e.clientX,cy:e.clientY,x:zv.x,y:zv.y};return}
    if(tl=='r'){a=[sn(x),sn(y)];dr={x:a[0],y:a[1],w:0,h:0};sel=null}
    else if(tl=='k'){hp();k.k.push({x:Math.round(x),y:Math.round(y),m:mt});sel={t:'k',i:k.k.length-1};save()}
    else if(tl=='o'){hp();k.o=k.o||[];k.o.push({x:Math.round(x),y:Math.round(y),t:ot,r:0,n:ot});sel={t:'o',i:k.o.length-1};save()}
    else if(tl=='x'){const h=hit2(x,y);if(h){hp();k[h.t].splice(h.i,1);save()}sel=null}
    else if(tl=='d'||tl=='w'){const b=edge(x,y);if(b){hp();const A=tl=='d'?k.d:k.w;A.push({x:b.x,y:b.y,o:b.o,l:tl=='d'?8:10});sel={t:tl,i:A.length-1};save()}}
    else{sel=hit2(x,y);m0=null;if(!sel)pan={cx:e.clientX,cy:e.clientY,x:zv.x,y:zv.y};if(sel){const o=k[sel.t][sel.i];m0={x,y,o:{...o},m:false,att:sel.t=='r'?[...k.d,...k.w].filter(q=>onE(q,o)).concat(k.k.concat(k.o||[]).filter(q=>q.x>=o.x&&q.x<=o.x+o.w&&q.y>=o.y&&q.y<=o.y+o.h)).map(q=>({q,x:q.x,y:q.y})):[]}}}
    draw();panel()};
  s.onpointermove=e=>{
    if(pan){const r=s.getBoundingClientRect(),f=zv.w/r.width;zv.x=clx(pan.x-(e.clientX-pan.cx)*f,zv.w);zv.y=cly(pan.y-(e.clientY-pan.cy)*f,zv.h);draw();return}
    const[x,y]=pt(e);
    if(a){const bx=sn(x),by=sn(y);dr={x:Math.min(a[0],bx),y:Math.min(a[1],by),w:Math.abs(bx-a[0]),h:Math.abs(by-a[1])};draw();return}
    if(m0&&sel){const o=ck()[sel.t][sel.i];if(!m0.m){if(Math.hypot(x-m0.x,y-m0.y)<1)return;hp();m0.m=true}
      if(sel.t=='r'){const dx=sn(x-m0.x),dy=sn(y-m0.y);o.x=m0.o.x+dx;o.y=m0.o.y+dy;m0.att.forEach(t=>{t.q.x=t.x+dx;t.q.y=t.y+dy})}
      else if(sel.t=='k'||sel.t=='o'){o.x=Math.round(x);o.y=Math.round(y)}
      else{const b=edge(x,y);if(b){o.x=b.x;o.y=b.y;o.o=b.o}}
      draw()}};
  s.onpointerup=()=>{pan=null;if(a){if(dr.w>=5&&dr.h>=5){hp();ck().r.push({...dr,n:rt});sel={t:'r',i:ck().r.length-1}}a=null;dr=null}m0=null;save();draw();panel()};
  s.oncontextmenu=e=>e.preventDefault();
  s.addEventListener('wheel',e=>{e.preventDefault();const[x,y]=pt(e);zm(e.deltaY<0?.85:1.18,x,y)},{passive:false})}
document.addEventListener('keydown',e=>{if(!$('ps')||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const c=e.ctrlKey||e.metaKey;
  if(e.key.startsWith('Arrow')){e.preventDefault();pn(e.key=='ArrowRight'?1:e.key=='ArrowLeft'?-1:0,e.key=='ArrowDown'?1:e.key=='ArrowUp'?-1:0);return}
  if(c&&e.key.toLowerCase()=='z'){e.preventDefault();e.shiftKey?redo():undo()}else if(c&&e.key.toLowerCase()=='y'){e.preventDefault();redo()}else if((e.key=='Delete'||e.key=='Backspace')&&sel){e.preventDefault();delSel()}});
async function exp(){
  const cs=getComputedStyle(document.documentElement),res=t=>t.replace(/var\((--[\w-]+)\)/g,(_,v)=>cs.getPropertyValue(v).trim());
  const q=bb(),x1=q[0]-10,y1=q[1]-16,w=q[2]-q[0]+20,h=q[3]-q[1]+26,W2=2400,H2=Math.round(2400*h/w),fz=Math.max(4,w/45);
  const svg=res(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x1} ${y1} ${w} ${h}" width="${W2}" height="${H2}"><rect x="${x1}" y="${y1}" width="${w}" height="${h}" fill="var(--bg)"/><text x="${x1+3}" y="${y1+fz+2}" font-size="${fz}" font-family="Georgia,serif" fill="var(--tx)">${esc(p.n)} · ${esc(p.fl[fl])}</text>${body(ck())}</svg>`);
  const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=W2;c.height=H2;c.getContext('2d').drawImage(im,0,0);
    fk.png((p.n+' '+p.fl[fl]).replace(/[\\/:*?"<>|]/g,''),c.toDataURL('image/png'))};
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}

/* 3D */
const el=$('v');let Rn,S,C,B,H,th=.6,ph=1.2,rad=26,goal=null,auto=true,drag=false,mv=0,W=0,Hh=0,ty=4;
function init(){
  Rn=new THREE.WebGLRenderer({antialias:true,alpha:true});Rn.setPixelRatio(Math.min(devicePixelRatio,2));el.prepend(Rn.domElement);
  S=new THREE.Scene();C=new THREE.PerspectiveCamera(35,1,.1,300);
  S.add(new THREE.HemisphereLight(0xffffff,0x8a9a92,1.15));
  const d=new THREE.DirectionalLight(0xffffff,.95);d.position.set(12,22,14);S.add(d);
  const g=new THREE.Mesh(new THREE.CircleGeometry(30,64),new THREE.MeshBasicMaterial({color:0x2f9e73,transparent:true,opacity:.14}));g.rotation.x=-Math.PI/2;S.add(g);
  $('ctl').innerHTML=['Fram','Höger','Bak','Vänster'].map((n,i)=>`<button class="btn" data-a="${i}">${n}</button>`).join('')+'<button class="btn on" id="au">Rotera</button>';
  $('ctl').onclick=e=>{const a=e.target.dataset.a;if(a!=null){goal=a*Math.PI/2;auto=false;$('au').classList.remove('on')}else if(e.target.id=='au'){auto=!auto;e.target.classList.toggle('on',auto)}};
  el.onpointerdown=e=>{if(e.target.closest('.ctl'))return;drag=true;mv=0;el.setPointerCapture(e.pointerId)};
  el.onpointermove=e=>{if(!drag)return;mv+=Math.abs(e.movementX)+Math.abs(e.movementY);th-=e.movementX*.01;ph=Math.min(1.45,Math.max(.4,ph-e.movementY*.01));goal=null};
  el.onpointerup=e=>{drag=false;if(mv<5&&e.target.tagName=='CANVAS')hit(e)};
  el.addEventListener('wheel',e=>{e.preventDefault();rad=Math.min(200,Math.max(8,rad+e.deltaY*.03))},{passive:false});
  build();loop();
}
function build(){
  const p=P[cur];if(B)S.remove(B);B=new THREE.Group();H=null;S.add(B);
  if(p.glb&&THREE.GLTFLoader){const b=B;fk.read(p.glb).then(gb=>new THREE.GLTFLoader().parse(gb,'',g=>{const o=g.scene;let x=new THREE.Box3().setFromObject(o),z=x.getSize(new THREE.Vector3());o.scale.setScalar(14/Math.max(z.x,z.z,1e-3));x=new THREE.Box3().setFromObject(o);const c=x.getCenter(new THREE.Vector3());o.position.set(-c.x,-x.min.y,-c.z);b.add(o);ty=(x.max.y-x.min.y)/2;rad=Math.max(24,(x.max.x-x.min.x)*2)},()=>{}));return}
  const n=Math.max(1,p.fl.filter(x=>x!='Källare').length),fh=3.1,T=p.typ||'lagenhet',w=Math.max(6,+p.w||12),d=Math.max(5,+p.d||8);
  const MT=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:.02},o||{}));
  const wl=MT(0xeceeec),wl2=MT(0xcfd4d1),wd=MT(0xb98a5a),dk=MT(0x394147),gl=MT(0x2a4a5a,{roughness:.15,metalness:.5}),sl=MT(0xc4c9c6),pv=MT(0x14324d,{roughness:.3,metalness:.6}),gn=MT(0x3fa66f),tr=MT(0x6b5037),rl=MT(0xaed4c4,{transparent:true,opacity:.55,roughness:.1});
  const bx=(W,Hh,D,x,y,z,m,g)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(W,Hh,D),m);q.position.set(x,y,z);(g||B).add(q);return q};
  const solar=(cx,cz,W,D,y)=>{const c=Math.max(1,Math.floor((W-1.5)/2.4)),r=Math.max(1,Math.min(4,Math.floor((D-1.5)/2)));for(let i=0;i<c;i++)for(let j=0;j<r;j++){const q=bx(2.1,.07,1.3,cx+(i-(c-1)/2)*2.4,y+.4,cz+(j-(r-1)/2)*2,pv);q.rotation.x=-.3}};
  const fac=(len,nf,cx,cz,ry,o)=>{const g=new THREE.Group();g.position.set(cx,0,cz);g.rotation.y=ry;B.add(g);const c=Math.max(1,Math.floor(len/(o.gap||3.3)));for(let i=(o.from||0);i<nf;i++)for(let k=0;k<c;k++){const x=(k-(c-1)/2)*len/c;bx(o.ww||1.6,o.wh||1.7,.1,x,i*fh+1.9,.03,gl,g);if(o.bal&&i>0){bx((o.ww||1.6)+.9,.14,1.3,x,i*fh+.07,.65,sl,g);bx((o.ww||1.6)+.9,.9,.05,x,i*fh+.62,1.28,rl,g)}}};
  const tree=(x,z,k)=>{bx(.25*k,1.6*k,.25*k,x,.8*k,z,tr);const a=new THREE.Mesh(new THREE.SphereGeometry(1.2*k,14,12),gn);a.position.set(x,2.5*k,z);B.add(a);const b=new THREE.Mesh(new THREE.SphereGeometry(.85*k,14,12),gn);b.position.set(x+.5*k,3.2*k,z);B.add(b)};
  if(T=='lagenhet'){
    bx(w,n*fh,d,0,n*fh/2,0,wl);bx(w+.4,.3,d+.4,0,n*fh+.15,0,sl);bx(3.2,n*fh+1.6,3,-w/4,(n*fh+1.6)/2,-d/2+1.5,wl2);bx(w*.25,.25,2.2,w/4,2.9,d/2+1.1,dk);
    fac(w,n,0,d/2,0,{bal:true});fac(w,n,0,-d/2,Math.PI,{});fac(d,n,w/2,0,Math.PI/2,{});fac(d,n,-w/2,0,-Math.PI/2,{});
    bx(1.4,2.3,.14,w/4,1.15,d/2+.06,dk);solar(0,d*.12,w,d*.5,n*fh+.3);
  }else if(T=='hoghus'){
    const hw=Math.min(w,16),hd=Math.min(d,12);
    bx(hw+3,fh*1.2,hd+3,0,fh*.6,0,wl2);bx(hw,n*fh,hd,0,n*fh/2,0,wl);bx(hw+.5,.35,hd+.5,0,n*fh+.17,0,dk);bx(hw*.4,2.4,hd*.4,0,n*fh+1.5,-hd*.2,wl2);
    fac(hw,n,0,hd/2,0,{gap:2.4,ww:1.9,wh:1.6,from:1});fac(hw,n,0,-hd/2,Math.PI,{gap:2.4,ww:1.9,wh:1.6,from:1});fac(hd,n,hw/2,0,Math.PI/2,{gap:2.4,ww:1.9,wh:1.6,from:1});fac(hd,n,-hw/2,0,-Math.PI/2,{gap:2.4,ww:1.9,wh:1.6,from:1});
    bx(hw*.6,2.4,.1,0,1.3,(hd+3)/2+.03,gl);solar(0,hd*.3,hw*.9,hd*.4,n*fh+.4);
  }else if(T=='villa'){
    const w1=w*.62,w2=w-w1,x1=-w/2+w1/2,x2=w/2-w2/2;
    bx(w1,n*fh,d,x1,n*fh/2,0,wl);bx(w2,fh*.92,d*.78,x2,fh*.46,-d*.11,wd);bx(w1+1,.28,d+1,x1,n*fh+.14,0,dk);bx(w2+.8,.22,d*.78+.8,x2,fh*.92+.11,-d*.11,dk);
    bx(w1*.7,fh*.72,.1,x1,fh*.52,d/2+.03,gl);for(let i=1;i<n;i++)bx(w1*.52,fh*.55,.1,x1,i*fh+fh*.55,d/2+.03,gl);
    bx(1.2,2.3,.14,x1+w1/2-1.2,1.15,d/2+.06,dk);bx(w2*.7,fh*.62,.1,x2,fh*.46,d*.28+.03,gl);solar(x1,0,w1,d,n*fh+.28);
  }else{
    const u=Math.max(3,Math.round(w/4.2)),uw=w/u,mats=[wl,wd,wl2,wl];
    for(let k=0;k<u;k++){const x=-w/2+uw*(k+.5),hh=n*fh+(k%2?0:.5);
      bx(uw-.06,hh,d,x,hh/2,0,mats[k%4]);bx(uw+.1,.22,d+.5,x,hh+.11,.1,dk);
      for(let i=0;i<n;i++){bx(uw*.5,1.5,.1,x,i*fh+1.9,d/2+.03,gl);bx(uw*.5,1.5,.1,x,i*fh+1.9,-d/2-.03,gl)}
      bx(1,2.2,.14,x+uw*.28,1.1,d/2+.06,dk);solar(x,0,uw,d,hh+.22)}
  }
  tree(w/2+3.2,d/2+1.5,1);tree(-w/2-3.5,d/2+2,1.25);tree(w/2+2.5,-d/2-2.5,.9);
  const bs=new THREE.Mesh(new THREE.SphereGeometry(.7,12,10),gn);bs.position.set(-w/4,.5,d/2+.9);B.add(bs);
  H=new THREE.Mesh(new THREE.SphereGeometry(.4,24,24),new THREE.MeshBasicMaterial({color:0x3fd49a}));H.position.set(w/2-1.4,.9,d/2+.9);B.add(H);
  ty=n*fh/2+1;rad=Math.max(w,d,n*fh*.9)*1.9;
}
function hit(e){
  if(!H)return;const b=Rn.domElement.getBoundingClientRect(),v=new THREE.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);
  const rc=new THREE.Raycaster();rc.setFromCamera(v,C);
  if(rc.intersectObject(H).length){tab='Värme';render()}
}
function loop(){
  requestAnimationFrame(loop);
  const w=el.clientWidth,h=el.clientHeight;if(!w)return;
  if(w!=W||h!=Hh){W=w;Hh=h;Rn.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix()}
  if(goal!=null){const d=((goal-th+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;th+=d*.08;if(Math.abs(d)<.002)goal=null}
  else if(auto&&!drag)th+=.003;
  C.position.set(rad*Math.sin(ph)*Math.sin(th),ty+rad*Math.cos(ph),rad*Math.sin(ph)*Math.cos(th));C.lookAt(0,ty,0);
  Rn.render(S,C);
}
/* ===== v1.4 ===== */
if(RO)document.body.classList.add('ro');
const iso=n=>new Date(Date.now()+n*864e5).toISOString().slice(0,10);
