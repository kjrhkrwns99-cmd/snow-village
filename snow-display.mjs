export const yardArea=Object.freeze({x:-149,z:63,radius:33*Math.SQRT2,margin:5});
export const yardDistance=(x,z)=>Math.hypot(x-yardArea.x,z-yardArea.z);
export const inYardPlacement=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&yardDistance(x,z)<=yardArea.radius-yardArea.margin+.01;
export const validRoom=room=>typeof room==='string'&&/^[A-Za-z0-9_-]{1,24}$/.test(room);
export const keyPattern=/^[a-f0-9]{32}$/;
export const displayName=name=>Array.from(String(name??'').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,8).join('')||'손님';
export function sculptureData(value){
 if(!value||!inYardPlacement(value.x,value.z)||!Array.isArray(value.wear)||value.wear.length!==3||!value.wear.every((n,i)=>Number.isInteger(n)&&(n===-1||Math.floor(n/4)===i)&&n>=-1)) return null;
 if(value.awards!==undefined&&(!Number.isInteger(value.awards)||value.awards<0||value.awards>3))return null;
 return {x:value.x,z:value.z,wear:[...value.wear],name:displayName(value.name),...(value.awards!==undefined?{awards:value.awards}:{})};
}
export function startSculptureSync({room, snapshot, render, visible, relay="https://snow-village-display-service.dancingplume128.chatgpt.site"}){
 if(!validRoom(room))return;
 const fresh=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
 let identity;
 try {
  identity=JSON.parse(localStorage.getItem('sv-yards-display-v1'));
  if(!keyPattern.test(identity?.id||'')||!keyPattern.test(identity?.secret||'')){
   identity={id:fresh(),secret:fresh()};localStorage.setItem('sv-yards-display-v1',JSON.stringify(identity));
  }
 }catch{return;}
 let last='',lastSent=0,busy=false,wasVisible=false;
 // The same completed sculpture/owner protocol is retained. A bounded pending
 // refresh ensures a change made during an in-flight request is never dropped.
 let pending=false,timer=null,nextAllowed=0,retryDelay=1500;
 const endpoint=relay+'/api/yard-display/'+room;
 function requestSync(){
  pending=true;
  if(busy||document.hidden||timer!==null)return;
  const wait=Math.max(0,nextAllowed-Date.now());
  if(wait){timer=setTimeout(()=>{timer=null;void sync()},wait);return;}
  void sync();
 }
 async function sync(){
  if(busy||document.hidden){pending=true;return;}
  if(timer!==null){clearTimeout(timer);timer=null;}
  if(Date.now()<nextAllowed){requestSync();return;}
  pending=false;
  const here=visible(), value=sculptureData(snapshot());
  if(!here&&!value){if(wasVisible)render([]);wasVisible=false;return;}
  busy=true;
  const state=value?JSON.stringify(value):'';
  const needsWrite=!!value&&(state!==last||Date.now()-lastSent>1800000);
  let writeFailed=false;
  try{
   if(needsWrite){
    nextAllowed=Date.now()+1500;
    try{
     const sent=await fetch(endpoint+'/'+identity.id,{method:'PUT',headers:{'content-type':'application/json','x-yard-owner':identity.secret},body:state,cache:'no-store',signal:AbortSignal.timeout?.(4500)});
     if(sent.ok){last=state;lastSent=Date.now();nextAllowed=Math.max(nextAllowed,lastSent+1500);retryDelay=1500;}
     else writeFailed=true;
    }catch{writeFailed=true;}
   }
   if(here){
    const result=await fetch(endpoint,{cache:'no-store',signal:AbortSignal.timeout?.(4500)});
    if(result.ok){
     const rows=await result.json();
     if(Array.isArray(rows))render(rows.filter(o=>keyPattern.test(o?.id||'')&&o.id!==identity.id&&sculptureData(o)).slice(0,48));
    }
   }else if(wasVisible)render([]);
   wasVisible=here;
  }catch{}finally{
   busy=false;
   if(writeFailed){nextAllowed=Math.max(nextAllowed,Date.now()+retryDelay);retryDelay=Math.min(6500,retryDelay*2);pending=true;}
   // Coalesce rapid toggles (including explicit mask 0) to the newest state.
   const newest=sculptureData(snapshot());
   if(newest&&JSON.stringify(newest)!==last)pending=true;
   if(pending)requestSync();
  }
 }
 setInterval(requestSync,6500);
 const resume=()=>{if(!document.hidden)requestSync()};
 document.addEventListener('visibilitychange',resume);
 document.addEventListener('sv:entered-village',resume);
 document.addEventListener('sv:yard-display-changed',resume);
 globalThis.addEventListener?.('pageshow',resume);
 globalThis.addEventListener?.('online',resume);
 requestSync();
}

export function activeSculpture(value){
 if(!value||!inYardPlacement(value.x,value.z)||!Number.isInteger(value.stage)||value.stage<0||value.stage>2)return null;
 const b=value.ball;
 const ball=b&&[b.x,b.z,b.r].every(Number.isFinite)&&b.r>=.65&&b.r<=1.7&&yardDistance(b.x,b.z)<=yardArea.radius+3
  ?{x:+b.x.toFixed(2),z:+b.z.toFixed(2),r:+b.r.toFixed(2)}:null;
 if(!ball&&value.stage===0)return null;
 return {x:value.x,z:value.z,stage:value.stage,ball,name:displayName(value.name)};
}
export function watchSculpting({room,active,snapshot,render,relay="https://snow-village-display-service.dancingplume128.chatgpt.site"}){
 if(!validRoom(room))return;
 const endpoint=relay+'/api/yard-build/'+room;
 let busy=false,listed=false,last='',sent=0;
 async function sync(){
  if(busy||document.hidden)return;
  const here=active();
  if(!here&&!last){if(listed)render([]);listed=false;return;}
  let identity;try{identity=JSON.parse(localStorage.getItem('sv-yards-display-v1'));}catch{return;}
  if(!keyPattern.test(identity?.id||'')||!keyPattern.test(identity?.secret||''))return;
  busy=true;
  const value=here?activeSculpture(snapshot()):null;
  const payload=value?JSON.stringify(value):'';
  try{
   const put=(payload!==last||payload&&Date.now()-sent>=5000)?fetch(endpoint+'/'+identity.id,{method:'PUT',headers:{'content-type':'application/json','x-yard-owner':identity.secret},body:payload||'null',cache:'no-store',signal:AbortSignal.timeout?.(3000)}).then(r=>{if(r.ok){last=payload;sent=Date.now();}}).catch(()=>{}):Promise.resolve();
   if(here){
    const r=await fetch(endpoint,{cache:'no-store',signal:AbortSignal.timeout?.(3000)});
    if(r.ok){
     const rows=await r.json();
     if(Array.isArray(rows))render(rows.filter(o=>keyPattern.test(o?.id||'')&&o.id!==identity.id&&activeSculpture(o)).slice(0,12));
    }
   }else if(listed){render([]);}
   listed=here;
   await put;
  }catch{}finally{busy=false;}
 }
 setInterval(sync,900);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
}
