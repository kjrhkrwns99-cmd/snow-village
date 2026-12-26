// Original compact winter pets: simple reusable 3D geometry, no external resources.
const PI=Math.PI;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const PET_SPECIES=['fox','penguin','reindeer','rabbit'];
export function makeWinterPet(T,species){
 const root=new T.Group();root.name='sv-pet-'+species;
 const rig=new T.Group();root.add(rig);
 const ellGeo=new T.SphereGeometry(1,12,10);
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.86,metalness:0});
 const dark=mat(0x28374e),white=mat(0xf8f7ff),gray=mat(0xcad8e9),pink=mat(0xedb7bc),orange=mat(0xf0a34f),brown=mat(0xa67a59),tan=mat(0xe2bda1),antler=mat(0x785a48),mint=mat(0x6bb3ad),gold=mat(0xf7cc85),shine=new T.MeshBasicMaterial({color:0xffffff});
 const joint=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;};
 const ell=(p,m,x,y,z,sx,sy,sz)=>{const o=new T.Mesh(ellGeo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o;};
 const limb=[],ears=[],eyes=[];
 const eye=(p,x,y,z,ry=0)=>{const e=joint(p,x,y,z);e.rotation.y=ry;ell(e,dark,0,0,0,.030,.045,.025);ell(e,shine,-.009,.014,.02,.009,.010,.006);eyes.push(e);};
 const shadow=new T.Mesh(new T.CircleGeometry(.35,20),new T.MeshBasicMaterial({color:0x434e7b,transparent:true,opacity:.16,depthWrite:false}));shadow.rotation.x=-PI/2;shadow.position.y=.018;shadow.scale.set(1,1.2,1);root.add(shadow);
 let body,head,tail;
 if(species==='penguin'){
  body=joint(rig,0,.43,0);ell(body,dark,0,0,0,.24,.34,.22);ell(body,white,0,-.02,.135,.18,.263,.127);
  head=joint(rig,0,.735,.024);ell(head,dark,0,0,0,.212,.192,.185);
  for(const side of [-1,1]){ell(head,white,side*.086,-.024,.129,.113,.132,.053);eye(head,side*.092,.027,.178,side*.15);
   const wing=joint(body,side*.215,.11,-.005);wing.rotation.z=side*.22;ell(wing,dark,0,-.116,0,.069,.185,.079);limb.push(wing);
   const foot=joint(rig,side*.105,.084,.03);ell(foot,orange,0,-.035,.055,.088,.048,.135);limb.push(foot);
  }
  const bill=ell(head,orange,0,-.055,.205,.064,.044,.081);bill.rotation.x=.2;
  // little knitted-style mint scarf and knot
  const scarf=new T.Mesh(new T.TorusGeometry(.17,.032,7,20),mint);scarf.rotation.x=PI/2;scarf.position.set(0,.58,.014);rig.add(scarf);ell(rig,mint,.095,.50,.17,.058,.108,.035);
 }else if(species==='reindeer'){
  body=joint(rig,0,.405,0);ell(body,brown,0,0,-.05,.20,.20,.32);ell(body,tan,0,.015,.17,.17,.196,.15);
  head=joint(rig,0,.68,.265);ell(head,brown,0,0,0,.186,.168,.18);ell(head,tan,0,-.065,.132,.142,.108,.112);ell(head,dark,0,-.048,.224,.051,.040,.037);
  for(const side of [-1,1]){
   const ear=joint(head,side*.15,.105,-.005);ear.rotation.z=-side*.52;ell(ear,brown,0,.063,0,.069,.099,.041);ell(ear,tan,0,.063,.028,.043,.071,.015);ears.push(ear);
   eye(head,side*.128,.028,.13,side*.40);
   const a=joint(head,side*.10,.135,-.055);a.rotation.z=-side*.18;ell(a,antler,0,.075,0,.028,.103,.027);
   const branch=ell(a,antler,-side*.035,.124,.005,.022,.070,.023);branch.rotation.z=side*.66;
   for(const front of [true,false]){const leg=joint(rig,side*.125,.326,front?.17:-.245);ell(leg,brown,0,-.123,0,.057,.159,.060);ell(leg,dark,0,-.273,.014,.067,.055,.073);limb.push(leg);}
  }
  tail=joint(body,0,.065,-.334);ell(tail,tan,0,.012,-.052,.09,.08,.11);
  const collar=new T.Mesh(new T.TorusGeometry(.141,.026,7,20),mint);collar.rotation.x=PI/2;collar.position.set(0,.524,.205);rig.add(collar);ell(rig,gold,0,.482,.345,.033,.039,.026);
 }else{
  body=joint(rig,0,.31,-.06);ell(body,white,0,.006,-.03,.235,.255,.296);ell(body,gray,0,-.065,-.02,.185,.14,.245);
  head=joint(rig,0,.57,.19);ell(head,white,0,0,0,.208,.185,.19);ell(head,white,0,-.057,.134,.135,.093,.11);ell(head,pink,0,-.033,.218,.035,.026,.022);
  for(const side of [-1,1]){
   const ear=joint(head,side*.098,.119,-.035);ear.rotation.z=-side*.16;ell(ear,white,0,.135,0,.065,.185,.049);ell(ear,pink,0,.135,.038,.036,.136,.014);ears.push(ear);
   eye(head,side*.135,.026,.139,side*.40);
   const front=joint(rig,side*.125,.238,.14);ell(front,white,0,-.094,0,.075,.13,.085);ell(front,gray,0,-.19,.039,.078,.044,.105);limb.push(front);
   const back=joint(rig,side*.157,.198,-.23);ell(back,white,0,-.045,0,.102,.112,.112);ell(back,gray,0,-.15,.07,.094,.049,.144);limb.push(back);
  }
  tail=joint(body,0,.01,-.28);ell(tail,white,0,0,-.023,.108,.10,.106);
  const bow=joint(rig,0,.40,.30);ell(bow,mint,-.053,0,0,.062,.044,.021);ell(bow,mint,.053,0,0,.062,.044,.021);ell(bow,gold,0,0,.013,.031,.03,.025);
 }
 // Normalize all standing models to the same roughly 0.91 m visual scale.
 const box=new T.Box3().setFromObject(rig),h=box.max.y-box.min.y,k=.91/h;
 const model=joint(root,0,-box.min.y*k,0);root.remove(rig);model.add(rig);rig.scale.setScalar(k);
 const baseY=model.position.y;
 function pose(time,speed,rest=0,play=0,phase=0,air=0,hopVelocity=0){
  const stride=clamp(speed/8,0,1),step=phase||time*12,up=clamp(hopVelocity/3,-1,1);
  model.position.y=baseY+air;model.rotation.set(0,0,0);rig.scale.set(k,k*(1-.05*rest),k);
  head.rotation.set(.04*Math.sin(time*2)-.08*rest,.05*Math.sin(time*1.5)*(1-stride),0);
  limb.forEach(l=>l.rotation.set(0,0,0));ears.forEach((e,i)=>e.rotation.z=(i===0?1:-1)*(.20+.05*Math.sin(time*2.2+i)));
  if(species==='penguin'){
   model.position.y+=air>0?0:.022*Math.abs(Math.sin(step))*stride-.045*rest;
   model.rotation.z=Math.sin(step)*.13*stride;
   limb[0].rotation.z=-.22-.10*Math.sin(step)*stride;limb[2].rotation.z=.22+.10*Math.sin(step)*stride;
   limb[1].rotation.x=.45*Math.sin(step)*stride;limb[3].rotation.x=-.45*Math.sin(step)*stride;
   if(air>0){limb[0].rotation.z=-.95;limb[2].rotation.z=.95;limb[1].rotation.x=-.32;limb[3].rotation.x=-.32;model.rotation.z=0;}
  }else if(species==='reindeer'){
   model.position.y+=air>0?0:.04*Math.abs(Math.sin(step))*stride-.06*rest;
   limb.forEach((l,i)=>l.rotation.x=(i===0||i===3?1:-1)*Math.sin(step)*.67*stride+.21*rest);
   if(tail)tail.rotation.y=.22*Math.sin(time*6)*stride;
   if(air>0){limb.forEach((l,i)=>l.rotation.x=i%2===0?-.55:.72);head.rotation.x=-.13*up;}
  }else{
   const bounce=Math.abs(Math.sin(step*.63));
   model.position.y+=air>0?0:bounce*.13*stride-.052*rest;
   model.rotation.x=(air>0?-.12*up:.16*Math.cos(step*.63)*stride);
   limb.forEach((l,i)=>l.rotation.x=(i%2===0?-.65:.8)*bounce*stride+.16*rest);
   if(air>0)limb.forEach((l,i)=>l.rotation.x=i%2===0?-.6:.75);
   ears.forEach((e,i)=>e.rotation.x=.10*Math.sin(step*.63)*stride-.12*up);
  }
  if(play&&!air){head.rotation.y+=.25*Math.sin(time*3.4);model.rotation.z+=.045*Math.sin(time*7);}
  if(air>0)rig.scale.y=k*(1+.035*up);
  const blink=(time+1.13)%4.7;eyes.forEach(e=>e.scale.y=blink>4.51?clamp(Math.abs(blink-4.60)/.09,.11,1):1);
 }
 return {root,rig:model,pose};
}
