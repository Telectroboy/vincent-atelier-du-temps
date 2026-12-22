"use strict";
const $=id=>document.getElementById(id);
const clone=o=>JSON.parse(JSON.stringify(o));
const originals=clone(window.INITIAL_SCENES);
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
const defaults={scenes:originals,intensity:75,duration:25};
let config=clone(defaults);
const storageKey="vincent-scenes-v1";
function validate(data){
  if(!data||!Array.isArray(data.scenes)||data.scenes.length<1||data.scenes.length>12)throw new Error("Il faut entre 1 et 12 scènes.");
  if(!Number.isFinite(data.intensity)||data.intensity<0||data.intensity>100||!Number.isFinite(data.duration)||data.duration<8||data.duration>90)throw new Error("Intensité ou durée incorrecte.");
  const ids=new Set();
  for(const s of data.scenes){
    if(["id","place","period","date","title","context","image","museum","source","rights","effect"].some(k=>typeof s[k]!=="string"||!s[k].trim()))throw new Error("Chaque scène doit conserver ses champs texte.");
    if(ids.has(s.id))throw new Error("Les identifiants doivent être uniques.");
    ids.add(s.id);
    if(!/^art\/[a-zA-Z0-9._-]+$/.test(s.image)&&!/^https:\/\//.test(s.image))throw new Error("Utilisez un chemin art/… ou une URL HTTPS pour l'image.");
    if(!/^https:\/\//.test(s.source))throw new Error("Utilisez une URL HTTPS pour la source.");
    if(s.layers!==undefined&&(!s.layers||typeof s.layers!=="object"||Array.isArray(s.layers)||Object.values(s.layers).some(v=>typeof v!=="boolean"&&(typeof v!=="number"||!Number.isFinite(v)||v<0||v>2))))throw new Error("Les intensités des couches doivent être comprises entre 0 et 2, ou true/false.");
    if(!["water","lamplight","brush","garden","wind","none"].includes(s.effect))throw new Error("Effet inconnu : water, lamplight, brush, garden, wind ou none sont acceptés.");
    if(![s.position,s.map].every(a=>Array.isArray(a)&&a.length===2&&a.every(n=>Number.isFinite(n)&&n>=0&&n<=1)))throw new Error("Les coordonnées doivent être entre 0 et 1.");
    if(!Array.isArray(s.hotspots)||s.hotspots.length>10||s.hotspots.some(p=>!p||![p.x,p.y].every(n=>Number.isFinite(n)&&n>=0&&n<=1)||typeof p.title!=="string"||typeof p.text!=="string"))throw new Error("Points d'intérêt invalides.");
  }
  return data;
}
try{const saved=localStorage.getItem(storageKey);if(saved)config=validate(JSON.parse(saved))}catch(e){console.warn("Configuration ignorée",e)}
let index=Math.max(0,config.scenes.findIndex(s=>s.id==="arles")), scene=config.scenes[index];
let contemplation=false,motion=!reduceMotion, original=false, playing=false, autoStart=0, hovering=false;
let pointer=[-3,-3],smoothed=[-3,-3],markers=false,touchStart=null;
let image=null,oldImage=null,oldScene=null,transitionStarted=0,requestId=0,view={w:1,h:1,x:0,y:0};
let images=new Map(), requestSequence=0;
const canvas=$("canvas"),ctx=canvas.getContext("2d",{alpha:false});
const stage=$("stage");
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function loadImage(url){
  if(images.has(url))return images.get(url);
  const p=new Promise((res,rej)=>{const a=new Image();a.onload=()=>res(a);a.onerror=()=>rej(new Error("Illustration inaccessible : "+url));a.src=url;});
  images.set(url,p);p.catch(()=>images.delete(url));return p;
}
function makeButton(text, cls, handler){const b=document.createElement("button");b.type="button";b.className=cls;b.textContent=text;b.addEventListener("click",handler);return b}
function renderTimeline(){
  const list=$("timeline");list.replaceChildren();$("journey-title").textContent=config.scenes.length===5?"Un voyage en cinq étapes":"Un voyage en "+config.scenes.length+" étapes";list.style.setProperty("--count",config.scenes.length);if(config.scenes.length!==5&&innerWidth>850)list.style.gridTemplateColumns="repeat("+config.scenes.length+",minmax(0,1fr))";else list.style.gridTemplateColumns="";
  config.scenes.forEach((s,i)=>{
    const b=makeButton("","tile"+(i===index?" active":""),()=>{select(i);window.scrollTo({top:0,behavior:reduceMotion?"instant":"smooth"})});
    const im=document.createElement("img");im.src=s.image;im.alt="";im.loading="lazy";
    const content=document.createElement("span");content.className="tile-text";
    const name=document.createElement("strong");name.textContent=s.place;const date=document.createElement("small");date.textContent=s.period;content.append(name,date);b.append(im,content);b.setAttribute("aria-label",s.place+", "+s.period+", "+s.title);b.setAttribute("aria-current",i===index?"step":"false");list.append(b)
  });
}
function refreshTimeline(){
  [...$("timeline").children].forEach((b,i)=>{b.classList.toggle("active",i===index);b.setAttribute("aria-current",i===index?"step":"false");});
  $("counter").textContent=(index+1)+" / "+config.scenes.length; $("viewer-count").textContent=(index+1)+" / "+config.scenes.length;
  const active=$("timeline").children[index];if(active&&$("timeline").scrollWidth>$("timeline").clientWidth)listScroll(active);
}
function listScroll(active){const list=$("timeline");list.scrollTo({left:active.offsetLeft-list.offsetLeft-(list.clientWidth-active.offsetWidth)/2,behavior:reduceMotion?"instant":"smooth"})}
function showHotspot(p){
  if(!$("info").open)$("info").showModal();
  $("hotspot-title").textContent=p.title;$("hotspot-copy").textContent=p.text;$("hotspot-detail").hidden=false;
}
function closeHotspot(){$("hotspot-detail").hidden=true;}
function setContemplation(open){contemplation=open;document.body.classList.toggle("contemplation",open);$("contemplation").setAttribute("aria-pressed",String(open));$("exit-immersion").hidden=!open;
  if(open){closeHotspot();mapToggle(false);window.scrollTo(0,0)}
  queueMicrotask(updateOrientation);
}
$("contemplation").onclick=async()=>{if(contemplation)return;setContemplation(true);
  try{if(document.fullscreenEnabled&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()}catch(e){}
};
$("exit-immersion").onclick=async()=>{setContemplation(false);try{if(document.fullscreenElement)await document.exitFullscreen()}catch(e){}};
document.addEventListener("fullscreenchange",()=>{if(!document.fullscreenElement&&contemplation)setContemplation(false)});
$("info-toggle").onclick=()=>{$("info").showModal()};
$("markers-toggle").onclick=()=>{markers=!markers;$("markers-toggle").setAttribute("aria-pressed",String(markers));$("hotspots").hidden=!markers||original;};
function updateOrientation(){
  const hint=$("orientation-hint"),im=image;
  if(!im){hint.hidden=true;return}
  const touch=matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints>0||Math.min(innerWidth,innerHeight)<=550;
  const preferred=im.naturalWidth>=im.naturalHeight?"landscape":"portrait";
  const actual=innerWidth>=innerHeight?"landscape":"portrait";
  hint.hidden=!touch||preferred===actual;
  hint.dataset.orientation=preferred;
  $("orientation-copy").textContent=preferred==="landscape"?"Tournez votre téléphone en paysage pour voir l’œuvre en grand.":"Tournez votre téléphone en portrait pour voir l’œuvre en grand.";
}
window.addEventListener("resize",updateOrientation);
function renderScene(){
  $("place").textContent=scene.place+" · "+scene.period;$("title").textContent=scene.title;$("date").textContent=scene.date;
  $("info-title").textContent=scene.title; $("info-place").textContent=scene.place+" · "+scene.date; $("context").textContent=scene.context;$("source").href=scene.source;$("source").textContent=scene.museum+" · source";
  canvas.setAttribute("aria-label","Reproduction"+(motion&&!original?" animée":"")+" de "+scene.title);
  $("hotspots").replaceChildren();$("detail-list").replaceChildren();
  scene.hotspots.forEach(p=>{
    const b=makeButton("","hotspot",()=>showHotspot(p));b.setAttribute("aria-label",p.title);b.title=p.title;b.dataset.x=p.x;b.dataset.y=p.y;$("hotspots").append(b);
    const list=makeButton(p.title,"",()=>showHotspot(p));$("detail-list").append(list);
  });
  $("detail-list").hidden=true;$("details").setAttribute("aria-expanded","false");$("details").lastElementChild.textContent="+";
  closeHotspot();refreshTimeline();renderMap();
}
async function select(i,first=false){
  const next=(i+config.scenes.length)%config.scenes.length;
  if(next===index&&!first){autoStart=performance.now();return;}
  if(image){oldImage=image;oldScene=scene;image=null}
  index=next;scene=config.scenes[index];autoStart=performance.now();pointer=smoothed=[-3,-3];
  $("loading").hidden=false;renderScene(); updateOrientation();$("stage").querySelector(".error-notice")?.remove();
  const seq=++requestSequence;transitionStarted=performance.now();
  try{
    const im=await loadImage(scene.image);if(seq!==requestSequence)return;
    image=im;oldImage=null;transitionStarted=performance.now();$("loading").hidden=true; updateOrientation();
  }catch(e){
    if(seq!==requestSequence)return;image=null;oldImage=null;$("loading").hidden=true;
    const err=document.createElement("div");err.className="error-notice";err.textContent=e.message;stage.append(err)
  }
  const neighbor=config.scenes[(index+1)%config.scenes.length],previous=config.scenes[(index-1+config.scenes.length)%config.scenes.length];loadImage(neighbor.image).catch(()=>{});
  const keep=new Set([scene.image,neighbor.image,previous.image]);for(const [url,p] of images){if(!keep.has(url)){images.delete(url);p.then(im=>window.PaintEffects.release(im)).catch(()=>{})}}
}
function resize(){
  const r=stage.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(2500000/Math.max(1,r.width*r.height)));
  const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  return {dpr,w,h}
}
function placement(im,cw,ch){
  // Contain the complete original, irrespective of the aspect ratio or orientation.
  const ratio=Math.min(cw/im.naturalWidth,ch/im.naturalHeight);
  const w=im.naturalWidth*ratio,h=im.naturalHeight*ratio;
  return {w,h,x:(cw-w)/2,y:(ch-h)/2}
}
function drawPainting(im,sc,t,opacity,animate,cw,ch){
  if(!im)return;
  ctx.save();ctx.globalAlpha=opacity;
  const p=placement(im,cw,ch);if(im===image)view=p;
  const {w,h,x,y}=p;
  const strength=animate?config.intensity/100:0;
  const at=[((smoothed[0]+1)*cw/2-x)/w,((smoothed[1]+1)*ch/2-y)/h];
  window.PaintEffects.render(ctx,im,sc,t,p,strength,at);
  ctx.restore();
}
function updateMarkers(dpr){
  for(const b of $("hotspots").children){
    const x=(view.x+view.w*Number(b.dataset.x))/dpr,y=(view.y+view.h*Number(b.dataset.y))/dpr;
    b.style.left=x+"px";b.style.top=y+"px";
    b.style.visibility=x<15||x>stage.clientWidth-15||y<15||y>stage.clientHeight-15?"hidden":"visible";
  }
}
let lastFrame=0;
function tick(now){
  if(now-lastFrame<31){requestId=requestAnimationFrame(tick);return}lastFrame=now;
  const {w,h,dpr}=resize();
  smoothed=smoothed.map((a,i)=>a+(pointer[i]-a)*.055);
  const animated=motion&&!original;
  const t=now/1000;
  ctx.fillStyle="#090b0a";ctx.fillRect(0,0,w,h);
  if(!image&&oldImage)drawPainting(oldImage,oldScene,t,1,false,w,h);
  if(image)drawPainting(image,scene,t,1,animated,w,h);
  if(markers&&!original)updateMarkers(dpr);
  if(playing){
    const elapsed=now-autoStart;
    $("progress").style.width=Math.min(100,elapsed/(config.duration*10))+"%";
    if(elapsed>=config.duration*1000){select(index+1)}
  }else $("progress").style.width="0";
  requestId=requestAnimationFrame(tick);
}
function point(e){if(original||!motion)return;const rect=canvas.getBoundingClientRect();pointer=[(e.clientX-rect.left)/rect.width*2-1,(e.clientY-rect.top)/rect.height*2-1]}
canvas.addEventListener("pointermove",point);
canvas.addEventListener("pointerleave",()=>pointer=[-3,-3]);
canvas.addEventListener("pointerdown",e=>{point(e);if(e.pointerType==="touch")touchStart={x:e.clientX,y:e.clientY,t:performance.now()}});
canvas.addEventListener("pointerup",e=>{if(!touchStart)return;const dx=e.clientX-touchStart.x,dy=e.clientY-touchStart.y;
  if(Math.abs(dx)>55&&Math.abs(dx)>1.4*Math.abs(dy)&&performance.now()-touchStart.t<900)select(index+(dx<0?1:-1));
  touchStart=null;setTimeout(()=>{pointer=[-3,-3]},1400)
});
canvas.addEventListener("pointercancel",()=>{touchStart=null;pointer=[-3,-3]});
$("details").addEventListener("click",()=>{const show=$("detail-list").hidden;$("detail-list").hidden=!show;$("details").setAttribute("aria-expanded",String(show));$("details").lastElementChild.textContent=show?"−":"+"});
$("close-hotspot").addEventListener("click",closeHotspot);
$("original").addEventListener("click",()=>{
  original=!original;stage.classList.toggle("original",original);$("original").setAttribute("aria-pressed",String(original));$("original").textContent=original?"Animé":"Original";$("motion").disabled=original;$("hotspots").hidden=original||!markers;closeHotspot();pointer=[-3,-3];
});
$("motion").addEventListener("click",()=>{motion=!motion;$("motion").setAttribute("aria-pressed",String(motion));$("motion").textContent=motion?"Animation active":"Animation arrêtée";if(!motion)pointer=[-3,-3];canvas.setAttribute("aria-label","Reproduction"+(motion&&!original?" animée":"")+" de "+scene.title)});
$("motion").setAttribute("aria-pressed",String(motion));$("motion").textContent=motion?"Animation active":"Animation arrêtée";
$("viewer-prev").onclick=()=>select(index-1);$("viewer-next").onclick=()=>select(index+1);
$("prev").onclick=()=>{select(index-1);window.scrollTo({top:0,behavior:"smooth"})};$("next").onclick=()=>{select(index+1);window.scrollTo({top:0,behavior:"smooth"})};
$("autoplay").onclick=()=>{playing=!playing;autoStart=performance.now();$("autoplay").setAttribute("aria-pressed",String(playing));$("autoplay").textContent=playing?"Mettre en pause":"Lecture du parcours";if(playing)window.scrollTo({top:0,behavior:"smooth"})};
function mapToggle(open){$("map-panel").hidden=!open;$("toggle-map").setAttribute("aria-expanded",String(open));if(open)renderMap()}
$("toggle-map").onclick=()=>mapToggle($("map-panel").hidden);$("close-map").onclick=()=>mapToggle(false);
function renderMap(){
  if($("map-panel").hidden)return;
  const map=$("map");map.querySelectorAll("button").forEach(b=>b.remove());
  const c=$("map-canvas"),dpr=Math.min(devicePixelRatio||1,2),w=c.width=map.clientWidth*dpr,h=c.height=map.clientHeight*dpr,mc=c.getContext("2d");
  mc.strokeStyle="#728a744b";mc.lineWidth=1*dpr;
  for(let i=1;i<5;i++){mc.beginPath();mc.moveTo(w*i/5,0);mc.lineTo(w*i/5,h);mc.stroke();mc.beginPath();mc.moveTo(0,h*i/5);mc.lineTo(w,h*i/5);mc.stroke()}
  // Schematic route; the coordinates are deliberately simplified to keep nearby towns legible.
  mc.strokeStyle="#d6b46d9c";mc.setLineDash([6*dpr,6*dpr]);mc.lineWidth=2*dpr;mc.beginPath();
  config.scenes.forEach((s,i)=>{const [x,y]=s.map;i?mc.lineTo(w*x,h*y):mc.moveTo(w*x,h*y)});mc.stroke();
  config.scenes.forEach((s,i)=>{const b=makeButton(s.place,"map-point"+(i===index?" active":""),()=>{mapToggle(false);select(i)});b.style.left=s.map[0]*100+"%";b.style.top=s.map[1]*100+"%";b.title=s.period;map.append(b)});
}
window.addEventListener("resize",renderMap);
document.addEventListener("keydown",e=>{
  if($("editor").open||$("about").open||$("info").open||/INPUT|TEXTAREA/.test(e.target.tagName))return;
  if(e.key==="ArrowLeft")select(index-1);if(e.key==="ArrowRight")select(index+1);if(e.key==="Escape"){closeHotspot();mapToggle(false);if(contemplation)$("exit-immersion").click()}
});
document.querySelector(".brand").addEventListener("click",e=>{e.preventDefault();select(0)});
function openEditor(){
  let d=$("editor");$("intensity").value=config.intensity;$("duration").value=config.duration;$("scene-json").value=JSON.stringify(config.scenes,null,2);updateLabels();renderLayerControls();$("editor-feedback").textContent="";d.showModal()
}
const layerLabels={ripples:"Ondulations et reflets",stars:"Étoiles",lights:"Lumières de la ville",wheat:"Vent dans le blé",clouds:"Nuages",birds:"Corbeaux",flame:"Flamme",lighting:"Lumière sur les visages",blink:"Paupières",flowers:"Fleurs",leaves:"Feuilles"};
function renderLayerControls(){
  const list=$("layer-controls");list.replaceChildren();let parsed;
  try{parsed=JSON.parse($("scene-json").value);if(!Array.isArray(parsed))parsed=parsed.scenes}catch(e){return}
  const sc=parsed.find(s=>s.id===scene.id);if(!sc)return;
  $("layers-title").textContent="Effets · "+sc.title;
  const defaultLayers=originals.find(s=>s.id===sc.id)?.layers||{};
  for(const [key,val] of Object.entries({...defaultLayers,...sc.layers})){
    const label=document.createElement("label"),out=document.createElement("output"),input=document.createElement("input");
    const number=val===true?1:val===false?0:Number(val);input.type="range";input.min=0;input.max=2;input.step=.05;input.value=number;
    label.append(document.createTextNode(layerLabels[key]||key),out,input);out.textContent=Math.round(number*100)+" %";
    input.oninput=()=>{const v=Number(input.value);out.textContent=Math.round(v*100)+" %";sc.layers={...sc.layers,[key]:v};$("scene-json").value=JSON.stringify(parsed,null,2);};
    list.append(label);
  }
}
$("scene-json").addEventListener("change",renderLayerControls);
function updateLabels(){$("intensity-label").textContent=$("intensity").value+" %";$("duration-label").textContent=$("duration").value+" s"}
$("intensity").oninput=updateLabels;$("duration").oninput=updateLabels;$("editor-button").onclick=openEditor;
function editorData(){const parsed=JSON.parse($("scene-json").value);return validate({scenes:Array.isArray(parsed)?parsed:parsed.scenes,intensity:Number($("intensity").value),duration:Number($("duration").value)})}
$("import-json").onclick=()=>$("import-file").click();
$("import-file").onchange=async e=>{try{const file=e.target.files[0];if(!file)return;const parsed=JSON.parse(await file.text());const data=validate(Array.isArray(parsed)?{...config,scenes:parsed}:parsed);$("scene-json").value=JSON.stringify(data.scenes,null,2);$("intensity").value=data.intensity;$("duration").value=data.duration;updateLabels();renderLayerControls();$("editor-feedback").textContent="Configuration importée. Appliquez pour l’enregistrer."}catch(err){$("editor-feedback").textContent=err.message}finally{e.target.value=""}};
$("save").onclick=()=>{try{
  const data=editorData();const keep=scene.id;config=data;localStorage.setItem(storageKey,JSON.stringify(config));index=Math.max(0,config.scenes.findIndex(s=>s.id===keep));renderTimeline();select(index,true);renderSources();$("editor").close();
}catch(e){$("editor-feedback").textContent=e.message}};
$("restore").onclick=()=>{$("scene-json").value=JSON.stringify(originals,null,2);$("intensity").value=defaults.intensity;$("duration").value=defaults.duration;updateLabels();renderLayerControls();$("editor-feedback").textContent="Valeurs initiales chargées. Appliquez pour les enregistrer."};
$("download").onclick=()=>{try{
  const a=document.createElement("a");const blob=new Blob([JSON.stringify(editorData(),null,2)],{type:"application/json"});a.href=URL.createObjectURL(blob);a.download="vincent-scenes.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);$("editor-feedback").textContent="Configuration prête à partager.";
}catch(e){$("editor-feedback").textContent=e.message}};
function renderSources(){
  $("all-sources").replaceChildren();for(const s of config.scenes){const a=document.createElement("a");a.href=s.source;a.target="_blank";a.rel="noopener";a.textContent=s.title+" — "+s.museum+" · "+s.rights;$("all-sources").append(a)}
}
$("about-button").onclick=()=>{$("about").showModal()};
renderTimeline();renderSources();select(index,true);requestId=requestAnimationFrame(tick);
