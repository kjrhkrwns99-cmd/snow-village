import {createIceAudio,preloadIceAudio} from "./ice-audio.mjs?v=thin-ice-prod-1219";
// Small, local-only winter sound experiment. No physics, network or external audio assets.
export const iceStart={id:'ice-path',name:'얼음길 소리 쉼터',icon:'🧊',x:136.0,z:-131.62,yaw:Math.PI/2,note:'발밑이 쩌적 · 걸으면 얼음 소리가 나요'};
export function createIcePath(T,scene,signTag,enabled){
 const stepSize=3.55, count=7, startX=132.7, centerZ=-133.15, after=3.8, melt=1.35;
 const patches=[]; let last=null, armed=false, activating=false;const audio=createIceAudio();let preloaded=false,clearing=false;
 const rand=(seed)=>{let a=seed;return ()=>{a=(Math.imul(1664525,a)+1013904223)>>>0;return a/4294967296;}};
 const root=new T.Group();root.name='Thin ice sound path';if(enabled)scene.add(root);
 if(enabled){
 const edgeMat=new T.MeshBasicMaterial({color:0x88d6ed,transparent:true,opacity:.83,side:T.DoubleSide});
 const rimMat=new T.MeshBasicMaterial({color:0x60b3d2,transparent:true,opacity:.8,side:T.DoubleSide});
 const makePoly=(pts,y)=>{const g=new T.BufferGeometry();const vs=[0,y,0,...pts.flatMap(([a,b])=>[a,y,b])];g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(pts.flatMap((_,i)=>[0,i+1,(i+1)%pts.length+1]));g.computeVertexNormals();return g;};
 for(let i=0;i<count;i++)for(let j=0;j<2;j++){
  const r=rand(824+i*21+j*3), group=new T.Group(), x=startX-i*stepSize,z=centerZ+(j-.5)*3.25;
  group.position.set(x,0,z);root.add(group);
  const ring=Array.from({length:8},(_,k)=>{const a=(k+.5)*Math.PI/4,m=.92+r()*.08;return [Math.cos(a)*1.83*m,Math.sin(a)*1.72*m];});
  group.add(new T.Mesh(makePoly(ring.map(([a,b])=>[a*1.05,b*1.055]),.135),rimMat));
  group.add(new T.Mesh(makePoly(ring,.143),edgeMat));
  const inner=new T.MeshBasicMaterial({color:i%3===0?0x75cadf:0x4595be,transparent:true,opacity:.88,side:T.DoubleSide});
  group.add(new T.Mesh(makePoly(ring.map(([a,b])=>[a*.928,b*.928]),.15),inner));
  const cracks=[],shade=[], glow=[];
  function ribbon(array,x0,z0,x1,z1,w,y){
   const d=Math.hypot(x1-x0,z1-z0);if(d<.01)return;const a=(z1-z0)*w/d,b=(x0-x1)*w/d;
   array.push(x0+a,y,z0+b,x0-a,y,z0-b,x1+a,y,z1+b,x0-a,y,z0-b,x1-a,y,z1-b,x1+a,y,z1+b);
  }
  for(let n=0;n<7;n++){
   const a=(n+r()*.33)*Math.PI*2/7, l=1.05+r()*.47;
   const xx=Math.cos(a)*l,zz=Math.sin(a)*l;
   const u=xx*.48+(r()-.5)*.32,v=zz*.48+(r()-.5)*.32;
   for(const [x0,z0,x1,z1] of [[0,0,u,v],[u,v,xx,zz],[u,v,u+(xx-u)*.65-(zz-v)*.68,v+(zz-v)*.65+(xx-u)*.68]]){
    ribbon(shade,x0,z0,x1,z1,.073,.173);ribbon(cracks,x0,z0,x1,z1,.035,.178);
   }
   ribbon(glow,u,v,u*.92+Math.cos(a+.67)*.25,v*.92+Math.sin(a+.67)*.25,.048,.181);
  }
  const marks=new T.Group();group.add(marks);marks.visible=false;
  const mats=[[shade,0x18405a],[cracks,0xebfcff],[glow,0xaff6ff]].map(([positions,color],l)=>{
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   const mat=new T.MeshBasicMaterial({color,side:T.DoubleSide,transparent:true,depthWrite:false});
   const m=new T.Mesh(g,mat);m.renderOrder=6+l;marks.add(m);return mat;
  });
  patches.push({i,j,x,z,marks,mats,inner,at:-1000});
 }
 for(const [x,z] of [[135,-137.45],[121,-137.45],[109.5,-128.8]]){
  const stick=new T.Mesh(new T.CylinderGeometry(.105,.15,1.3,6),new T.MeshBasicMaterial({color:0x68596f}));stick.position.set(x,.75,z);root.add(stick);
  const amber=new T.Mesh(new T.BoxGeometry(.46,.55,.46),new T.MeshBasicMaterial({color:0xffcf87}));amber.position.set(x,1.6,z);root.add(amber);
  const hood=new T.Mesh(new T.ConeGeometry(.41,.33,4),new T.MeshBasicMaterial({color:0x716078}));hood.position.set(x,2.02,z);root.add(hood);
 }
 const sign=signTag('얼음길 소리 쉼터',{reach:40,h:1.45});sign.position.set(134.4,2.7,-137.5);root.add(sign);
 }
 const soundKey='snowVillage.iceSound';
 let wantsSound=true,pendingStep=null;
 try{wantsSound=globalThis.localStorage?.getItem(soundKey)!=='off';}catch{}
 const btn=document.createElement('button');btn.type='button';btn.id='icePathSound';btn.hidden=true;
 btn.style.cssText='position:fixed;z-index:18;left:50%;transform:translateX(-50%);top:max(63px,calc(env(safe-area-inset-top) + 59px));min-height:44px;padding:8px 13px;color:#e9fbff;font:bold 14px system-ui;border:1px solid #81b7d1;border-radius:21px;background:#142947ed;box-shadow:0 3px 14px #141c3378;white-space:nowrap';
 function updateToggle(){
  btn.textContent=wantsSound?'🔊 얼음 소리 켜짐':'🔇 얼음 소리 꺼짐';
  btn.setAttribute('aria-pressed',String(wantsSound));
 }
 updateToggle();
 if(enabled)document.body.append(btn);
 async function startAudio(preview=false){
  if(!enabled||!wantsSound||activating)return false;
  if(armed&&audio.state()==='running')return true;
  activating=true;const ok=await audio.enable();activating=false;
  if(!wantsSound){audio.mute();return false;}
  armed=ok;
  if(ok&&pendingStep&&last===pendingStep){
   const p=pendingStep;audio.play(p.i+p.j-1,(p.j-.5)*.35);
  }else if(ok&&preview){audio.play(0,0,true);}
  pendingStep=null;
  return ok;
 }
 function prepareOnInput(e){
  if(!e.isTrusted||e.target===btn||e.target?.closest?.('#icePathSound'))return;
  if(e.type==='keydown'&&(e.repeat||['Shift','Alt','Control','Meta','Escape'].includes(e.key)))return;
  void startAudio(false);
 }
 if(enabled)for(const event of ['pointerup','click','keydown'])document.addEventListener(event,prepareOnInput,true);
 btn.onclick=()=>{
  wantsSound=!wantsSound;
  try{globalThis.localStorage?.setItem(soundKey,wantsSound?'on':'off');}catch{}
  updateToggle();
  if(!wantsSound){armed=false;pendingStep=null;audio.mute();}
  else void startAudio(true);
 };
 function step(t,me,allowed,show){
  if(!enabled)return;
  const close=show&&Math.abs(me.z-centerZ)<12&&me.x>startX-count*stepSize-6&&me.x<startX+11;
  btn.hidden=!close;
  if(close&&!preloaded){preloaded=true;void preloadIceAudio().catch(()=>{preloaded=false;});}
  if(!close&&!clearing){last=null;return;}
  let p=null;
  if(allowed&&close&&Math.abs(me.z-centerZ)<3.22){
   const i=Math.round((startX-me.x)/stepSize),j=me.z<centerZ-.055?0:1;
   if(i>=0&&i<count){const q=patches[i*2+j];if(Math.abs(me.x-q.x)<stepSize*.50&&Math.abs(me.z-q.z)<1.76)p=q;}
  }
  // Remember the last tile through small gaps: standing still or jitter cannot retrigger it.
  if(!close||!allowed||(!p&&Math.abs(me.z-centerZ)>3.45))last=null;
  if(p&&p!==last){last=p;if(t-p.at>.24){p.at=t;if(wantsSound){if(armed&&audio.state()==='running')audio.play(p.i+p.j-1,(p.j-.5)*.35);else if(activating)pendingStep=p;}}}
  let active=0;
  for(const q of patches){
   const age=t-q.at,fade=Math.max(0,Math.min(1,1-(age-after)/melt));
   const visible=fade>0, pulse=Math.max(0,1-age/.25);
   if(q.marks.visible!==visible)q.marks.visible=visible;
   if(visible){active++;const spread=.25+.75*Math.min(1,age/.14);q.marks.scale.set(spread,1,spread);
    q.mats[0].opacity=.95*fade;q.mats[1].opacity=.98*fade;q.mats[2].opacity=(.45+.4*pulse)*fade;
    q.inner.color.setHex(q.i%3===0?0x75cadf:0x4595be).lerp(cracked,.38*fade+.22*pulse);
   }else q.inner.color.setHex(q.i%3===0?0x75cadf:0x4595be);
  }
  clearing=active>0;root.userData.active=active;root.userData.sounds=audio.count;
  if(close){btn.dataset.cracks=active;btn.dataset.sounds=audio.count;}
 }
 const cracked=new T.Color(0xa2edff);
 return {step,startAudio};
}
