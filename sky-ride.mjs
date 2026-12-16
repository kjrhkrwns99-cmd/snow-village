// Snow Village • Two seats per terminal. One transaction atomically allocates
// each seat; all clocks are absolute times in the room's server-time domain.
export const TRIP=30000, LEASE=18000, COUNTDOWN=2200, MAX_PAUSE=60000, MAX_WAIT=90000;
export const seats=r=>[r?.left,r?.right].filter(Boolean);
export const seatOf=(r,id)=>r?.left?.id===id?-1:r?.right?.id===id?1:0;
export function elapsed(r,now){
 if(!r?.go)return 0;
 return Math.max(0,now-r.go-(r.hold?Math.min(MAX_PAUSE,Math.max(0,now-r.hold)):0));
}
export function prune(raw,now){
 if(!raw||typeof raw!=='object'||typeof raw.token!=='string'||raw.token.length>100||!Number.isFinite(raw.created)||raw.created>now+5000||now-raw.created>MAX_WAIT+TRIP+2*MAX_PAUSE+5000)return null;
 if(raw.go!=null&&!Number.isFinite(raw.go)||raw.hold!=null&&!Number.isFinite(raw.hold))return null;
 if(raw.go!=null&&(raw.go<raw.created||raw.go>now+COUNTDOWN+5000))return null;
 if(raw.hold!=null&&(!raw.go||raw.hold<raw.go||raw.hold>now+5000))return null;
 const r={created:raw.created,token:raw.token,left:raw.left,right:raw.right};
 if(raw.go)r.go=raw.go;
 if(raw.hold)r.hold=raw.hold;
 if(!r.go&&now-r.created>=MAX_WAIT||r.go&&elapsed(r,now)>=TRIP)return null;
 if(r.hold&&now-r.hold>=MAX_PAUSE){r.go+=MAX_PAUSE;delete r.hold}
 for(const key of ['left','right']){
  const v=r[key];
  if(!v||typeof v.id!=='string'||!Number.isFinite(v.at)||v.at>now+5000||now-v.at>=LEASE||!v.id||v.id.length>90||typeof v.n!=='string'||!Number.isInteger(v.c)||v.c<0||v.c>3)delete r[key];
  else r[key]={id:v.id,at:v.at,n:v.n.slice(0,8),c:v.c,look:typeof v.look==='string'?v.look.slice(0,100):''};
 }
 if(r.left&&r.right&&r.left.id===r.right.id)return null;
 return r.left||r.right?r:null;
}
export function move(raw,now,{op,id,token,profile}){
 let r=prune(raw,now);
 // On arrival erase our own expired reservation, never a successor's.
 if(!r&&op==='leave'&&raw?.token===token&&seatOf(raw,id))return null;
 if(op==='claim'){
  if(!r)r={token,created:now};
  if(seatOf(r,id))return;
  if(r.go||r.right||!id)return;
  const key=r.left?'right':'left';
  r[key]={id,at:now,n:String(profile.n||'눈송이').slice(0,8),c:profile.c|0,look:String(profile.look||'').slice(0,100)};
  if(r.left&&r.right)r.go=now+COUNTDOWN;
  return r;
 }
 if(!r||r.token!==token||!seatOf(r,id))return;
 const key=r.left?.id===id?'left':'right';
 if(op==='leave'){
  delete r[key];
  if(r.left&&r.right&&r.left.id===r.right.id)return null;
 return r.left||r.right?r:null;
 }
 if(op==='solo'){
  if(r.go)return;
  return null;
 }
 if(op==='pause'){
  if(!r.go||now<r.go)return;
  if(r.hold){r.go+=now-r.hold;delete r.hold}else r.hold=now;
 }
 r[key]={...r[key],at:now};
 return r;
}
// Production transport. Metadata only; reuse authenticated room and its clock.
// No shared onDisconnect.remove(): it could drop the other seat, or a new trip.
export function firebaseRail({room,connected}){
 return {
  async transact(i,apply){
   if(!connected())throw Error('offline');
   const ref=room().child('gondolaDuoV1/'+i);
   // A once() subscription alone is released before the transaction callback;
   // the SDK can evict a passenger record, especially on leave and solo transfer.
   const keep=()=>{};ref.on('value',keep,()=>{});
   try{
    await ref.once('value');
    if(!connected())throw Error('offline');
    const result=await ref.transaction(apply,undefined,false);
    return {ok:result.committed,ride:result.snapshot.val()};
   }finally{ref.off('value',keep)}
  },
  watch(i,cb,lost){
   const ref=room().child('gondolaDuoV1/'+i),receive=s=>cb(s.val());
   ref.on('value',receive,lost);return ()=>ref.off('value',receive);
  }
 };
}
export function createDuo({transport,id,profile,now,changed,lost}){
 let active=null,serial=0,busy=false;
 function apply(r){
  const a=active;if(!a)return;
  if(!r||r.token!==a.ride.token||!seatOf(r,id)){
   const arrived=a.ride.go&&elapsed(a.ride,now())>=TRIP-1000;
   close(false);lost(!!arrived,a.station);return
  }
  a.ride=r;changed(r);
 }
 async function command(op,a=active){
  if(!a)return;
  const token=a.ride.token;
  return transport.transact(a.station,v=>move(v,now(),{op,id,token}));
 }
 function close(send=true){
  const a=active;active=null;serial++;busy=false;
  if(!a)return;
  clearInterval(a.timer);a.unwatch?.();
  if(send)command('leave',a).catch(()=>{});
 }
 async function claim(station){
  if(active||busy)return 'busy';
  const n=++serial;busy=true;
  const token=id+'_'+now().toString(36),person=profile();
  try{
   const res=await transport.transact(station,v=>move(v,now(),{op:'claim',id,token,profile:person}));
   if(!res.ok||!seatOf(res.ride,id))return 'full';
   if(serial!==n){command('leave',{station,ride:res.ride}).catch(()=>{});return 'cancel'}
   const a=active={station,ride:res.ride};
   a.unwatch=transport.watch(station,r=>{if(active===a)apply(r)},()=>{if(active===a)apply(null)});
   a.timer=setInterval(async()=>{
    if(active!==a)return;
    try{
     const r=await command('pulse',a);if(active===a&&!r.ok)apply(null);
    }catch{if(active===a&&now()-(seats(a.ride).find(p=>p.id===id)?.at||0)>LEASE)apply(null)}
   },4200);
   return 'ok';
  }catch{if(active)close();return 'offline'}
  finally{if(serial===n)busy=false}
 }
 async function solo(){
  const a=active;if(!a)return false;
  // Remove callback before clearing so a solo transfer never receives its own leave.
  a.unwatch?.();
  try{
   const r=await command('solo',a);
   if(!r.ok){if(a===active){apply(r.ride);if(a===active)a.unwatch=transport.watch(a.station,v=>{if(a===active)apply(v)},()=>{if(a===active)apply(null)})}return false}
   close(false);return true;
  }catch{if(a===active){close();lost()}return false}
 }
 return {id,claim,close,solo,pause:()=>command('pause'),get ride(){return active?.ride},get station(){return active?.station},get busy(){return busy}};
}

// Seat pose is applied after the same base avatar animation on either screen.
// The 1.73 cushion is above the 1.27 floor. Boots now point out over the edge
// rather than vanishing below the floor. Snowmen rest on their lower sphere.
export function seatPose(g,riding){
 const d=g.userData,{story,b,outfit}=d;
 if(!riding){
  if(d.cabinScale){b.scale.copy(d.cabinScale);delete d.cabinScale;for(const arm of story.arms)arm.rotation.y=0}
  return;
 }
 const snow=outfit.kind===2;
 if(snow&&!d.cabinScale){d.cabinScale=b.scale.clone();b.scale.multiplyScalar(.775)}
 b.position.y=snow?.59:.69-(story.legs[0]?.position.y??.47);
 b.rotation.set(-.036,0,0);
 for(const leg of story.legs)leg.rotation.set(-1.31,0,0);
 story.arms.forEach((arm,j)=>{
  const side=j===0?-1:1;
  if(snow)arm.rotation.set(0,-side*.73,-side*.85);
  else arm.rotation.set(-.76,0,-side*.10);
 });
 story.sh.visible=story.cast.visible=false;
}
