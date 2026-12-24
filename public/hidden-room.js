// Original illustrated hidden-object rooms; image and interactive objects share one coordinate plane.
import {rng,shuffle} from './rules.js?v=3';
export const ROOM_NAMES=['Mehmonxona','Chordoq','Oshxona','O‘yinchoq ustaxonasi','Kutubxona'];
export const ROOM_FILES=['room-0.webp','room-1.webp','room-2.webp','room-3.webp','room-4.webp'];
// Coordinates (% x, % y, width % of artwork, angle). Last four are rare bonus stars.
const ANCHOR_PIXELS=[[[222,113],[276,89],[319,112],[247,159],[207,192],[259,226],[320,198],[352,215],[387,223],[460,210],[127,260],[30,269],[171,264],[229,301],[322,291],[88,337],[188,365],[245,370],[303,383],[425,381],[455,430],[138,451],[211,468],[283,458],[319,525],[210,539],[72,601],[338,584],[471,650],[124,692],[35,166],[337,334],[255,659],[475,710]],[[89,105],[200,49],[336,75],[460,48],[36,177],[95,177],[146,184],[68,248],[119,262],[169,219],[228,281],[300,265],[372,275],[454,249],[461,316],[432,373],[326,351],[355,418],[209,325],[242,388],[83,351],[125,414],[73,488],[173,521],[237,477],[405,510],[464,572],[320,624],[164,647],[427,689],[25,119],[254,163],[214,575],[90,725]],[[59,49],[171,67],[322,89],[389,128],[472,120],[193,150],[238,143],[302,143],[204,198],[275,201],[470,195],[45,253],[83,281],[146,276],[197,286],[248,301],[291,294],[374,309],[444,308],[61,386],[108,454],[167,419],[207,463],[269,467],[302,426],[57,519],[112,570],[192,537],[301,612],[169,700],[118,124],[328,200],[454,430],[397,652]],[[23,115],[202,83],[280,91],[372,62],[473,87],[215,152],[284,155],[351,152],[428,145],[185,216],[255,209],[329,218],[420,219],[429,284],[47,269],[122,280],[176,303],[260,310],[65,341],[147,382],[239,368],[370,368],[448,379],[34,475],[137,494],[294,507],[452,540],[105,577],[314,614],[414,676],[69,189],[340,282],[466,471],[231,721]],[[74,53],[126,114],[168,91],[329,118],[394,76],[465,81],[50,176],[124,184],[180,221],[338,214],[394,220],[463,224],[61,250],[100,313],[170,296],[249,289],[292,318],[353,300],[443,300],[181,367],[88,379],[52,437],[115,477],[287,393],[395,401],[467,446],[264,479],[361,520],[409,641],[107,694],[28,112],[300,239],[151,527],[478,728]]];
export const ROOM_ANCHORS=ANCHOR_PIXELS.map(room=>room.map(([x,y])=>[x/512*100,y/768*100]));
const family=['Shar','Yulduz','Gulchambar','Sovg‘a','Qo‘ng‘iroq','Qor parchasi'];
const palettes=[['#6f101b','#e79a76','#b83835','Qizil'],['#19574c','#9ad9b0','#3d9d80','Yashil'],['#173e70','#c5dcf4','#5894bd','Ko‘k'],['#875116','#f9e3a9','#d3ac51','Oltin'],['#592253','#e2b9db','#9e66a0','Binafsha']];
export const TARGETS=Array.from({length:30},(_,id)=>({id,kind:id%6,variation:Math.floor(id/6),name:palettes[Math.floor(id/6)][3]+' '+family[id%6].toLowerCase()}));
function starPath(){let out=[];for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2,r=i%2?11:24;out.push((32+Math.cos(a)*r).toFixed(2)+','+(32+Math.sin(a)*r).toFixed(2))}return out.join(' ')}
const points=starPath();
export function targetSVG(id,unique='t'){
 const t=TARGETS[id],p=palettes[t.variation],key='noelix-'+unique.replace(/[^a-zA-Z0-9_-]/g,'')+'-'+id,g='url(#'+key+')',gold='url(#'+key+'g)';
 let shape='';
 if(t.kind===0)shape='<path d="M27 5Q32 0 37 5L37 10H27Z" fill="'+gold+'"/><rect x="25" y="9" width="14" height="9" rx="2" fill="'+gold+'"/><circle cx="32" cy="36" r="23" fill="'+g+'" stroke="'+p[0]+'" stroke-width="1"/><ellipse cx="22" cy="25" rx="7" ry="10" transform="rotate(34 22 25)" fill="#fff" opacity=".24"/><path d="M11 45Q32 53 53 45" stroke="#fff4cc" opacity=".4" stroke-width="1.3" fill="none"/>';
 if(t.kind===1)shape='<polygon points="'+points+'" fill="'+g+'" stroke="'+p[0]+'" stroke-width="2"/><path d="M32 8L32 32L9 25L32 32L18 52L32 32L46 52L32 32L55 25Z" stroke="#fff4c4" stroke-width=".8" opacity=".66" fill="none"/>';
 if(t.kind===2){shape='<circle cx="32" cy="33" r="20" fill="none" stroke="'+p[0]+'" stroke-width="11"/>';for(let i=0;i<15;i++){let a=i*2*Math.PI/15;shape+='<ellipse cx="'+(32+Math.cos(a)*20)+'" cy="'+(33+Math.sin(a)*20)+'" rx="4" ry="8" transform="rotate('+((a*180/Math.PI)+90)+' '+(32+Math.cos(a)*20)+' '+(33+Math.sin(a)*20)+')" fill="'+g+'"/>'}shape+='<path d="M32 14Q13-3 15 13Q18 20 32 14Q46 20 49 13Q51-3 32 14" fill="'+gold+'" stroke="#8c6430" stroke-width="1"/><circle cx="32" cy="14" r="3" fill="'+gold+'"/>'}
 if(t.kind===3)shape='<rect x="9" y="21" width="46" height="35" rx="4" fill="'+g+'" stroke="'+p[0]+'"/><path d="M44 21L55 24V52L44 56Z" fill="'+p[0]+'" opacity=".35"/><rect x="5" y="16" width="54" height="11" rx="3" fill="'+g+'" stroke="'+p[0]+'"/><path d="M28 17H36V56H28Z" fill="'+gold+'"/><path d="M32 16Q12-4 12 10Q12 17 32 16Q52 17 52 10Q52-4 32 16" fill="'+gold+'" stroke="#906b38" stroke-width="1"/>';
 if(t.kind===4)shape='<path d="M29 9A4 4 0 1 1 37 9V14H29Z" fill="'+gold+'"/><path d="M32 11Q46 11 46 32Q46 45 55 48L55 51Q32 60 9 51V48Q18 45 18 32Q18 11 32 11Z" fill="'+g+'" stroke="'+p[0]+'" stroke-width="1.1"/><ellipse cx="32" cy="50" rx="23" ry="4" fill="'+gold+'"/><circle cx="32" cy="56" r="4" fill="'+gold+'"/><path d="M24 18Q20 29 22 40" stroke="#fff" stroke-width="3" opacity=".35" fill="none"/>';
 if(t.kind===5){shape='<g stroke="'+g+'" stroke-width="4" stroke-linecap="round" fill="none">';for(let i=0;i<6;i++)shape+='<g transform="rotate('+(i*60)+' 32 32)"><path d="M32 32V7M32 15L24 20M32 15L40 20M32 24L26 27M32 24L38 27"/></g>';shape+='</g><circle cx="32" cy="32" r="4" fill="'+gold+'"/>'}
 return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="'+key+'" cx="28%" cy="20%" r="83%"><stop stop-color="'+p[1]+'"/><stop offset=".37" stop-color="'+p[2]+'"/><stop offset="1" stop-color="'+p[0]+'"/></radialGradient><linearGradient id="'+key+'g" x2="1" y2="1"><stop stop-color="#fff0b0"/><stop offset=".5" stop-color="#c59c48"/><stop offset="1" stop-color="#775021"/></linearGradient></defs>'+shape+'</svg>';
}
export function roomObjects(room,seed){
 const r=rng((seed+Math.imul(room+1,17431))>>>0),ids=shuffle(TARGETS.map(t=>t.id),r);
 return ROOM_ANCHORS[room].map(([x,y,w,angle],i)=>({id:i<30?ids[i]:i,bonus:i>=30,amount:i===33?2:1,key:i<30?'orn'+ids[i]:'2-'+(i-30),x,y,w:w??(i>=30?3.2:4.7+y*.018),angle:angle??Math.round((r()-.5)*36)}));
}
const by=id=>document.getElementById(id);
export class HiddenRoom {
 constructor({onFind,onBonus,onReady=()=>{},canPlay=()=>true,onError=()=>{}}){
  this.onFind=onFind;this.onBonus=onBonus;this.onReady=onReady;this.canPlay=canPlay;this.onError=onError;
  this.root=by('hiddenRoom');this.viewport=by('roomViewport');this.plane=by('roomPlane');this.art=by('roomArt');this.targets=by('roomTargets');this.tray=by('roomList');this.pointers=new Map();this.zoom=1;this.minScale=1;this.baseW=1;this.baseH=1;this.x=0;this.y=0;this.moved=false;
  this.viewport.addEventListener('pointerdown',e=>this.down(e));
  this.viewport.addEventListener('pointermove',e=>this.move(e));
  this.viewport.addEventListener('pointerup',e=>this.up(e));
  this.viewport.addEventListener('pointercancel',e=>this.cancel(e));
  this.viewport.addEventListener('lostpointercapture',e=>this.pointers.delete(e.pointerId));
  this.viewport.addEventListener('wheel',e=>{if(this.root.hidden||!this.canPlay())return;e.preventDefault();const rect=this.viewport.getBoundingClientRect();this.zoomAt(Math.exp(-e.deltaY*.0015),e.clientX-rect.left,e.clientY-rect.top)},{passive:false});
  by('roomPlus').onclick=()=>this.zoomAt(1.35);
  by('roomMinus').onclick=()=>this.zoomAt(1/1.35);
  by('roomReset').onclick=()=>this.fit();
  by('roomEarlier').onclick=()=>this.tray.scrollBy({left:-this.tray.clientWidth*.8,behavior:'smooth'});
  by('roomLater').onclick=()=>this.tray.scrollBy({left:this.tray.clientWidth*.8,behavior:'smooth'});
  by('roomRetry').onclick=()=>this.loadArt();
  window.addEventListener('resize',()=>{if(!this.root.hidden&&this.ready)this.fit()});
 }
 show(room,seed,collected,bonuses){
  this.room=room;this.seed=seed;this.root.hidden=false;this.pointers.clear();this.ready=false;this.loadArt();
  by('roomName').textContent=ROOM_NAMES[room];this.objects=roomObjects(room,seed);this.nodes=new Map();
  this.targets.replaceChildren();this.tray.replaceChildren();
  for(const o of this.objects){const b=document.createElement('button');b.type='button';b.className='room-target'+(o.bonus?' bonus-target':'');b.dataset.key=o.key;b.style.left=o.x+'%';b.style.top=o.y+'%';b.style.setProperty('--size',o.w+'%');b.style.setProperty('--angle',o.angle+'deg');b.setAttribute('aria-label',o.bonus?'Yashirin bonus':TARGETS[o.id].name);b.innerHTML=o.bonus?'<span class="bonus-gem">✦</span>':targetSVG(o.id,'scene');b.addEventListener('click',e=>{if(e.detail===0&&this.canPlay())this.pick(o.key)});this.targets.append(b);this.nodes.set(o.key,b)}
  for(const t of TARGETS){const d=document.createElement('div');d.className='room-list-icon';d.dataset.id=t.id;d.title=t.name;d.setAttribute('aria-label',t.name);d.innerHTML=targetSVG(t.id,'list')+'<span>✓</span>';this.tray.append(d)}
  this.render(collected,bonuses);this.tray.scrollLeft=0;
 }
 loadArt(){this.ready=false;by('roomLoading').hidden=false;by('roomLoadingText').textContent='Xona yuklanmoqda…';by('roomRetry').hidden=true;this.targets.style.visibility='hidden';const src=ROOM_FILES[this.room];
  this.art.onload=()=>{if(this.root.hidden)return;this.ready=true;by('roomLoading').hidden=true;this.targets.style.visibility='';this.fit();this.onReady()};
  this.art.onerror=()=>{if(this.root.hidden)return;this.ready=false;by('roomLoadingText').textContent='Xona rasmi yuklanmadi.';by('roomRetry').hidden=false;this.onError()};
  this.art.src=src+'?v=3';if(this.art.complete&&this.art.naturalWidth)this.art.onload();
 }
 hide(){this.root.hidden=true;this.ready=false;this.pointers.clear()}
 render(collected,bonuses){
  this.collected=new Set(collected);this.bonuses=new Set(bonuses);
  for(const o of this.objects||[]){const node=this.nodes.get(o.key);node.hidden=o.bonus?this.bonuses.has(o.key):this.collected.has(o.id)}
  for(const node of this.tray.children){const found=this.collected.has(Number(node.dataset.id));node.classList.toggle('found',found);node.setAttribute('aria-label',TARGETS[Number(node.dataset.id)].name+(found?', topildi':''))}
  by('roomCount').textContent=this.collected.size+'/30';by('roomProgress').style.width=(this.collected.size/30*100)+'%';
 }
 fit(){if(!this.ready)return;const w=this.viewport.clientWidth,h=this.viewport.clientHeight;if(!w||!h)return;this.baseW=this.art.naturalWidth;this.baseH=this.art.naturalHeight;this.plane.style.width=this.baseW+'px';this.plane.style.height=this.baseH+'px';this.minScale=Math.min(w/this.baseW,h/this.baseH);this.maxScale=Math.max(this.minScale*4,1);this.zoom=this.minScale;this.x=(w-this.baseW*this.zoom)/2;this.y=(h-this.baseH*this.zoom)/2;this.paint()}
 clamp(){const w=this.viewport.clientWidth,h=this.viewport.clientHeight,bw=this.baseW*this.zoom,bh=this.baseH*this.zoom;this.x=bw<=w?(w-bw)/2:Math.min(0,Math.max(w-bw,this.x));this.y=bh<=h?(h-bh)/2:Math.min(0,Math.max(h-bh,this.y))}
 paint(){this.clamp();this.plane.style.transform='translate('+this.x+'px,'+this.y+'px) scale('+this.zoom+')';by('roomZoomLevel').textContent=Math.round(this.zoom/this.minScale*100)+'%';by('roomMinus').disabled=this.zoom<=this.minScale+.0001;by('roomPlus').disabled=this.zoom>=this.maxScale-.0001}
 zoomAt(mult,cx=this.viewport.clientWidth/2,cy=this.viewport.clientHeight/2){if(!this.ready||!this.canPlay())return;const old=this.zoom,next=Math.min(this.maxScale,Math.max(this.minScale,old*mult));this.x=cx-(cx-this.x)*next/old;this.y=cy-(cy-this.y)*next/old;this.zoom=next;this.paint()}
 down(e){if(!this.ready||!this.canPlay()||e.button!==0&&e.pointerType==='mouse')return;const p={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,key:e.target.closest('[data-key]')?.dataset.key};if(!this.pointers.size)this.moved=false;else this.moved=true;this.pointers.set(e.pointerId,p);try{this.viewport.setPointerCapture(e.pointerId)}catch{}}
 move(e){const p=this.pointers.get(e.pointerId);if(!p)return;if(!this.canPlay())return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(Math.hypot(e.clientX-p.startX,e.clientY-p.startY)>6)this.moved=true;const other=[...this.pointers.entries()].find(([id])=>id!==e.pointerId)?.[1];if(other){const d0=Math.hypot(p.x-other.x,p.y-other.y),d1=Math.hypot(e.clientX-other.x,e.clientY-other.y);const rect=this.viewport.getBoundingClientRect();if(d0>0)this.zoomAt(d1/d0,(e.clientX+other.x)/2-rect.left,(e.clientY+other.y)/2-rect.top)}else if(this.moved){this.x+=dx;this.y+=dy;this.paint()}p.x=e.clientX;p.y=e.clientY}
 up(e){const p=this.pointers.get(e.pointerId);if(!p)return;this.pointers.delete(e.pointerId);if(!this.moved&&this.pointers.size===0&&this.canPlay()&&p.key){const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]')?.dataset.key;if(hit===p.key)this.pick(p.key)}try{this.viewport.releasePointerCapture(e.pointerId)}catch{}}
 cancel(e){this.pointers.delete(e.pointerId);this.moved=true}
 pick(key){if(!this.ready||!this.canPlay())return;const o=this.objects.find(x=>x.key===key);if(!o||this.nodes.get(key)?.hidden)return;if(o.bonus)this.onBonus(o);else this.onFind(o.id)}
}
