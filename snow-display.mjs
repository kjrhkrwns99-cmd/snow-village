export const yardArea=Object.freeze({x:-149,z:63,radius:33*Math.SQRT2,margin:5});
export const yardDistance=(x,z)=>Math.hypot(x-yardArea.x,z-yardArea.z);
export const inYardPlacement=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&yardDistance(x,z)<=yardArea.radius-yardArea.margin+.01;
export const validRoom=room=>typeof room==='string'&&/^[A-Za-z0-9_-]{1,24}$/.test(room);
export const keyPattern=/^[a-f0-9]{32}$/;
export const displayName=name=>Array.from(String(name??'').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,8).join('')||'손님';
export function sculptureData(value){
 if(!value||!inYardPlacement(value.x,value.z)||!Array.isArray(value.wear)||value.wear.length!==3||!value.wear.every((n,i)=>Number.isInteger(n)&&(n===-1||Math.floor(n/4)===i)&&n>=-1)) return null;
 return {x:value.x,z:value.z,wear:[...value.wear],name:displayName(value.name)};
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
 const endpoint=relay+'/api/yard-display/'+room;
 async function sync(){
  if(busy||document.hidden)return;
  const here=visible(), value=sculptureData(snapshot());
  if(!here&&!value){if(wasVisible)render([]);wasVisible=false;return}
  busy=true;
  try{
   if(value){
    const state=JSON.stringify(value);
    if(state!==last||Date.now()-lastSent>1800000){
     const sent=await fetch(endpoint+'/'+identity.id,{method:'PUT',headers:{'content-type':'application/json','x-yard-owner':identity.secret},body:state,cache:'no-store',signal:AbortSignal.timeout?.(4500)});
     if(sent.ok){last=state;lastSent=Date.now();}
    }
   }
   if(here){
    const result=await fetch(endpoint,{cache:'no-store',signal:AbortSignal.timeout?.(4500)});
    if(result.ok){
     const rows=await result.json();
     if(Array.isArray(rows))render(rows.filter(o=>keyPattern.test(o?.id||'')&&o.id!==identity.id&&sculptureData(o)).slice(0,48));
    }
   }else if(wasVisible)render([]);
   wasVisible=here;
  }catch{}finally{busy=false;}
 }
 setInterval(sync,6500);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
 sync();
}
