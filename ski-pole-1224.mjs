// Hand-mounted ski poles and a smooth push-off pose. No physics or reward changes.
export function createSkiPolePose(T,winterGear=null){
 const shaft=new T.MeshStandardMaterial({color:0xb9d8ec,roughness:.26,metalness:.55});
 const gripMat=new T.MeshStandardMaterial({color:0x26394d,roughness:.85});
 const basket=new T.MeshStandardMaterial({color:0xd5ab68,roughness:.5,metalness:.2});
 const accent=new T.MeshStandardMaterial({color:0x81e4ed,roughness:.48});
 const geo={rod:new T.CylinderGeometry(.028,.044,1.57,10),handle:new T.CylinderGeometry(.071,.064,.28,10),cap:new T.CylinderGeometry(.078,.078,.045,10),ring:new T.TorusGeometry(.138,.025,7,16),spoke:new T.BoxGeometry(.22,.035,.035),tip:new T.ConeGeometry(.035,.15,8)};
 const clamp=T.MathUtils.clamp;
 const q=new T.Quaternion(),axis=new T.Euler(0,0,0,'XYZ');
 function mesh(root,geometry,material,y){const m=new T.Mesh(geometry,material);m.position.y=y;root.add(m);return m}
 function build(g){
  const d=g.userData,o=d.outfit,story=d.story;
  if(!story||story.arms.length!==2)return null;
  const raw=o.grip||[.24,-.45,.055];
  const pair=story.arms.map((arm,i)=>{
   const side=i===0?-1:1,root=new T.Group();root.name='ski-hand-pole';root.position.set(side*Math.abs(raw[0]),raw[1],raw[2]);arm.add(root);
   if(winterGear){root.add(winterGear.build('pole'));}else{mesh(root,geo.rod,shaft,-.925);mesh(root,geo.handle,gripMat,.015);mesh(root,geo.cap,accent,.172);
   const ring=mesh(root,geo.ring,basket,-1.55);ring.rotation.x=Math.PI/2;
   mesh(root,geo.spoke,basket,-1.55);const cross=mesh(root,geo.spoke,basket,-1.55);cross.rotation.y=Math.PI/2;
   const tip=mesh(root,geo.tip,shaft,-1.78);tip.rotation.z=Math.PI;}
   // Snowfolk mittens are higher than Santa's and use longer shafts.
   root.scale.setScalar(winterGear?(o.kind===2?1.06:o.kind===1?.63:.60):(o.kind===2?1.13:o.kind===1?.94:.85));
   return {arm,root,side};
  });
  return d.skiPoles={pair,blend:0,previousT:null,hiddenHand:null};
 }
 function restore(d){
  const p=d.skiPoles;if(!p)return;
  p.pair.forEach(({root})=>root.visible=false);p.blend=0;p.previousT=null;
  if(p.hiddenHand){p.hiddenHand.visible=true;p.hiddenHand=null;}
 }
 function apply(pl,t,{active,boost=0,brake=0,pitch=0}={}){
  const g=pl.g,d=g?.userData;if(!d)return;
  if(!active){restore(d);return;}
  const p=d.skiPoles||build(g);if(!p)return;
  const dt=p.previousT===null?.05:clamp(t-p.previousT,0,.1);p.previousT=t;
  p.blend+=(clamp(boost,0,1)-p.blend)*(1-Math.exp(-dt*12));
  const u=p.blend,snow=d.outfit.kind===2;
  d.b.rotation.x=-pitch+.18+.20*u-(brake*.13);
  d.story.legs.forEach((leg,i)=>{leg.rotation.x=-.14-.17*u+i*.006;});
  for(const {arm,root,side} of p.pair){
   if(snow){arm.rotation.set(-.14+.16*u,side*(-.24+.95*u),side*(.05+.13*u));}
   else{arm.rotation.set(-.43+1.16*u,side*.045,side*(.14+.10*u));}
   // Desired shaft axis in body coordinates. Counter-rotate with the same
   // joint so the grip stays fixed to the mitten while the tip trails back.
   axis.set(.32+.72*u,0,-side*.14,'XYZ');q.setFromEuler(axis);
   root.quaternion.copy(arm.quaternion).invert().multiply(q);
   root.visible=true;
  }
  const staff=d.rewardMeshes?.hand;
  if(p.hiddenHand!==staff&&p.hiddenHand){p.hiddenHand.visible=true;p.hiddenHand=null;}
  if(staff?.visible){staff.visible=false;p.hiddenHand=staff;}
 }
 return {apply};
}
