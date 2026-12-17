const PI=Math.PI;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const norm=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function makeRideDragCamera(T){
 let type='',pan=0,pitch=0,aimPeer=null;
 const eye=new T.Vector3(),focus=new T.Vector3();
 function sync(next){
  if(type===next)return;
  type=next;pan=pitch=0;aimPeer=null;
 }
 function drag(next,dx,dy){
  sync(next);
  pan=norm(pan-dx*.006);
  pitch=clamp(pitch+dy*.0055,next==='camp'?-.30:-.23,next==='camp'?.65:next==='carousel'?.38:.56);
 }
 function pose({mode,cam,me,players,groundY,campX=-42,campZ=28}){
  sync(mode);
  const carousel=mode==='carousel',train=mode==='train',mobile=cam.aspect<.82;
  if(carousel||train){
   // A full orbit in passenger-relative coordinates; moving the ride cannot overwrite the angle.
   const yaw=me.ry+.80+pan,dx=Math.sin(yaw),dz=Math.cos(yaw);
   let reach=(mobile?9.4:8.1)*Math.cos(pitch);
   if(carousel){
    // Pass in front of the carousel's central post instead of letting it hide the rider.
    const px=52-me.x,pz=44-me.z,along=px*dx+pz*dz,lateral=Math.abs(px*dz-pz*dx);
    if(along>2.8&&along<reach+1&&lateral<.80){
     const keep=clamp((.80-lateral)/.43,0,1);
     reach+=(Math.max(2.8,Math.min(reach,along-.72))-reach)*keep;
    }
   }
   const x=me.x+dx*reach,z=me.z+dz*reach;
   const low=Math.max((groundY?.(x,z)||0)+1.25,me.y+1.75);
   let y=Math.max(low,me.y+3.45+Math.sin(pitch)*reach);
   if(carousel)y=Math.min(8.50,y);
   eye.set(x,y,z);focus.set(me.x,me.y+1.55,me.z);
   cam.position.copy(eye);cam.lookAt(focus);
   return;
  }
  const cx=carousel?52:campX,cz=carousel?44:campZ;
  const yaw=(train?me.ry+PI*.77:Math.atan2(me.x-cx,me.z-cz))+pan;
  let tx=me.x,tz=me.z,ty=me.y+(carousel?1.32:1.63);
  if(!carousel&&!train){tx+=(cx-tx)*.16;tz+=(cz-tz)*.16;}
  // During a deliberate look to the side, favor a visible close companion without snapping to a new camera.
  if(Math.abs(pan)>.28&&players){
   let best=null,bestD=mode==='camp'?12:9;
   for(const peer of players.values()){
    const dx=peer.x-me.x,dz=peer.z-me.z,d=Math.hypot(dx,dz);
    if(!peer.g?.visible||peer.sled||!Number.isFinite(d)||Math.abs(peer.y-me.y)>4.5||d>=bestD)continue;
    // Forward projection from avatar to side of the current viewing axis.
    const side=dx*Math.cos(yaw)-dz*Math.sin(yaw);
    if(side*pan>-.35){bestD=d;best=peer;}
   }
   aimPeer=best;
  }else aimPeer=null;
  if(aimPeer){
   const blend=.24*clamp((Math.abs(pan)-.28)/.55,0,1);
   tx+=(aimPeer.x-tx)*blend;tz+=(aimPeer.z-tz)*blend;ty+=(aimPeer.y-me.y)*blend;
  }
  const radius=(carousel?11.6:train?(mobile?13.8:12.0):(mobile?13.4:11.7))*Math.cos(pitch*.7);
  const x=me.x+Math.sin(yaw)*radius,z=me.z+Math.cos(yaw)*radius;
  const y=Math.max((groundY?.(x,z)||0)+1.25,me.y+(carousel?3.20:train?3.05:4.65)+Math.sin(pitch)*radius*.59);
  eye.set(x,y,z);focus.set(tx,ty,tz);
  cam.position.copy(eye);cam.lookAt(focus);
 }
 return {sync,drag,pose,offset:()=>[pan,pitch]};
}
