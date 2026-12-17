// Snow Village • Classic Christmas at the moonlit station
// Seasonal scenery only. No overlaps with the cabin or the boarding strip.
// Source art: Kenney Holiday Kit, CC0; see Holiday-Kit-LICENSE.txt.
import {holiday} from './kit.mjs';
let shared;
export function putHoliday(T, g, gl) {
 if (!shared) shared=buildMemories(T);
 const art=shared.clone(); art.name='starlight-holiday-kit';
 g.add(art);
 for(const [x,y,z,size] of [[0,10.6,.05,4.7],[-5.28,6.63,2.16,2.6],[5.28,6.63,2.16,2.6]]){
  const bloom=gl(0xffb449,size,.53);bloom.position.set(x,y,z);g.add(bloom);
 }
}
function buildMemories(T){
 const P=[],N=[],C=[],I=[],V=new T.Vector3(),Q=new T.Object3D(),M=new T.Matrix3();
 const cube=new T.BoxGeometry(1,1,1),bulb=new T.SphereGeometry(1,7,5),diamond=new T.OctahedronGeometry(1,0);
 const snow=0xfff8ff,leaf=0x17664d,mint=0x379474,gold=0xffbd54,cream=0xffedb3,berry=0xd82043,wine=0x811439;
 function put(shape,tint,x,y,z,w,h,d,roll=0,turn=0){
  Q.position.set(x,y,z);Q.rotation.set(0,turn,roll);Q.scale.set(w,h,d);Q.updateMatrix();M.getNormalMatrix(Q.matrix);
  const offset=P.length/3,geo=shape.attributes,rgb=new T.Color(tint);
  for(let i=0;i<geo.position.count;i++){
   V.fromBufferAttribute(geo.position,i).applyMatrix4(Q.matrix);P.push(V.x,V.y,V.z);
   V.fromBufferAttribute(geo.normal,i).applyMatrix3(M).normalize();N.push(V.x,V.y,V.z);
   if(geo.color)V.fromBufferAttribute(geo.color,i);else V.set(rgb.r,rgb.g,rgb.b);
   C.push(V.x,V.y,V.z);
  }
  for(let j=0;j<(shape.index?.count||geo.position.count);j++)I.push(offset+(shape.index?shape.index.getX(j):j));
 }
 const models={};
 function prop(name,x,y,z,scale,turn){
  if(!models[name]){
   const [n,b64]=holiday[name],u8=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),a=new DataView(u8.buffer);
   const p=[],normal=[],c=[],idx=[];
   for(let i=0;i<n;i++)for(let j=0;j<3;j++){
    p.push(a.getInt16(i*12+j*2,true)/1e4);normal.push(a.getInt8(i*12+j+6)/127);c.push(a.getUint8(i*12+j+9)/255);
   }
   for(let i=n*12;i<a.byteLength;i+=2)idx.push(a.getUint16(i,true));
   const geo=new T.BufferGeometry();
   for(const [key,values] of Object.entries({position:p,normal,color:c}))geo.setAttribute(key,new T.Float32BufferAttribute(values,3));
   geo.setIndex(idx);models[name]=geo;
  }
  put(models[name],0xffffff,x,y,z,scale,scale,scale,0,turn);
 }
 const box=(...args)=>put(cube,...args),round=(...args)=>put(bulb,...args);
 function bow(x,y,z,s){
  for(const k of [-1,1]){
   box(berry,x+k*.25*s,y-.42*s,z-.01*s,.32*s,.78*s,.13*s,k*.46);
   round(wine,x+k*.37*s,y+.04*s,z+.02*s,.46*s,.34*s,.18*s,k*.27);
   round(berry,x+k*.37*s,y+.08*s,z+.13*s,.46*s,.30*s,.19*s,k*.27);
  }
  round(gold,x,y,z+.25*s,.22*s,.23*s,.21*s);
 }
 function star(x,y,z,r){
  const core=P.length/3;
  for(let i=0;i<=10;i++){
   const rad=i===10?0:(i%2?.5:1)*r,t=i*Math.PI/5;
   P.push(x+rad*Math.sin(t),y+rad*Math.cos(t),z+(i===10?r*.46:0));N.push(Math.sin(t)*.48,Math.cos(t)*.4,.86);C.push(1,i===10?.98:.73,i===10?.75:.18);
   if(i!==10)I.push(core+(i+1)%10,core+i,core+10);
  }
 }
 // The entrance carpet points to the boarding strip; decorative parcels
 // and the mascots stand outside the 4.8 m clear aisle in the center.
 box(wine,0,.324,4.4,4.56,.023,2.86);
 for(const k of [-1,1]){
  box(gold,k*2.16,.342,4.4,.074,.018,2.86);
  for(let n=0;n<=4;n++)box(cream,k*1.91,.342,3.4+n*.52,.15,.018,.15,0,.785);
  prop('tree-decorated',k*5.28,.312,1.51,2.74,-k*.24);
  star(k*5.28,6.58,1.73,.47);
  // Tiny clusters on the post tops, just behind the existing lamps.
  round(leaf,k*5.36,8.03,-.53,.83,.77,.5);
  for(let i=0;i<9;i++){
   const a=i*Math.PI*2/9;
   round(i%2?mint:leaf,k*5.36+.63*Math.sin(a),8.03+.63*Math.cos(a),-.28,.34,.37,.38);
  }
  bow(k*5.36,7.96,.12,.85);
  // Gift ribbons sit below the mascots, not in front of the nameplate.
  const x=k*2.84,z=5.01;
  box(k<0?mint:berry,x,.74,z,.84,.82,.72);box(k<0?leaf:wine,x,1.09,z,.91,.21,.79);
  box(cream,x,.77,z,.17,.92,.8);box(gold,x,1.213,z,.95,.053,.14);
  bow(x,1.28,z+.02,.48);
  round(snow,k*3.99,.354,4.68,1.26,.125,1.06);
 }
 prop('sled',-3.97,.405,4.38,1.88,.67);
 prop('snowman-hat',-4.04,.894,4.23,1.94,.31);
 prop('reindeer',4.08,.405,4.36,2.34,-.48);
 // Mirrored garland arcs, graduated lights and a ridge-star crest.
 for(let j=-12;j<=12;j++){
  const t=j/12,x=5.5*t,y=9.07+1.37*(1-Math.abs(t))**2;
  round(j%2?leaf:mint,x,y,-.47,.44,.35,.39);
  round(snow,x,y+.27,-.46,.45,.18,.37);
  round([gold,berry,cream][Math.abs(j)%3],x,y-.11,-.02,.133,.15,.133);
  if(j%3===0)put(diamond,cream,x,y-.34,-.058,.077,.158,.077);
 }
 star(0,10.55,.02,1.03);star(-1.75,10.42,-.08,.32);star(1.75,10.42,-.08,.32);
 bow(0,9.63,.04,1.04);
 const baked=new T.BufferGeometry();
 for(const [key,values] of Object.entries({position:P,normal:N,color:C}))baked.setAttribute(key,new T.Float32BufferAttribute(values,3));
 baked.setIndex(I);baked.computeBoundingSphere();
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x100305});
 return new T.Mesh(baked,mat);
}
