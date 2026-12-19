export const trailStop={id:'footstep-trail',name:'달빛 발소리길',icon:'👣',x:137,z:-145.5,yaw:Math.PI/2,note:'눈 뽀드득 · 얼음 쩍 · 눈둔덕'};
export const layout=[
 [133.7,-145.4,.12,1.57,1.46,'snow'],[130.6,-145.8,.21,1.49,1.44,'snow'],
 [127.4,-144.7,.31,1.57,1.39,'snow'],[123.75,-145.3,.45,1.48,1.31,'ice'],
 [120.07,-146.18,.66,1.52,1.30,'ice'],[116.34,-144.9,.84,1.49,1.37,'ice'],
 [112.52,-145.92,.49,1.99,1.62,'snow'],[108.67,-145.6,.28,2.01,1.61,'snow']
].map(([x,z,y,rx,rz,kind],i)=>({i,x,z,y,rx,rz,kind}));
export const snowStop={id:'lakeside-snow-path',name:'호숫가 눈길',icon:'❄️',x:109,z:-48,yaw:Math.PI/2,note:'마른 눈 뽀드득 · 완만한 눈둔덕'};
export const islandStop={id:'moonlit-ice-islands',name:'달빛 얼음섬',icon:'🧊',x:95,z:-137,yaw:Math.PI/2,note:'얼음 쩍 · 발밑에 퍼지는 금'};
export const splitLayout=[
 [105.7,-48,.12,1.65,1.50,'snow'],[102.35,-48.4,.23,1.65,1.54,'snow'],
 [98.85,-47.4,.37,1.58,1.48,'snow'],[95.25,-48.4,.54,1.91,1.63,'snow'],
 [91.3,-47.9,.28,2.00,1.56,'snow'],
 [91.85,-137,.30,1.58,1.41,'ice'],[88.15,-137.8,.46,1.50,1.32,'ice'],
 [84.42,-136.5,.65,1.54,1.36,'ice'],[80.6,-137.65,.84,1.55,1.42,'ice']
].map(([x,z,y,rx,rz,kind],i)=>({i,x,z,y,rx,rz,kind}));
export const asmrStop={id:'asmr-zone',name:'ASMR존',icon:'🎧',x:-239,z:15,yaw:0,note:'서쪽 설원 · 눈길과 얼음섬'};
export const zoneSnowStop={id:'asmr-snow-path',name:'ASMR존 · 눈길',icon:'❄️',x:-221.5,z:8,yaw:0,note:'넓고 완만한 눈길'};
export const zoneIceStop={id:'asmr-ice-islands',name:'ASMR존 · 얼음섬',icon:'🧊',x:-258,z:7.5,yaw:0,note:'얼음 발판을 건너며 갈라지는 소리'};
export const zoneBounds={west:-275,east:-209,north:-111,south:20};
export const zoneLayout=[
 ...Array.from({length:23},(_,i)=>[-222+Math.sin(i*.39)*4.1,3.2-i*4.73,.13+.34*Math.sin(i*.31)**2,3.9+.39*Math.sin(i*.88),2.69,'snow']),
 ...Array.from({length:20},(_,i)=>[-258+Math.sin(i*.62)*3.6,2.4-i*5.48,.29+.59*Math.sin(i*.43)**2,3.17+.37*Math.sin(i*.79),2.17+.12*Math.cos(i*.5),'ice']),
].map(([x,z,y,rx,rz,kind],i)=>({i,x,z,y,rx,rz,kind}));
export const denseLayout=[
 ...Array.from({length:23},(_,i)=>[0,1].map(l=>({x:-222+(l-.5)*4.9,z:3.2-i*4.73,y:.12+.22*Math.sin(i*.31)**2+l*.012,rx:2.49,rz:2.40,kind:'snow',lane:l}))).flat(),
 ...Array.from({length:20},(_,i)=>[0,1].map(l=>({x:-258+(l-.5)*4.9,z:2.4-i*5.48,y:.26+.36*Math.sin(i*.43)**2+l*.013,rx:2.49,rz:2.78,kind:'ice',lane:l}))).flat()
].map((p,i)=>({...p,i}));
export function soundZone(x,z,split=false){
 if(split==='zone'||split==='dense'){
  if(z<zoneBounds.north||z>zoneBounds.south||x<zoneBounds.west||x>zoneBounds.east)return '';
  return x> -234?'snow':x< -246?'ice':'hub';
 }
 if(split){
  if(x>88&&x<112&&Math.abs(z+48)<6)return 'snow';
  if(x>77&&x<98&&Math.abs(z+137)<6)return 'ice';
  return '';
 }
 return x>104&&x<140&&Math.abs(z+145.5)<6.7?'mixed':'';
}
export function padAt(x,z,tiles=layout){
 const split=tiles===denseLayout?'dense':tiles===zoneLayout?'zone':tiles===splitLayout;
 if(!soundZone(x,z,split))return null;
 if(tiles===denseLayout){
  let best=null,q=Infinity;
  for(const p of tiles){const a=Math.abs(x-p.x)/p.rx,b=Math.abs(z-p.z)/p.rz;const m=a*a+b*b;
   if(a<=1&&b<=1&&m<q){best=p;q=m;}}
  return best;
 }
 return tiles.find(p=>((x-p.x)/p.rx)**2+((z-p.z)/p.rz)**2<=1)??null;
}
export function makeStepper(note,tiles=layout){
 let previous=null,last=-Infinity,left=-Infinity;
 return (t,x,z,grounded,enabled,descent=0)=>{
  if(!enabled||!grounded){previous=null;return;}
  const p=padAt(x,z,tiles);
  if(!p){if(t-left>.08)previous=null;return;}
  left=t;
  if(p!==previous&&t-last>=.125){previous=p;last=t;note(p,descent);}
 };
}
// Step cadence depends on distance walked, not tile boundaries or render rate.
export function makeStrideStepper(note,tiles=denseLayout){
 let prev=null,remainder=0,last=-Infinity;
 return (t,x,z,grounded,enabled,hard=0)=>{
  const p=enabled&&grounded?padAt(x,z,tiles):null;
  if(!p){prev=null;remainder=0;return;}
  const d=prev?Math.hypot(x-prev.x,z-prev.z):0;
  const fresh=!prev||prev.kind!==p.kind||d>4;
  prev={x,z,kind:p.kind};
  if(fresh)remainder=2.75;
  else if(d>.006)remainder=Math.min(remainder+d,4.5);
  if(remainder>=2.75&&t-last>=.195&&(fresh||d>.006)){
   remainder=Math.max(0,remainder-2.75);last=t;note(p,hard);
  }
 };
}
const soundKey='snowVillage.iceSound',signal='sv-ice-sound-change';
function sound(){
 const kinds=['snow','ice'],seq={snow:0,ice:0};let ctx,bus,raw,work,cache={},queued=null,on=true;
 try{on=localStorage.getItem(soundKey)!=='off';}catch{}
 const pre=()=>raw??=Promise.all(kinds.map(async k=>[k,await Promise.all(Array.from({length:4},async(_,i)=>{
  const r=await fetch(new URL('./audio/trail/'+k+i+'.mp3',import.meta.url));if(!r.ok)throw Error('audio '+r.status);return r.arrayBuffer();
 }))])).catch(e=>{raw=null;throw e;});
 function play(k,hard){
  if(!on||document.hidden)return;
  if(!cache[k]){queued={k,hard,time:performance.now()};return;}
  if(ctx.state!=='running')return;
  const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=cache[k][seq[k]++%4];
  g.gain.value=(k==='ice'?.72:.89)*(hard?1.13:1);s.connect(g);g.connect(bus);
  s.onended=()=>{s.disconnect();g.disconnect();};s.start();
 }
 async function warm(e){
  if(!on||e&&!e.isTrusted)return;
  if(ctx?.state==='running'&&cache.ice)return;
  try{
   const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return;
   if(!ctx||ctx.state==='closed'){ctx=new Audio();bus=ctx.createGain();bus.connect(ctx.destination);cache={};work=null;}
   const c=ctx,resume=c.state==='running'?true:c.resume();
   work??=pre().then(a=>Promise.all(a.map(async([k,v])=>[k,await Promise.all(v.map(b=>c.decodeAudioData(b.slice(0))))]))).catch(e=>{work=null;throw e});
   const [samples]=await Promise.all([work,resume]);if(c!==ctx)return;cache=Object.fromEntries(samples);
   const q=queued;queued=null;if(q&&performance.now()-q.time<220)play(q.k,q.hard);
  }catch{}
 }
 function refresh(){try{on=localStorage.getItem(soundKey)!=='off';}catch{}if(bus)bus.gain.value=on?1:0;if(!on)queued=null;}
 for(const n of ['click','pointerup','keydown'])document.addEventListener(n,warm,true);
 addEventListener(signal,refresh);
 return {play,warm,pre,on:()=>on,toggle(){on=!on;try{localStorage.setItem(soundKey,on?'on':'off');}catch{}
  if(bus)bus.gain.value=on?1:0;if(!on)queued=null;else void warm();dispatchEvent(new Event(signal));}};
}
export function createFootstepTrail(T,scene,signTag,enabled,split=false,fixedSigns=false){
 if(!enabled)return {floor:()=>0,step(){},warm(){}};
 const dense=split==='dense',big=dense||split==='zone';
 const tiles=dense?denseLayout:big?zoneLayout:split?splitLayout:layout;
 const a=sound(),root=new T.Group();root.name='Moonlight Footstep Trail';scene.add(root);
 const mat=c=>new T.MeshBasicMaterial({color:c});
 const snow=mat(0xecf9ff),snowSide=mat(0x9ab4d0),ice=mat(0x9cddf3),iceSide=mat(0x497aa6);
 function mesh(g,geo,m,x,y,z){const b=new T.Mesh(geo,m);b.position.set(x,y,z);g.add(b);return b;}
 // Wide trail beds make two easy-to-read routes without deep water or failure penalties.
 if(big){
  const routeBed=(x,z,rx,rz,color)=>{
   const disc=mesh(root,new T.CircleGeometry(1,56),mat(color),x,.026,z);
   disc.rotation.x=-Math.PI/2;disc.scale.set(rx,rz,1);
  };
  routeBed(-222,-49,10.5,62,0xb3cce5);routeBed(-258,-50,12.7,62,0x6587ae);
  routeBed(-239,10,25,10,0xa0bdd8);
  const steel=mat(0x364e70),amber=mat(0xffdcad),blueLamp=mat(0xb9f2ff),rail=mat(0x98c4e0);
  const box=(m,x,y,z,w,h,d)=>{const o=mesh(root,new T.BoxGeometry(1,1,1),m,x,y,z);o.scale.set(w,h,d);return o;};
  for(const x of [-246,-232]){box(steel,x,3.4,6.1,.65,6.8,.75);box(amber,x,5.55,6.63,.66,.63,.32);}
  box(steel,-239,6.69,6.1,14.6,.66,.8);box(rail,-239,7.08,6.08,15,.15,.95);
  for(let row=0;row<6;row++)for(const [x,m] of [[-211.5,amber],[-270.5,blueLamp]]){
   const z=-4-row*18.0;box(steel,x,1.1,z,.20,2.2,.20);box(m,x,2.26,z,.55,.53,.55);
  }
  if(fixedSigns)for(const x of [-241.3,-236.7])box(steel,x,7.45,6.1,.20,.98,.24);
  const arch=signTag('ASMR존',{reach:66,h:2.18,width:8.5});arch.position.set(-239,fixedSigns?8.42:6.6,fixedSigns?6.1:6.7);root.add(arch);
 }
 // Group the dense rows into four batches. Their edges meet under the thin contrasting top surfaces.
 if(dense){
  const dummy=new T.Object3D(),block=new T.BoxGeometry(1,1,1);
  for(const [kind,cap,side] of [['snow',snow,snowSide],['ice',ice,iceSide]]){
   const row=tiles.filter(p=>p.kind===kind),tops=new T.InstancedMesh(block,cap,row.length),bases=new T.InstancedMesh(block,side,row.length);
   const color=new T.Color();
   row.forEach((p,i)=>{
    dummy.position.set(p.x,p.y*.5,p.z);dummy.scale.set(p.rx*2,p.y,p.rz*2);dummy.updateMatrix();bases.setMatrixAt(i,dummy.matrix);
    dummy.position.set(p.x,p.y-.037,p.z);dummy.scale.set(p.rx*2-.035,.078,p.rz*2-.035);dummy.updateMatrix();tops.setMatrixAt(i,dummy.matrix);
    const l=1-((i*17)%6)*.018*p.lane-((i*13)%6)*.009;tops.setColorAt(i,color.setRGB(l,l,l));
   });
   bases.instanceMatrix.needsUpdate=true;tops.instanceMatrix.needsUpdate=true;tops.instanceColor.needsUpdate=true;
   bases.frustumCulled=false;tops.frustumCulled=false;root.add(bases,tops);
  }
 }
 const entries=tiles.map(p=>{
  if(dense&&p.kind==='snow')return {crack:null,at:-15};
  const g=new T.Group();g.position.set(p.x,0,p.z);root.add(g);let crack=null;
  if(!dense){
  const b=mesh(g,new T.CylinderGeometry(1,.87,p.y, p.kind==='ice'?8:14),p.kind==='ice'?iceSide:snowSide,0,p.y*.5,0);b.scale.set(p.rx,1,p.rz);
  const cap=mesh(g,new T.CylinderGeometry(1,.98,.07,p.kind==='ice'?8:14),p.kind==='ice'?ice:snow,0,p.y-.027,0);cap.scale.set(p.rx,1,p.rz);
  }
  if(split&&p.kind==='snow'){
   const dome=mesh(g,new T.SphereGeometry(1,12,8),snow,0,p.y-.085,0);dome.scale.set(p.rx*.84,.09,p.rz*.85);
  }
  if(p.kind==='ice'){
   const v=[];for(let j=0;j<7;j++){const a=j*.897+p.i*.29,b=a+.15*(j%2?1:-1),x=Math.cos(a)*p.rx*.48,z=Math.sin(a)*p.rz*.48,h=p.y+.024;
    v.push(0,h,0,x,h,z,x,h,z,Math.cos(b)*p.rx*.89,h,Math.sin(b)*p.rz*.89);}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
   crack=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));crack.visible=false;g.add(crack);
  }
  return {g,crack,at:-15};
 });
 for(const d of big?[zoneSnowStop,zoneIceStop]:split?[snowStop,islandStop]:[trailStop]){
  const sign=signTag(big&&fixedSigns?(d.id===zoneSnowStop.id?'눈길':'얼음섬'):d.name,{reach:34,h:1.25,post:fixedSigns?2.8:0,width:fixedSigns?5.1:undefined,yaw:fixedSigns?(d.id===zoneSnowStop.id?-.25:.25):0});
  sign.position.set(big&&fixedSigns?d.x+(d.id===zoneSnowStop.id?-8:8):(big?d.x-4.3:d.x-1.3),fixedSigns?2.8:2.55,d.z-2.35);root.add(sign);
 }
 const panel=document.createElement('section');panel.style.cssText='position:fixed;z-index:18;top:max(63px,calc(env(safe-area-inset-top) + 59px));left:50%;transform:translateX(-50%);display:none;align-items:center;gap:7px;padding:4px 8px;border:1px solid #8dbdd5;border-radius:15px;background:#162d4bf3;color:#ecfaff;font:700 12px system-ui;white-space:nowrap';
 const label=document.createElement('span');label.textContent='👣 눈길 → 얼음섬 → 눈둔덕';
 const toggle=document.createElement('button');toggle.type='button';toggle.style.cssText='min-height:44px;padding:4px 8px;border:1px solid #8dbdd5;background:#234665;color:#f1faff;border-radius:10px;font:700 12px system-ui';
 function sync(){toggle.textContent=a.on()?'🔊 소리 켜짐':'🔇 소리 꺼짐';toggle.setAttribute('aria-pressed',String(a.on()));}
 toggle.onclick=()=>{a.toggle();sync();};addEventListener(signal,sync);sync();panel.append(label,toggle);document.body.append(panel);
 let now,near=false,preloaded=false;
 const step=(dense?makeStrideStepper:makeStepper)((p,d)=>{entries[p.i].at=now;a.play(p.kind,d>4.5||p.kind==='snow'&&p.y>.43);},tiles);
 return {floor:(x,z)=>padAt(x,z,tiles)?.y??0,warm:a.warm,step(t,me,enabled,descent){
  const zone=enabled?soundZone(me.x,me.z,split):'',show=!!zone;
  if(near!==zone){near=zone;panel.style.display=show?'flex':'none';
   label.textContent=zone==='snow'?(big?'❄️ ASMR존 · 눈길':'❄️ 호숫가 눈길'):zone==='ice'?(big?'🧊 ASMR존 · 얼음섬':'🧊 달빛 얼음섬'):zone==='hub'?'🎧 ASMR존 · 눈길 / 얼음섬':'👣 눈길 → 얼음섬 → 눈둔덕';}
  if(show&&!preloaded){preloaded=true;void a.pre().catch(()=>{preloaded=false;});}
  now=t;step(t,me.x,me.z,(me.jh??0)<.035,show,descent);
  for(const q of entries)if(q.crack){const age=t-q.at;q.crack.visible=age<2.2;if(q.crack.visible)q.crack.material.opacity=.94*Math.min(1,3*(2.2-age));}
 }};
}
