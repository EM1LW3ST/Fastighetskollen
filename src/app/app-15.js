/* ===== v1.13: zoom och panorering på importerade planritningsbilder ===== */
const ZI={s:1,x:0,y:0,fit:1,nw:0,nh:0};
function zImgHtml(img){return `<div class="zvw"><div class="zbar"><button class="btn" title="Zooma in" onclick="zImgBy(1.4)">+</button><button class="btn" title="Zooma ut" onclick="zImgBy(1/1.4)">−</button><button class="btn" title="Anpassa till rutan" onclick="zImgFit()">Anpassa</button><span class="hint" id="zip">Rulla eller nyp för att zooma · dra för att flytta</span></div><div class="zvp" id="zvp"><img id="zvi" src="${U_(img)}" alt="Planritning" draggable="false"></div></div>`}
function zImgApply(){const i=$('zvi');if(!i)return;i.style.transform=`translate(${ZI.x}px,${ZI.y}px) scale(${ZI.s})`;const z=$('zip');if(z)z.textContent=Math.round(ZI.s/ZI.fit*100)+' % · rulla eller nyp för att zooma, dra för att flytta'}
function zImgClamp(){const v=$('zvp');if(!v)return;const w=ZI.nw*ZI.s,h=ZI.nh*ZI.s,vw=v.clientWidth,vh=v.clientHeight;
  ZI.x=w<=vw?(vw-w)/2:Math.min(0,Math.max(vw-w,ZI.x));ZI.y=h<=vh?(vh-h)/2:Math.min(0,Math.max(vh-h,ZI.y))}
function zImgFit(){const v=$('zvp'),i=$('zvi');if(!v||!i||!i.naturalWidth)return;ZI.nw=i.naturalWidth;ZI.nh=i.naturalHeight;ZI.fit=Math.min(v.clientWidth/ZI.nw,v.clientHeight/ZI.nh);ZI.s=ZI.fit;ZI.x=ZI.y=0;zImgClamp();zImgApply()}
function zImgZoom(f,cx,cy){const v=$('zvp');if(!v)return;const ns=Math.min(ZI.fit*30,Math.max(ZI.fit*.8,ZI.s*f)),k=ns/ZI.s;
  ZI.x=cx-(cx-ZI.x)*k;ZI.y=cy-(cy-ZI.y)*k;ZI.s=ns;zImgClamp();zImgApply()}
function zImgBy(f){const v=$('zvp');if(v)zImgZoom(f,v.clientWidth/2,v.clientHeight/2)}
function zImgInit(){const v=$('zvp'),i=$('zvi');if(!v||!i)return;
  const go=()=>zImgFit();if(i.complete&&i.naturalWidth)go();else i.onload=go;
  i.onerror=async()=>{const m=i.getAttribute('src')||'';if(!/^file:/.test(m))return;try{const b=await fk.read(decodeURIComponent(m.slice(8)));if(b){i.onerror=null;i.src=URL.createObjectURL(new Blob([b]))}}catch(e){}};
  const pts=new Map();let d0=0,drag=null;const rc=e=>{const r=v.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  v.addEventListener('wheel',e=>{e.preventDefault();const[x,y]=rc(e);zImgZoom(e.deltaY<0?1.2:1/1.2,x,y)},{passive:false});
  v.addEventListener('pointerdown',e=>{v.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size==1){drag={x:e.clientX,y:e.clientY,ox:ZI.x,oy:ZI.y};v.style.cursor='grabbing'}else{drag=null;const a=[...pts.values()];d0=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])}});
  v.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size==2){const a=[...pts.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(d0&&d){const r=v.getBoundingClientRect();zImgZoom(d/d0,(a[0][0]+a[1][0])/2-r.left,(a[0][1]+a[1][1])/2-r.top);d0=d}return}
    if(drag){ZI.x=drag.ox+e.clientX-drag.x;ZI.y=drag.oy+e.clientY-drag.y;zImgClamp();zImgApply()}});
  const up=e=>{pts.delete(e.pointerId);d0=0;drag=null;v.style.cursor='';if(pts.size==1){const a=[...pts.entries()][0][1];drag={x:a[0],y:a[1],ox:ZI.x,oy:ZI.y}}};
  v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);
  v.addEventListener('dblclick',e=>{const[x,y]=rc(e);zImgZoom(ZI.s/ZI.fit<1.5?3:1/9,x,y)});
  addEventListener('resize',()=>{if($('zvp'))zImgFit()},{once:true})}
