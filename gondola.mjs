import {putHoliday} from './holiday.mjs';
// Snow Village · Shared cableway using a room clock and a single reservation per departure.
import {elapsed as elapsedMs,seatOf,prune,TRIP} from './sky-ride.mjs';

export const STOPS = [
  {id:'gondola',short:'달빛 호수',name:'호수 곤돌라',x:178,z:-100,yaw:0,cz:-107},
  {id:'gondolaRidge',short:'오로라 전망대',name:'전망대 곤돌라',x:127,z:-248,yaw:0,cz:-255}
];
export const SECONDS=30;
export function createLine(T){
 const V=T.Vector3;
 const path=new T.CatmullRomCurve3([[178,.66,-107],[139,24,-90],[80,42,-69],[47,48,-69],[38,50,-93],[66,42,-169],[109,25,-228],[127,.66,-255]].map(p=>new V(...p)),false,'centripetal');
 path.arcLengthDivisions=360;
 const point=t=>path.getPointAt(Math.min(1,Math.max(0,t)));
 // Smooth speed ramps near the terminals. Slow around the postcard view.
 const ease=t=>t*t*(3-2*t);
 const knots=[[0,0,.0],[.25,.29,1.12],[.39,.39,.37],[.53,.437,.37],[.80,.78,1.42],[1,1,0]];
 function progress(s){
  s=Math.min(1,Math.max(0,s));
  for(let i=1;i<knots.length;i++){
   const [t,x,v]=knots[i-1],[u,y,w]=knots[i];if(s<=u){
    const a=(s-t)/(u-t),b=1-a;
    return x+(y-x)*ease(a)+(u-t)*a*b*(v*b-w*a);
   }
  }
  return 1;
 }
 return {point,progress,path};
}
export function frameCabin(T,cam,p,yawOffset,tiltOffset){
 const sn=Math.sin,cs=Math.cos,r=Math.hypot(p.x,p.z),a=Math.atan2(p.x,p.z);
 const aspect=cam.aspect,f=Math.tan(cam.fov*Math.PI/360);
 // Keep the passenger at eye level and just right of the tree, above the bottom HUD.
 // Framing uses the unzoomed FOV; existing drag and pinch still work normally.
 const d=19.2/Math.min(1,Math.max(.55,aspect/.47));
 const off=Math.min(.185,.278*aspect*f),angle=a+yawOffset+off*1.52;
 const mid=p.y+3.22,h=2.08;
 const elevation=Math.min(1.29,Math.max(-1.02,Math.atan2(h,d)+tiltOffset));
 const reach=Math.cos(elevation)*Math.hypot(d,h);
 const high=Math.max(1.86,mid+Math.sin(elevation)*Math.hypot(d,h));
 const aimYaw=angle-off;
 const eyePitch=Math.atan2(high-mid,reach);
 const aimPitch=eyePitch-.068/Math.max(1,cam.zoom);
 cam.position.set(p.x+sn(angle)*reach,high,p.z+cs(angle)*reach);
 cam.lookAt(cam.position.x-sn(aimYaw)*Math.cos(aimPitch),high-Math.sin(aimPitch),cam.position.z-cs(aimYaw)*Math.cos(aimPitch));
}
export function makeGondola({T,scene,cam,me,ctex,gl,cols,passageVeil,ring,toast,controls,canStart,onStart,onExit,onEnd,blocked,duo,clock,clearGuest}){
 const {point,progress,path}=createLine(T),PI=Math.PI;
 const group=(parent,x=0,y=0,z=0)=>{const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;};
 const world=group(scene);world.name='wish-tree-cableway';
 const m=(color,emissive=0)=>new T.MeshLambertMaterial({color,emissive});
 const plain=(color,opts)=>new T.MeshBasicMaterial({color,...opts});
 const red=m(0xac1e35,0x23040d),wine=m(0x592339,0x160713),cream=m(0xefd9b3),brass=m(0xeab45f,0x351806),wood=m(0x71403a),snow=m(0xecf6ff),steel=m(0x283246),green=m(0x155348),light=plain(0xffecb5),glass=plain(0xbfeeff,{transparent:true,opacity:.095,side:T.DoubleSide,depthWrite:false});
 const cube=new T.BoxGeometry(1,1,1),orb=new T.SphereGeometry(1,12,8),stem=new T.CylinderGeometry(1,1,1,10);
 const mesh=(g,geo,mat,x,y,z,w=1,h=1,d=1)=>{const a=new T.Mesh(geo,mat);g.add(a);a.position.set(x,y,z);a.scale.set(w,h,d);return a;};
 const box=(g,mat,...args)=>mesh(g,cube,mat,...args),ball=(g,mat,...args)=>mesh(g,orb,mat,...args);
 function bar(g,mat,x,y,z,X,Y,Z,r){
  const f=new T.Vector3(X-x,Y-y,Z-z),a=mesh(g,stem,mat,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,r,f.length(),r);
  a.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),f.normalize());return a;
 }
 function lamp(g,x,y,z,r=.1){
  ball(g,light,x,y,z,r,r,r);
  const q=gl(0xffc276,r*9.2,.46);q.position.set(x,y,z);g.add(q);
 }
 // Reuse one draw per geometry/material combination per static subassembly.
 function batch(g){
  const buckets=new Map();
  for(const q of [...g.children]){
   if(!q.isMesh||q.material.transparent)continue;
   const key=q.geometry.id+':'+q.material.id;
   if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(q);
  }
  for(const parts of buckets.values()){
   if(parts.length<2)continue;
   const instances=new T.InstancedMesh(parts[0].geometry,parts[0].material,parts.length);
   parts.forEach((q,i)=>{q.updateMatrix();instances.setMatrixAt(i,q.matrix);g.remove(q);});
   instances.frustumCulled=false;g.add(instances);
  }
 }
 const signMap=(text,wide=768)=>ctex(wide,144,(c,W,H)=>{
  c.fillStyle='#402239';c.fillRect(0,0,W,H);
  c.strokeStyle='#efb96a';c.lineWidth=5;c.strokeRect(3,3,W-6,H-6);
  c.fillStyle='#fff1cd';c.font='bold 83px sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillText(text,W/2,H/2+5,W-45);
 });
 const V=T.Vector3,wire=new T.CatmullRomCurve3(path.points.map(v=>new V(v.x,v.y+7.12,v.z)),false,'centripetal');
 wire.arcLengthDivisions=360;
 mesh(world,new T.TubeGeometry(wire,132,.078,6,false),steel,0,0,0);
 const support=group(world);
 for(const t of [.19,.37,.491,.738,.913]){
  const p=point(t),a=Math.atan2(p.x,p.z),x=p.x-6.3*Math.sin(a),z=p.z-6.3*Math.cos(a),y=p.y+7.12;
  bar(support,steel,x,0,z,x,y+.4,z,.32);bar(support,brass,x,y+.4,z,p.x,y+.4,p.z,.17);
  bar(support,steel,x,y-4,z,p.x*.78+x*.22,y+.36,p.z*.78+z*.22,.13);
  box(support,steel,x,.4,z,1.35,.8,1.35);
  box(support,snow,x,.8,z,1.52,.17,1.52);lamp(support,x,y+.77,z,.19);cols.push([x,z,.9]);
 }
 batch(support);passageVeil.tag(support);
 function station(s,i){
  const g=group(world,s.x,0,s.cz);g.name='terminal-'+s.id;
  for(let j=-8;j<=8;j++)box(g,wood,0,.161+.005*(j%2),j*.69,11.8,.29,.675);
  for(const sign of [-1,1]){
   const x=5.35*sign;
   box(g,wood,x,4.25,-1.3,.65,8.5,.65);
   box(g,brass,x,.68,-1.3,.76,.68,.76);box(g,brass,x,6.1,-1.3,.72,.29,.72);
   bar(g,wood,x,5.9,-1.3,sign*3.52,8,-1.3,.21);
   cols.push([s.x+x,s.cz-1.3,.9]);
   for(const z of [-4.8,4.75]){
    box(g,wood,x,1.16,z,.35,1.75,.35);
    box(g,brass,x,1.89,z,.55,.19,.55);
    box(g,light,x,2.28,z,.48,.62,.48);
    ball(g,snow,x,2.68,z,.52,.2,.52);
    lamp(g,x,2.35,z,.19);cols.push([s.x+x,s.cz+z,.75]);
   }
   box(g,wood,x,1.34,0,.27,.24,9.67);
  }
  box(g,green,0,8.25,-1.3,12.3,.8,1.18);
  box(g,snow,0,8.69,-1.3,12.55,.22,1.27);
  for(let j=-8;j<=8;j++)ball(g,snow,j*.73,8.82,-1.33,.62,.26+Math.sin(j*4)*.052,.69);
  box(g,wood,0,8.05,-.53,8.9,1.65,.28);
  mesh(g,new T.PlaneGeometry(8.86,1.64),plain(0xffffff,{map:signMap(i?'오로라 전망대역':'달빛 호수역')}),0,8.05,-.374);
  for(let n=-4;n<=4;n++)lamp(g,n*1.19,7.06+.16*(n/4)**2,-.35,.102);
  batch(g);putHoliday(T,g,gl);passageVeil.tag(g);
  return g;
 }
 const stations=STOPS.map(station);
 const car=group(world);car.name='cranberry-glass-cabin';
 const roof=group(car);roof.name='passenger-cutaway-roof';
 function shell(c,y,radius,depth,top=.99,parent=car){
  const a=mesh(parent,new T.CylinderGeometry(top,1,depth,16),c,0,y,0,radius,1,radius*.83);a.rotation.y=PI/16;
 }
 shell(steel,-.34,2.96,.39,.97);shell(wine,-.15,3.34,.29);
 shell(red,.47,3.37,1.05,1.055);shell(brass,.043,3.47,.10);shell(brass,1.03,3.61,.15);
 shell(green,1.17,3.56,.14);shell(cream,1.25,3.57,.044);
 const frontBars=group(car);const glassPanels=new T.CylinderGeometry(1,1,3.56,16,1,true);
 mesh(car,glassPanels,glass,0,3.02,0,3.46,1,2.88).rotation.y=PI/16;
 shell(brass,4.885,3.59,.15,.99,roof);shell(red,5.12,3.74,.41,.98,roof);
 shell(snow,5.41,3.73,.24,.945,roof);ball(roof,snow,0,5.50,0,3.51,.32,2.91);
 for(let j=0;j<16;j++){
  const a=(j+.5)*PI/8,x=Math.sin(a),z=Math.cos(a);
  if([1,3,4,6,9,11,12,14].includes(j))bar([1,14].includes(j)?frontBars:car,j===3||j===12?brass:wine,x*3.43,1.23,z*2.85,x*3.44,4.84,z*2.86,.086);
  ball(roof,light,x*3.68,5.02,z*3.052,.082,.082,.082);
  if(j%3===1)lamp(roof,x*3.6,4.83,z*3,.098);
  if(j%2===1)ball(roof,snow,x*3.41,5.35,z*2.82,.41,.16,.39);
 }
 for(const k of [-1,1]){
  bar(roof,steel,k*1.94,5.48,0,k*.43,6.52,0,.116);
  box(roof,brass,k*.48,6.65,0,.16,.78,.36);
  const wheel=mesh(roof,new T.CylinderGeometry(.31,.31,.31,14),steel,k*.42,7.1,0);
  wheel.rotation.x=PI/2;ball(roof,brass,k*.42,7.1,.165,.135,.135,.052);
  const seat=k*1.23;
  box(car,wine,seat,1.55,-.50,2.17,.36,1.06);
  box(car,red,seat,2.01,-1.23,2.17,1.42,.28);
  box(car,green,seat,2.68,-1.10,2.17,.19,.28);
  for(let j=-2;j<=2;j++)ball(car,brass,seat+j*.36,2.35,-1.075,.047,.047,.048);
 }
 box(roof,steel,0,6.81,0,1.54,.20,.45);
 // Eight-spoke snow crystal relief, matching the winter HUD emblem.
 for(const s of [-1,1]){
  ball(car,wine,0,.61,s*2.94,.57,.57,.11);
  const bead=mesh(car,new T.TorusGeometry(.5,.046,6,28),brass,0,.61,s*3.029);
  for(let i=0;i<6;i++){
   const q=i*PI/3,x=Math.sin(q)*.37,y=Math.cos(q)*.37;
   bar(car,light,0,.61,s*3.05,x,.61+y,s*3.05,.031);
   ball(car,light,x,.61+y,s*3.05,.052,.052,.052);
  }
 }
 batch(car);batch(roof);
 const parked=car.clone();parked.name='opposite-terminal-cabin';world.add(parked);
 function dock(c,i){c.position.copy(point(i));c.rotation.set(0,0,0);}
 dock(car,0);dock(parked,1);
 // Only the occupied cab's roof may fade. Keep parked geometry/materials unchanged.
 const roofMaterials=new Map(),roofEye=new V(),face=new V();
 roof.traverse(q=>{
  if(!q.material)return;
  const source=q.material;
  if(!roofMaterials.has(source)){
   const mat=source.clone();
   roofMaterials.set(source,{mat,alpha:source.opacity,depth:source.depthWrite,transparent:source.transparent});
  }
  q.material=roofMaterials.get(source).mat;
 });
 function roofOpacity(alpha){
  for(const {mat,alpha:origin,depth,transparent} of roofMaterials.values()){
   const fading=alpha<.995;
   if(mat.transparent!==(transparent||fading)){mat.transparent=transparent||fading;mat.needsUpdate=true;}
   mat.depthWrite=depth&&!fading;
   mat.opacity=origin*(fading?alpha:1);
  }
 }
 function revealPassenger(){
  const head=me.g?.userData?.outfit?.head;
  if(!head){roofOpacity(1);return;}
  // Detect whether rays to the face and brow cross the snowy roof's actual footprint.
  car.updateWorldMatrix(true,false);
  roofEye.copy(cam.position);car.worldToLocal(roofEye);
  head.getWorldPosition(face);car.worldToLocal(face);
  let alpha=1;
  if(roofEye.y>4.80){
   for(const xOffset of (shared&&other?[0,-side*2.46]:[0]))for(const yOffset of [.0,.27]){
    const faceY=face.y+yOffset,dy=roofEye.y-faceY;
    if(faceY>=4.80||dy<.01)continue;
    for(const height of [4.82,5.48]){
     if(roofEye.y<height)continue;
     const t=(height-faceY)/dy;
     const x=face.x+xOffset+(roofEye.x-face.x-xOffset)*t,z=face.z+(roofEye.z-face.z)*t;
     const edge=Math.hypot(x/3.73,z/3.12);
     alpha=Math.min(alpha,.17+.83*T.MathUtils.smoothstep(edge,.76,1.14));
    }
   }
  }
  roofOpacity(alpha);
 }
 const hud=document.getElementById('skyTrain'),pause=document.getElementById('skyPause'),focus=document.getElementById('skyFocus'),where=document.getElementById('skyDest'),meter=document.getElementById('skyLine'),leave=document.getElementById('skyExit');
 const initialFog=scene.fog?.density;
 const note=document.getElementById('skySeats'),buddy=document.getElementById('skyBuddy');
 let shared=false,other=null,side=-1;
 function seat(pl,k){
  const p=car.position,ay=car.rotation.y,offset=shared?k*1.23:-.88;
  pl.x=p.x+offset*Math.cos(ay)-.09*Math.sin(ay);
  pl.z=p.z-offset*Math.sin(ay)-.09*Math.cos(ay);
  pl.y=pl.gy=p.y+1.14;pl.ry=ay-k*.18;pl.sit=1;pl.moving=0;
 }
 function setText(el,message){if(el.textContent!==message)el.textContent=message}
 function status(){
  const time=clock(),ride=prune(duo.ride,time);
  if(!ride||!seatOf(ride,duo.id)){
   const arrive=duo.ride?.go&&elapsedMs(duo.ride,time)>=TRIP;
   exit(arrive?1-from:undefined,!!arrive);return false;
  }
  side=seatOf(ride,duo.id);other=side===-1?ride.right:ride.left;
  paused=!!ride.hold;
  const waiting=!ride.go,counting=ride.go>time;
  const destination=STOPS[1-from].short;
  const who=other?String(other.n||'친구').slice(0,8):'';
  setText(note,waiting?'1/2 · 같은 역에서 친구를 기다려요':counting?'2/2 · '+who+'님과 '+Math.ceil((ride.go-time)/1000)+'초 뒤 출발':(who?'2/2 · '+who+'님과 함께':'1/2 · 혼자 타는 중')+'  ›  '+destination);
  note.hidden=false;if(buddy)buddy.hidden=!waiting;
  setText(pause,waiting?'혼자 출발':paused?'계속 가기':'멈추기');
  pause.disabled=counting;
  if(pause.getAttribute('aria-pressed')!==String(paused))pause.setAttribute('aria-pressed',String(paused));
  return true;
 }
 let from=0,elapsed=0,paused=false,last=0,active=false,travel=0,returnView=null;
 function playState(){
  pause.textContent=paused?'계속 가기':'멈추기';pause.setAttribute('aria-pressed',String(paused));
 }
 function tick(now){
  if(!active)return;
  const dt=Math.max(0,Math.min(.32,(now-last)*.001));last=now;
  if(shared){if(!status())return;elapsed=elapsedMs(duo.ride,clock())*.001}
  else if(!paused&&!blocked()&&!document.hidden)elapsed+=dt;
  const phase=Math.min(1,elapsed/SECONDS);
  travel=progress(from?1-phase:phase);
  const p=point(travel);
  car.position.copy(p);car.rotation.y=Math.atan2(p.x,p.z);
  frontBars.visible=!shared;seat(me,side);
  meter.style.transform='scaleX('+phase.toFixed(4)+')';
  if(phase>=1)exit(1-from,true);
 }
 async function together(i){
  if(active||duo.busy||!canStart())return;
  const result=await duo.claim(i);
  if(result!=='ok'){if(result!=='cancel')toast(result==='full'?'이미 출발했어요. 다음 곤돌라를 이용해 주세요.':'연결을 확인해 주세요. 혼자 타기는 가능해요.');return}
  if(!canStart()||Math.hypot(me.x-STOPS[i].x,me.z-STOPS[i].z+2)>7.7){duo.close();return}
  enter(i,true);
 }
 function enter(i,pair=false){
  if(active||!canStart())return;
  shared=pair;from=i;elapsed=0;paused=false;active=true;side=-1;other=null;note.hidden=true;pause.disabled=false;
  if(buddy)buddy.hidden=true;
  returnView=onStart();last=performance.now();
  document.body.classList.add('cableRiding');hud.hidden=false;playState();
  where.textContent=STOPS[1-i].short+'행';
  if(scene.fog)scene.fog.density=Math.min(.00255,initialFog);
  parked.visible=false;stations[i].visible=false;
  tick(last);ring(5);
 }
 function exit(index=travel<.5?0:1,arrived=false){
  if(!active)return;
  active=false;hud.hidden=true;
  if(shared){duo.close();clearGuest();shared=false;other=null;note.hidden=true;if(buddy)buddy.hidden=true}
  pause.disabled=false;document.body.classList.remove('cableRiding');
  if(scene.fog)scene.fog.density=initialFog;
  frontBars.visible=true;roofOpacity(1);dock(car,0);dock(parked,1);parked.visible=true;stations.forEach(g=>g.visible=true);
  onExit(STOPS[index],returnView);if(side===1)me.x+=2.5;if(arrived)ring(7);
  onEnd();toast(STOPS[index].short+'에 내렸어요');
 }
 function view(yaw,tilt){
  // Keep the overhead gantries from interrupting the cabin camera.
  for(const s of stations)s.visible=s.position.distanceTo(car.position)>30;
  frameCabin(T,cam,car.position,yaw,tilt);
  revealPassenger();
 }
 focus.onclick=()=>controls();
 pause.onclick=async()=>{
  if(!shared){paused=!paused;playState();last=performance.now();return}
  if(!duo.ride?.go){
   if(await duo.solo()&&active){
    shared=false;clearGuest();other=null;note.hidden=true;if(buddy)buddy.hidden=true;
    elapsed=0;paused=false;last=performance.now();playState();
   }
   return;
  }
  try{await duo.pause()}catch{toast('잠시 후 다시 눌러 주세요.')}
 };
 leave.onclick=()=>exit();
 return {enter,together,exit,tick,view,get shared(){return shared},get passenger(){return shared?other:null},seatPartner(pl){if(other&&shared)seat(pl,-side)},get active(){return active;},get paused(){return paused;},get progress(){return travel;}};
}

