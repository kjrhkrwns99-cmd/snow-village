// Blender evaluated meshes: position, split normals, and material-batched indices.
// No GLTF loader or repeated geometry decoding on mobile.
function typed(b64,Type){const raw=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));return new Type(raw.buffer)}
export function makeWinterGear(T,data){
 const materials={},geometries={};
 for(const [k,m] of Object.entries(data.materials))materials[k]=new T.MeshPhongMaterial({color:m.color,shininess:Math.max(10,100*(1-m.roughness)),specular:m.metalness>.2?0xaebcc9:0x404b57});
 const themed=[['#ad7044','#6d412e','#be616b'],['#98623d','#553827','#77955f'],['#80b7bd','#436d82','#e1f1f4'],['#ad7044','#6d412e','#d57596']];
 const sledColors=themed.map(row=>Object.fromEntries(['wood','wood_dark','cushion'].map((k,i)=>[k,(()=>{const m=materials[k].clone();m.color.set(row[i]);return m})()])));
 for(const [key,parts] of Object.entries(data.models))geometries[key]=parts.map(a=>{
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(typed(a.p,Float32Array),3));geo.setAttribute('normal',new T.BufferAttribute(typed(a.n,Float32Array),3));geo.setIndex(new T.BufferAttribute(typed(a.i,Uint16Array),1));geo.computeBoundingSphere();return {geo,mat:a.mat};
 });
 function build(key,kind=0){const g=new T.Group();g.name='blender-'+key;for(const a of geometries[key]||[]){const mat=key==='sled'?sledColors[kind]?.[a.mat]||materials[a.mat]:materials[a.mat];g.add(new T.Mesh(a.geo,mat))}return g;}
 return {build,geometries};
}
export function createWinterStance(T){
 const clamp=T.MathUtils.clamp,inv=new T.Matrix4(),tmp=new T.Vector3(),point=new T.Vector3(),q=new T.Quaternion(),target=new T.Vector3(),rest=new T.Vector3(),dir=new T.Vector3();
 function footAnchor(leg){
  leg.updateWorldMatrix(true,true);const b=new T.Box3(),relative=new T.Matrix4(),baseInv=leg.matrixWorld.clone().invert();
  leg.traverse(o=>{if(!o.isMesh)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();relative.multiplyMatrices(baseInv,o.matrixWorld);b.union(o.geometry.boundingBox.clone().applyMatrix4(relative))});
  if(!Number.isFinite(b.min.y))return new T.Vector3(0,-.42,0);
  return new T.Vector3((b.min.x+b.max.x)*.5,b.min.y+.013,(b.min.z+b.max.z)*.5);
 }
 function setup(g){
  const d=g.userData,story=d.story;
  if(!story)return null;
  return d.winterStance={legs:story.legs.map(leg=>({leg,base:leg.position.clone(),sole:footAnchor(leg)})),arms:story.arms.map(arm=>({arm,base:arm.position.clone()})),hiddenHand:null,active:false,boost:0,t:null};
 }
 function release(d){
  const s=d.winterStance;if(!s||!s.active)return;
  for(const {leg,base} of s.legs)leg.position.copy(base);
  for(const {arm,base} of s.arms)arm.position.copy(base);
  if(s.hiddenHand){s.hiddenHand.visible=true;s.hiddenHand=null;}
  s.active=false;s.boost=0;s.t=null;
 }
 function alignFoot(item,x,y,z,body){
  const {leg,sole}=item;
  body.updateMatrix();inv.copy(body.matrix).invert();target.set(x,y,z).applyMatrix4(inv);
  tmp.copy(sole).applyQuaternion(leg.quaternion);
  leg.position.copy(target).sub(tmp);
 }
 function alignGrip(item,grip,x,y,z,body){
  const {arm,base}=item;
  body.updateMatrix();inv.copy(body.matrix).invert();point.set(x,y,z).applyMatrix4(inv);
  dir.copy(point).sub(base);if(dir.lengthSq()<.00001)return;
  rest.set(...grip);if(rest.lengthSq()<.00001)return;
  q.setFromUnitVectors(rest.clone().normalize(),dir.clone().normalize());arm.quaternion.copy(q);
  // Exact mitten-to-grip connection; adjust shoulder only by the reach residual.
  tmp.copy(rest).applyQuaternion(q);arm.position.copy(point).sub(tmp);
 }
 function apply(pl,t,{active,gear,boost=0,pitch=0,bank=0,brake=0}={}){
  const d=pl.g?.userData;if(!d?.story)return;
  if(!active){release(d);return;}
  const p=d.winterStance||setup(pl.g);if(!p)return;p.active=true;
  for(const {leg,base} of p.legs)leg.position.copy(base);
  for(const {arm,base} of p.arms)arm.position.copy(base);
  const dt=p.t===null?.05:clamp(t-p.t,0,.1);p.t=t;p.boost+=(clamp(boost,0,1)-p.boost)*(1-Math.exp(-dt*10));const u=p.boost,b=d.b,snow=d.outfit.kind===2;
  if(gear===1){
   // Ski-pole animation has already set the body and arm rotations.
   b.position.y=snow?.18:.16-.04*u;
   p.legs.forEach(({leg},i)=>{leg.rotation.set(-.03-.10*u,0,0);alignFoot(p.legs[i],i===0?-.245:.245,.222,.06,b)});
  }else if(gear===2){
   b.position.y=snow?.18:.15-.055*u;
   b.rotation.set(-pitch+.10+.15*u,Math.PI/2,clamp(-bank*.45,-.16,.16));
   p.legs.forEach(({leg},i)=>{leg.rotation.set(-.12-.08*u,(i===0?.09:-.09),0);alignFoot(p.legs[i],.02,.215,i===0?.28:-.28,b)});
   p.arms.forEach(({arm},i)=>arm.rotation.set(i===0?-.21:.11,0,(i===0?-1:1)*(.53+.19*u)));
  }else if(gear===0){
   b.position.y=snow?.70:.30;
   b.rotation.set(-pitch+.07+.16*u,0,clamp(-bank*.18,-.09,.09));
   p.legs.forEach(({leg},i)=>{leg.rotation.set(-1.19+.12*brake,0,0);alignFoot(p.legs[i],i===0?-.25:.25,.54,.48,b)});
   const grip=d.outfit.grip||[.24,-.45,.055];
   p.arms.forEach((a,i)=>alignGrip(a,[i===0?-Math.abs(grip[0]):Math.abs(grip[0]),grip[1],grip[2]],i===0?-.589:.589,1.30,.30,b));
  }
  if(gear===0){
   const staff=d.rewardMeshes?.hand;if(p.hiddenHand&&p.hiddenHand!==staff){p.hiddenHand.visible=true;p.hiddenHand=null;}
   if(staff?.visible){staff.visible=false;p.hiddenHand=staff;}
  }else if(p.hiddenHand){p.hiddenHand.visible=true;p.hiddenHand=null;}
 }
 return {apply,release};
}
