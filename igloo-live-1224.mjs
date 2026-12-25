// Persistent, independent igloo display. The existing Firebase presence remains
// responsible for characters, chat, outfits and friends.
const endpoint='https://snow-village-igloo-relay.dancingplume128.chatgpt.site/api/igloo';
const key='sv-igloo-relay-device-v1';
function deviceToken(){let token;try{token=localStorage.getItem(key)}catch{}if(!/^[a-f0-9]{48}$/.test(token||'')){token=Array.from(crypto.getRandomValues(new Uint8Array(24))).map(v=>v.toString(16).padStart(2,'0')).join('');try{localStorage.setItem(key,token)}catch{}}return token;}
export function createIglooLive({room,active,snapshot,visit,receive,status,social,help}){
 const token=deviceToken(),idPromise=crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)).then(b=>Array.from(new Uint8Array(b).slice(0,16),x=>x.toString(16).padStart(2,'0')).join(''));let running=false,pending=false,last='',lastAck=-1,lastWrite=0,nextDue=0;
 async function sync(force=false){if(pending||!active())return;const now=Date.now();if(!force&&now<nextDue)return;pending=true;const data=snapshot(),hash=JSON.stringify(data);const write=hash!==last||lastAck<(data?.count||0)||now-lastWrite>120000;
 try{const proof=await social?.(await idPromise),action=help?.()||null;const r=await fetch(endpoint,{method:'POST',mode:'cors',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({room,token,build:write?data:null,visit:visit?.()??null,...(proof?{social:proof}:{}),...(action?{help:action}:{})}),cache:'no-store',signal:AbortSignal.timeout?.(6500)});if(!r.ok)throw Error(String(r.status));const d=await r.json();if(!d||!Array.isArray(d.houses)||!Array.isArray(d.occupied))throw Error('bad_response');if(write&&!d.refused){last=hash;lastAck=d.ackCount||0;lastWrite=now;}receive(d);status?.(true);nextDue=now+((visit?.()||help?.()||d.coop?.carrying)?850:1800);}catch{status?.(false);nextDue=Date.now()+4000;}finally{pending=false;}}
 return {start(){if(running)return;running=true;sync(true);setInterval(()=>sync(),1000);},sync:()=>sync(true)};
}
