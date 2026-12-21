export const freshPeer=(peer,now)=>Number.isFinite(peer?.ts)&&now-peer.ts<=20000&&peer.ts<=now+300000;
export function peerPose(data){
 const {x,y,z,ry}=data??{};
 if(![x,y,z,ry].every(Number.isFinite)||Math.abs(x)>10000||Math.abs(z)>10000||Math.abs(y)>5000)return null;
 return {x,y,z,ry:Math.atan2(Math.sin(ry),Math.cos(ry))};
}
export function shouldRefreshPeer(peer,shot,now){
 if(!peer||!freshPeer({ts:peer.lastPresence},now)||!peer.g?.parent||!peer.g.visible)return true;
 if(![peer.tx,peer.tz].every(Number.isFinite)||peer.g.position&&!peer.g.position.toArray().every(Number.isFinite))return true;
 return Number.isFinite(shot?.x)&&Number.isFinite(shot?.z)&&Math.hypot(peer.tx-shot.x,peer.tz-shot.z)>10;
}
export function positionRemote(peer,pose,snap=false){
 if(!peer||!pose)return false;
 const bad=![peer.x,peer.y,peer.z,peer.ry].every(Number.isFinite);
 Object.assign(peer,{tx:pose.x,ty:pose.y,tz:pose.z,try:pose.ry});
 if(snap||bad||Math.hypot(peer.x-pose.x,peer.z-pose.z)>40){
  Object.assign(peer,{x:pose.x,y:pose.y,z:pose.z,ry:pose.ry});
 }
 return true;
}
export function recoverRemoteScene(peer,scene){
 const g=peer?.g;if(!g)return;
 if(!g.parent)scene.add(g);
 if(!g.visible)g.visible=true;
}
