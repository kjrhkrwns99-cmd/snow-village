// Generated in Blender by tools/winter_friends.py. Coordinates are local to each joint.
import fox from './pet-models/fox.mjs?v=soft5';
import penguin from './pet-models/penguin.mjs?v=soft5';
import reindeer from './pet-models/reindeer.mjs?v=soft5';
import rabbit from './pet-models/rabbit.mjs?v=soft5';
const assets={fox,penguin,reindeer,rabbit};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const ints=s=>new Int16Array(bytes(s).buffer);
const uints=s=>new Uint16Array(bytes(s).buffer);

// Preserve the painted cheek and fur gradients as the village cycles through dusk.
function paintedMaterial(T,kind){
 if(kind==='shine')return new T.MeshBasicMaterial({vertexColors:true});
 const roughness={coat:.83,knit:.91,nose:.39,glass:.24}[kind];
 const mat=new T.MeshStandardMaterial({roughness,vertexColors:true});
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <tonemapping_fragment>',`
   float edge=pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),3.0);
   gl_FragColor.rgb=gl_FragColor.rgb*.90 + diffuseColor.rgb*(.16+.20*edge);
   #include <tonemapping_fragment>
  `);
 };
 return mat;
}
export function makeBlenderPet(T,species){
 const root=new T.Group();root.name='sv-blender-pet-'+species;
 const pivots=new Map(),mats=new Map();
 function build(d){
  const g=new T.Group();g.name=d.name;g.position.set(...d.at);pivots.set(d.name,g);
  for(const m of d.meshes){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(ints(m.p),x=>x/4096),3));
   geo.setAttribute('normal',new T.BufferAttribute(new Int8Array(bytes(m.n).buffer),3,true));
   geo.setAttribute('color',new T.BufferAttribute(bytes(m.vc),3,true));
   geo.setIndex(new T.BufferAttribute(uints(m.i),1));
   geo.computeBoundingSphere();
   if(!mats.has(m.kind))mats.set(m.kind,paintedMaterial(T,m.kind));
   const pm=new T.Mesh(geo,mats.get(m.kind));pm.castShadow=true;pm.receiveShadow=true;g.add(pm);
  }
  for(const c of d.children)g.add(build(c));
  return g;
 }
 const mesh=build(assets[species]);root.add(mesh);root.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(mesh),k=1.01/(b.max.y-b.min.y);
 const ground=new T.Group();root.remove(mesh);ground.add(mesh);root.add(ground);
 mesh.scale.setScalar(k);const base=-b.min.y*k;ground.position.y=base;
 const shadow=new T.Mesh(new T.CircleGeometry(.35,24),new T.MeshBasicMaterial({color:0x434e7b,transparent:true,opacity:.26,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.018;shadow.scale.set(1,1.2,1);root.add(shadow);
 const part=n=>pivots.get(n),head=part('head'),body=part('body'),tail=part('tail');
 const eyes=['eye-1','eye1'].map(part).filter(Boolean),ears=['ear-1','ear1'].map(part).filter(Boolean);
 const limbs=['front-1','front1','back-1','back1'].map(part).filter(Boolean);
 const wings=['wing-1','wing1'].map(part).filter(Boolean),feet=['foot-1','foot1'].map(part).filter(Boolean);
 function pose(time,speed,rest=0,play=0,phase=0,air=0,hopVelocity=0){
  const stride=clamp(speed/8,0,1),step=phase||time*12,up=clamp(hopVelocity/3,-1,1);
  ground.position.y=base+air;ground.rotation.set(0,0,0);
  mesh.scale.set(k,k*(1-.04*rest),k);
  head.rotation.set(.035*Math.sin(time*2)-.075*rest,.075*Math.sin(time*1.5)*(1-stride),0);
  if(body)body.rotation.z=.018*Math.sin(step)*stride;
  if(tail)tail.rotation.set(0,.18*Math.sin(time*(stride?6:2))*Math.max(.35,stride),0);
  for(const l of [...limbs,...wings,...feet])l.rotation.set(0,0,0);
  ears.forEach((e,i)=>e.rotation.z=(i===0?1:-1)*(.036*Math.sin(time*2.2+i)));
  if(species==='penguin'){
   ground.position.y+=air>0?0:.023*Math.abs(Math.sin(step))*stride-.04*rest;
   ground.rotation.z=air>0?0:Math.sin(step)*.12*stride;
   wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(air>0?.9:.15+.13*Math.sin(step)*stride));
   feet.forEach((f,i)=>f.rotation.x=air>0?-.35:(i?1:-1)*.44*Math.sin(step)*stride);
  }else if(species==='rabbit'){
   const bounce=Math.abs(Math.sin(step*.63));
   ground.position.y+=air>0?0:bounce*.11*stride-.048*rest;
   ground.rotation.x=air>0?-.12*up:.13*Math.cos(step*.63)*stride;
   limbs.forEach((l,i)=>l.rotation.x=air>0?(i<2?-.6:.65):(i<2?-.65:.8)*bounce*stride+.14*rest);
   ears.forEach(e=>e.rotation.x=.10*Math.sin(step*.63)*stride-.12*up);
  }else{
   ground.position.y+=air>0?0:.039*Math.abs(Math.sin(step))*stride-.05*rest;
   limbs.forEach((l,i)=>l.rotation.x=air>0?(i<2?-.48:.65):(i===0||i===3?1:-1)*Math.sin(step)*.62*stride+(i<2?-.19:.24)*rest);
   if(tail&&air>0)tail.rotation.x=-.20*up;
  }
  if(air>0){head.rotation.x=-.10*up;mesh.scale.y=k*(1+.035*up);}
  if(play&&!air){head.rotation.y+=.24*Math.sin(time*3.4);ground.rotation.z+=.04*Math.sin(time*7);}
  const blink=(time+1.13)%4.7;eyes.forEach(e=>e.scale.y=blink>4.51?clamp(Math.abs(blink-4.60)/.09,.11,1):1);
 }
 return {root,rig:ground,pose};
}
