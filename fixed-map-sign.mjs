// World-space plaques. Keep text on the face of actual wood, not camera-facing sprites.
export function fixedMapSign(T,txt,o,texture){
 const g=new T.Group();g.name='map-sign:'+txt;g.rotation.y=o.yaw||0;
 const {map,W,H}=texture(txt,o),h=o.h||1.6,w=o.width||Math.min(12,Math.max(3,h*W/H));
 const depth=o.depth||.23;
 const body=new T.Mesh(new T.BoxGeometry(w+.10,h+.09,depth),new T.MeshBasicMaterial({color:o.wood||0x433045}));
 body.name='sign-board';g.add(body);
 const geo=new T.PlaneGeometry(w,h);
 const backText=txt.replace(/[←→]/g,c=>c==='←'?'→':'←');
 for(const side of o.frontOnly?[1]:[1,-1]){
  const front=side===1,faceText=front?txt:backText;
  const face=new T.Mesh(geo,new T.MeshBasicMaterial({map:front||backText===txt?map:texture(backText,o).map,alphaTest:.36,depthTest:true,depthWrite:true,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
  face.name=front?'sign-front':'sign-back';face.rotation.y=front?0:Math.PI;
  face.position.z=side*(depth*.5+.019);face.userData.signText=faceText;g.add(face);
 }
 if(o.post>h/2){
  const m=new T.MeshBasicMaterial({color:o.wood||0x513d51}),bottom=-o.post,top=-h*.46,len=top-bottom;
  for(const x of [-w*.25,w*.25]){
   const p=new T.Mesh(new T.BoxGeometry(.21,len,.22),m);p.position.set(x,bottom+len*.5,0);p.name='sign-post';g.add(p);
  }
 }
 g.userData={...g.userData,fixedSign:true,signText:txt,width:w,height:h};
 return g;
}
