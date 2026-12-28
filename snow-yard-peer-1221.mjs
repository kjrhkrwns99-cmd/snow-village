import {yardArea,inYardPlacement} from './snow-display.mjs?v=awards-retry1228';
import {snowModels} from './snow-yard-models.mjs?v=awards1225';

// Keep the map arrival, stage and gifts fixed. Expand west, away from the sled run.
const x=-135,z=yardArea.z,fieldX=yardArea.x,radius=yardArea.radius;
export const yardClearance=[fieldX,z,radius+6];
export const rollSpeed=7.5;
const legacy=[10,8,6];
export const yardStop={id:'snow-yard',name:'눈사람 공방',icon:'⛄',x:x-4.4,z:z+10,yaw:0,note:'눈 굴리기 · 선물 장식 12종'};
const tiers=['일반','희귀','영웅','전설'],weights=[50,30,15,5];
const colors=['#ffe5cc','#80e2ff','#e6adff','#ffcf59'];
const slots=['모자','목 장식','단추'];
const names=[
 ['딸기 털모자','바다 실크햇','별빛 마법모자','태양 왕관'],
 ['풀잎 목도리','빙하 목도리','라일락 리본','황금 나비넥타이'],
 ['석탄 단추','사파이어 단추','자수정 단추','별빛 단추']
];
const key='sv-snow-yard-v1',lengths=[9,7,5].map(seconds=>seconds*rollSpeed);
const itemName=id=>tiers[id%4]+' · '+names[id>>2][id%4];
const contains=p=>Math.hypot(p.x-fieldX,p.z-z)<radius;

// Draw a tier first, then one unowned decoration in that tier.
export function giftPool(owned){
 const available=weights.map((weight,rank)=>({
  rank,weight,items:[rank,rank+4,rank+8].filter(id=>!owned.includes(id))
 })).filter(row=>row.items.length);
 const total=available.reduce((sum,row)=>sum+row.weight,0);
 return available.map(row=>({...row,chance:row.weight/total}));
}
export function drawGift(owned,random=Math.random){
 const pool=giftPool(owned);
 if(!pool.length)return -1;
 let roll=random();
 const row=pool.find(row=>(roll-=row.chance)<0)??pool[pool.length-1];
 return row.items[Math.floor(random()*row.items.length)];
}
function load(){
 const state={spot:null,previousSpot:null,park:null,delivered:0,previous:null,pace:2,owned:[],wear:[-1,-1,-1,0],stage:0,distance:0,gifts:[null,null]};
 try{
  const s=JSON.parse(localStorage.getItem(key));
  if(s&&Array.isArray(s.owned)){
   state.gifts=[0,1].map(i=>typeof s.gifts?.[i]==='string'?s.gifts[i]:null);
   state.owned=names.flat().map((_,id)=>id).filter(id=>s.owned.includes(id));
   state.wear=slots.map((_,j)=>state.owned.find(id=>id===s.wear?.[j]&&(id>>2)===j)??-1);
   state.wear.push(Number.isInteger(s.wear?.[3])?s.wear[3]&3:0);
   if([1,2,3].includes(s.stage))state.stage=s.stage;
   if(state.stage<3&&Array.isArray(s.previous))
    state.previous=slots.map((_,j)=>state.owned.find(id=>id===s.previous[j]&&(id>>2)===j)??-1);
   if(state.previous)state.previous.push(Number.isInteger(s.previous?.[3])?s.previous[3]&3:0);
   const safe=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&contains(p)?{x:p.x,z:p.z}:null;
   state.spot=safe(s.spot);state.previousSpot=state.previous?safe(s.previousSpot):null;
   state.park=safe(s.park);state.delivered=s.delivered===1?1:0;
   const limit=(s.pace===2?lengths:legacy)[state.stage];
   if(Number.isFinite(s.distance)&&s.distance>0&&s.distance<=limit)
    state.distance=s.distance/limit*lengths[state.stage];
  }
 }catch{}
 return state;
}

// A temporary player presence value carries only the rolling radius or the three worn slots.
function encodeOutfit(wear){
 return -1-wear.slice(0,3).reduce((n,id)=>n*5+(id<0?0:id%4+1),0);
}
function decodeOutfit(code){
 const n=-code-1;
 return [25,5,1].map((digit,j)=>{
  const v=Math.floor(n/digit)%5;
  return v?j*4+v-1:-1;
 });
}

export function createYard(options){
 const {T,scene,cols,toast,ring,puff,reduceMotion,focusGame}=options;
 const models=snowModels(options),state=load();
 const root=models.group(scene,x,0,z);
 root.name='snow-yard';
 const gifts=[];
 const figure=models.sculpture(root);
 figure.body.name='my-snowman';
 const obstacle=[x,z,0];cols.push(obstacle);
 const platform=models.group(root);
 models.workshop(root,radius,fieldX-x,platform).forEach(gift=>{
  const label=options.tsp('🎁 장식 선물',{w:208,h:60,sx:4.4,bg:'#783353'});
  label.position.y=3.14;gift.add(label);gifts.push(gift);
 });
 const marker=options.tsp('◆ 내 눈사람 자리',{w:320,h:66,sx:7.6,bg:'#114459',c:'#ffeb9e'});
 marker.material.depthTest=false;marker.renderOrder=200;platform.add(marker);
 const ball=models.ball();
 ball.visible=false;root.add(ball);
 const ghost=new T.MeshBasicMaterial({color:0xbdefff,transparent:true,opacity:.24,depthWrite:false});
 const guide=models.group(platform);
 const forms=figure.layers.map(layer=>{
  const o=new T.Mesh(layer.geometry,ghost);o.position.copy(layer.position);o.scale.copy(layer.scale);guide.add(o);return o;
 });
 let rolling=false,last=null,flight=null,spin=0,spray=0,player=null,active=false,relocating=false;
 const hud=document.getElementById('yardHint'),parts=['밑단','몸통','머리'];
 const legacySpot={x,z:z-3.8},gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const point=p=>({x:p.x,z:p.z});
 const full=()=>state.stage<3&&state.distance>=lengths[state.stage];
 const valid=p=>p&&inYardPlacement(p.x,p.z)
  &&!(Math.abs(p.x-x)<19&&p.z>z-15&&p.z<z+.6)
  &&gap(p,yardStop)>=4.5&&(!state.previousSpot||gap(p,state.previousSpot)>6.5)
  &&!cols.some(c=>c!==obstacle&&Math.hypot(p.x-c[0],p.z-c[1])<c[2]+3.5)
  &&!options.blocked(p.x,p.z);
 if(state.previous&&!state.previousSpot)state.previousSpot={x:x+4.6,z:z-2.8};
 if(!state.spot&&(state.stage||state.distance))state.spot=legacySpot;
 const onGround=p=>!p.jh&&!p.sit&&Math.abs(p.gy)<.15;
 function closeEnough(){
  const s=state.spot;
  return active&&s&&player&&contains(player)&&onGround(player)&&ball.visible&&state.delivered>=1
   &&gap(player,s)<=4.5&&Math.hypot(ball.position.x+x-s.x,ball.position.z+z-s.z)<=2.55;
 }
 // Developer styling is a preview/equip entitlement, never an inventory grant.
 let developerKey=null,developerWear=null;
 const currentWear=()=>developerWear??state.wear;
 const hasItem=id=>developerWear!==null||state.owned.includes(id);
 let sentDisplaySignature='';
 function notifyDisplayChange(){
  const next=JSON.stringify(snapshot(''));
  if(next!==sentDisplaySignature){sentDisplaySignature=next;document.dispatchEvent(new Event('sv:yard-display-changed'));}
 }
 function equipItem(slot,id){
  if(!Number.isInteger(slot)||slot<0||slot>=slots.length)return false;
  if(id!==-1&&(!Number.isInteger(id)||id<0||(id>>2)!==slot||!hasItem(id)))return false;
  currentWear()[slot]=id;
  if(developerKey){
   try{localStorage.setItem(developerKey,JSON.stringify(developerWear));}catch{}
   figure.dress(state.stage,currentWear());
   notifyDisplayChange();
  }else save();
  return true;
 }
 function setDeveloperWearKey(accountKey){
  const next=accountKey?'sv_snow_dev_wear_v1:'+accountKey:null;
  if(developerKey===next)return;
  developerKey=next;developerWear=null;
  if(next){
   developerWear=state.wear.slice();
   try{
    const saved=JSON.parse(localStorage.getItem(next));
    if(Array.isArray(saved))developerWear=slots.map((_,i)=>
     saved[i]===-1||Number.isInteger(saved[i])&&saved[i]>=i*4&&saved[i]<i*4+4?saved[i]:developerWear[i]);
    developerWear[3]=Number.isInteger(saved?.[3])?saved[3]&3:state.wear[3];
   }catch{}
  }
  figure.dress(flight?.stage??state.stage,currentWear());
  wardrobe.refresh();
  notifyDisplayChange();
 }
 function toggleAward(bit){
  if(state.stage!==3||![1,2,0].includes(bit))return false;
  currentWear()[3]=bit===0?0:(currentWear()[3]??0)^bit;
  if(developerKey){try{localStorage.setItem(developerKey,JSON.stringify(developerWear));}catch{}figure.dress(state.stage,currentWear());notifyDisplayChange();}
  else save();
  return true;
 }
 const wardrobe=createWardrobe(options,models,state,{currentWear,hasItem,equipItem,toggleAward,isDeveloper:()=>developerWear!==null},reset);
 document.getElementById('snowMove').onclick=()=>{
  document.getElementById('snowWardrobe').close();relocating=true;focusGame();
 };
 const action={id:yardStop.id,x:fieldX,z,r:radius,l:'자리 정하기',f(){
  if(!active||!player||!contains(player)||flight)return;
  if(!state.spot||relocating){
   if(!valid(player)||!onGround(player)){toast('시설과 길에서 떨어진 평평한 눈밭을 골라 주세요');return}
   state.spot=point(player);save();
   if(relocating){relocating=false;options.showResult(state.spot);toast('내 눈사람을 옮겼어요');return}
   start();return
  }
  if(state.stage===3){wardrobe.open();return}
  if(rolling&&full()){
   if(!closeEnough()){toast('눈덩이를 내 자리의 금빛 원까지 밀어 주세요');return}
   stack();return
  }
  if(rolling){stop();toast('잠시 멈췄어요. 이어서 굴릴 수 있어요.');return}
  if(full()&&state.park&&gap(player,state.park)>2){toast('멈춘 눈덩이로 돌아가세요');return}
  start();
 }};
 let display;
 function save(){
  platform.visible=figure.body.visible=!!state.spot;
  if(state.spot){
   platform.position.set(state.spot.x-x,0,state.spot.z-z);
   figure.body.position.copy(platform.position);
   figure.body.rotation.y=options.viewAngle(state.spot);
   obstacle[0]=state.spot.x;obstacle[1]=state.spot.z;

  }
  obstacle[2]=state.spot&&state.stage?2.2:0;
  if(state.previous){
   if(!display){
    display=models.sculpture(root);
    display.body.position.set(state.previousSpot.x-x,-.17,state.previousSpot.z-z);
    display.body.scale.setScalar(.74);
   }
   display.dress(3,state.previous);
   display.body.visible=true;
  }else if(display)display.body.visible=false;
  figure.dress(state.stage,currentWear());
  forms.forEach((o,i)=>o.visible=i>=state.stage);
  try{localStorage.setItem(key,JSON.stringify(state))}catch{}
  notifyDisplayChange();
 }
 save();
 function reward(){
  return boxGift()??'눈사람 장식 12종 수집 완료!';
 }
 function boxGift(){
  const id=drawGift(state.owned);
  if(id<0)return null;
  state.owned.push(id);
  if(state.wear[id>>2]<0)state.wear[id>>2]=id;
  save();
  return itemName(id)+' 획득!';
 }
 function start(){
  rolling=true;last=null;focusGame();
  toast('원 안에서 조이스틱이나 방향키로 걸어 보세요');
 }
 function stop(){
  rolling=false;ball.visible=false;last=null;save();
 }
 function reset(){
  if(state.stage!==3||flight)return;
  state.previous=state.wear.slice();state.previousSpot=state.spot;state.spot=null;state.park=null;state.delivered=0;
  state.stage=0;state.distance=0;spin=spray=0;save();options.showResult();focusGame();toast('새 눈사람 자리를 정해 주세요');
 }
 // A completed layer is saved before its short arc so a reload cannot lose a reward.
 function stack(){
  const stage=state.stage++;
  state.distance=0;
  state.delivered=0;state.park=null;
  if(state.stage===3)state.previous=state.previousSpot=null;
  const prize=state.stage===3?reward():null;
  save();figure.dress(stage,currentWear());
  flight={from:ball.position.clone(),stage,prize,time:0};
  last=null;
 }
 function land(dt,near){
  const {stage,from,prize}=flight;
  flight.time+=dt;
  const u=reduceMotion.matches||!near?1:Math.min(1,flight.time/.56);
  ball.position.set(from.x+(platform.position.x-from.x)*u,from.y+(models.heights[stage]-from.y)*u+12*u*(1-u),from.z+(platform.position.z-from.z)*u);
  if(u<1)return;
  flight=null;
  figure.dress(state.stage,currentWear());
  if(near){
   ring(4+stage);
   if(!reduceMotion.matches)for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    puff(state.spot.x,models.heights[stage],state.spot.z,Math.cos(a)*5,2+i%4,Math.sin(a)*5,.65,1.28,i%2?0xffda70:0xffffff,1);
   }
  }
  if(prize){
   stop();
   if(near){options.showResult(state.spot);wardrobe.open(prize)}
  }else if(near)toast(['첫 번째 눈덩이 완성! 몸통을 굴려요','두 번째 눈덩이 완성! 머리만 남았어요'][stage]);
 }
 function roll(p,dt){
  const delta=last?Math.hypot(p.x-last.x,p.z-last.z):0;
  last={x:p.x,z:p.z};
  // Count actual displacement only, capped by the active frame's time budget.
  // Reject jumps, tiny drift and discontinuities. Never credit idle frames.
  const budget=rollSpeed*Math.max(0,dt);
  const travel=p.moving&&!p.jh&&delta>budget*.05&&delta<=budget+1e-5
   ?Math.min(delta,budget):0;
  const length=lengths[state.stage];
  const wasFull=full();
  state.distance=Math.min(length,state.distance+travel);
  if(length-state.distance<1e-8)state.distance=length;
  if(full()){
   if(wasFull)state.delivered=Math.min(1,state.delivered+travel);
   state.park=point(p);
   if(!wasFull){save();toast('100% · 내 자리까지 밀고 놓기를 누르세요')}
  }
  const progress=state.distance/length;
  // Size grows faster at first. The percentage always measures actual travel.
  const growth=progress*(1.7-.7*progress);
  const r=.68+(models.radii[state.stage]-.68)*growth;
  p.snowRoll=r;
  ball.visible=true;ball.scale.setScalar(r);
  ball.position.set(p.x-x+Math.sin(p.ry)*(.74+r),p.gy+r,p.z-z+Math.cos(p.ry)*(.74+r));
  spin+=travel/r;ball.rotation.set(spin,p.ry,0,'YXZ');
  if(travel&&!reduceMotion.matches){
   spray+=dt;
   if(spray>.075){
    spray=0;
    puff(ball.position.x+x,.23,ball.position.z+z,Math.random()*4-2,1.6,Math.random()*4-2,.41,.66,0xffffff,0);
   }
  }
  action.l='❄ '+(state.stage+1)+'/3 · '+Math.floor(progress*100)+'% · 멈춤';
  if(full())action.l=parts[state.stage]+' 100% · 놓기';
 }
 function pushPose(p,stride){
  const {b,story,outfit}=p.g.userData;
  const twig=outfit.kind===2;
  b.rotation.x=.13+Math.abs(stride)*.035;
  story.arms.forEach((arm,i)=>{
   const side=i===0?-1:1;
   if(twig)arm.rotation.set(-.2,-side*1.54,-side*.62);
   else arm.rotation.set(-1.06-(p.snowRoll-.68)*.42+stride*.04,0,-side*.32);
  });
 }
 function presence(p){
  if(!contains(p))return 0;
  if(p.snowRoll)return Math.round(100*p.snowRoll);
  return state.stage===3?encodeOutfit(currentWear()):0;
 }
 const shared=new Map();
 function snapshot(name){
  const spot=state.stage===3?state.spot:state.previousSpot;
  if(!spot)return null;
  const worn=state.stage===3?currentWear():state.previous;
  return {...spot,name,wear:worn.slice(0,3),awards:Number.isInteger(worn[3])?worn[3]&3:0};
 }
 function sharedDisplay(rows){
  const keep=new Set();
  for(const row of rows){
   if(!valid(row)||!Array.isArray(row.wear))continue;
   keep.add(row.id);
   // A late completed relay row replaces its legacy live-presence model.
   const duplicate=building.get(row.id);
   if(duplicate?.signature?.startsWith('3:')){duplicate.figure.body.parent?.remove(duplicate.figure.body);duplicate.ball.parent?.remove(duplicate.ball);if(duplicate.label){duplicate.label.parent?.remove(duplicate.label);duplicate.label.material.map.dispose();duplicate.label.material.dispose();}building.delete(row.id);}
   let obj=shared.get(row.id);
   if(!obj){obj={model:models.sculpture(root)};shared.set(row.id,obj);}
   obj.model.body.position.set(row.x-x,0,row.z-z);
   obj.model.body.rotation.y=options.viewAngle(row);
   obj.model.dress(3,[...row.wear.slice(0,3),Number.isInteger(row.awards)&&row.awards>=0&&row.awards<=3?row.awards:0]);
   if(obj.name!==row.name){
    if(obj.label){obj.label.parent?.remove(obj.label);obj.label.material.map.dispose();obj.label.material.dispose();}
    obj.label=options.tsp(row.name+'의 눈사람',{w:384,h:72,sx:7.6,bg:'#16475c',c:'#fff5d7'});
    obj.model.body.add(obj.label);obj.label.position.set(0,9.1,0);obj.name=row.name;
   }
   obj.model.body.visible=true;
  }
  for(const [id,obj] of shared)if(!keep.has(id)){obj.model.body.parent?.remove(obj.model.body);if(obj.label){obj.label.material.map.dispose();obj.label.material.dispose();}shared.delete(id);}
 }
 const building=new Map();
 function buildSnapshot(name){
  if(!state.spot||state.stage>=3)return null;
  const visibleBall=ball.visible&&(rolling||full()&&state.park)&&!flight;
  return {...state.spot,name,stage:state.stage,ball:visibleBall?{
   x:ball.position.x+x,z:ball.position.z+z,r:ball.scale.x
  }:null};
 }
 function liveSnapshot(name){
  if(!state.spot||!player||!contains(player)||(!flight&&state.stage===0&&!rolling&&!state.park))return null;
  const stage=flight?flight.stage:state.stage;
  const q=n=>Math.round(n*10)/10;
  const flying=!!flight, moving=ball.visible&&(rolling||!!state.park||flying);
  return {...state.spot,name,stage,flying,progress:flying?100:stage===3?100:Math.round(state.distance/lengths[stage]*100),
   ...(stage===3?{wear:currentWear().slice(0,3)}:{}),...(
   moving?{ball:{x:q(ball.position.x+x),y:q(ball.position.y),z:q(ball.position.z+z),r:Math.round(ball.scale.x*50)/50}}:{})};
 }
 function buildingDisplay(rows){
  const keep=new Set();
  for(const row of rows){
   if(!valid(row)||row.stage===3&&shared.has(row.id))continue;
   keep.add(row.id);
   let o=building.get(row.id);
   if(!o){
    o={figure:models.sculpture(root),ball:models.ball()};root.add(o.ball);
    o.ball.visible=false;building.set(row.id,o);
   }
   o.figure.body.position.set(row.x-x,0,row.z-z);
   o.figure.body.rotation.y=options.viewAngle(row);
   const dress=row.stage===3?row.wear:[-1,-1,-1], signature=row.stage+':'+dress.join(',');
   if(o.signature!==signature){o.figure.dress(row.stage,dress);o.signature=signature;}
   o.figure.body.visible=row.stage>0;
   const part=parts[row.stage]||'눈사람', pct=Number.isFinite(row.progress)?Math.floor(row.progress/10)*10:null;
   const text=row.name+(row.stage===3?' · 눈사람 완성':row.flying?' · '+part+' 올리는 중':pct===null?' · 눈사람 만드는 중':' · '+part+' '+pct+'%');
   if(o.name!==text){
    if(o.label){o.label.parent?.remove(o.label);o.label.material.map.dispose();o.label.material.dispose();}
    o.label=options.tsp(text,{w:432,h:76,sx:6.3,bg:'#245472',c:'#fff5d7'});
    root.add(o.label);o.name=text;
   }
   o.goal=row.ball;
   if(o.goal&&!o.ball.visible){
    o.ball.position.set(o.goal.x-x,o.goal.y??o.goal.r,o.goal.z-z);o.ball.scale.setScalar(o.goal.r);
   }
   o.ball.visible=!!o.goal;
   o.label.visible=!!o.goal||row.stage>0;
   o.label.position.set((o.goal?.x??row.x)-x,o.goal?o.goal.r*2+1.25:2.7+row.stage*1.8,(o.goal?.z??row.z)-z);
  }
  for(const [id,o] of building)if(!keep.has(id)){
   o.figure.body.parent?.remove(o.figure.body);o.ball.parent?.remove(o.ball);
   if(o.label){o.label.parent?.remove(o.label);o.label.material.map.dispose();o.label.material.dispose();}
   building.delete(id);
  }
 }
 function animateBuilding(dt){
  const lerp=reduceMotion.matches?1:1-Math.exp(-13*dt);
  for(const o of building.values())if(o.goal&&o.ball.visible){
   const a=o.ball.position,b=o.goal,nx=a.x+(b.x-x-a.x)*lerp,nz=a.z+(b.z-z-a.z)*lerp;
   const roll=Math.hypot(nx-a.x,nz-a.z);
   if(roll>1e-4&&!reduceMotion.matches){
    const axis=new T.Vector3(nz-a.z,0,a.x-nx).normalize();
    o.ball.rotateOnWorldAxis(axis,roll/Math.max(.65,b.r));
   }
   const r=o.ball.scale.x+(b.r-o.ball.scale.x)*lerp;
   const y=a.y+((b.y??r)-a.y)*lerp;
   a.set(nx,y,nz);o.ball.scale.setScalar(r);
   if(o.label)o.label.position.set(nx,y+r+1.25,nz);
  }
 }
 const displays=[];
 function friends(players){
  let count=0;
  for(const p of players.values()){
   const code=root.visible&&contains(p)?p.snow:0;
   p.snowRoll=code>=68&&code<=165?code/100:0;
   if(p.snowRoll){
    if(!p.snowBall)p.snowBall=models.ball();
    const o=p.snowBall;
    if(o.parent!==p.g)p.g.add(o);
    o.scale.setScalar(p.snowRoll);o.position.set(0,p.snowRoll-p.y,p.snowRoll+.74);
    if(p.moving)o.rotation.x+=Math.hypot(p.x-(o.userData.x??p.x),p.z-(o.userData.z??p.z))/p.snowRoll;
    o.userData.x=p.x;o.userData.z=p.z;
   }else if(p.snowBall){p.snowBall.parent?.remove(p.snowBall);p.snowBall=null;}
   if(code<0&&code>=-125&&count<2){
    const display=displays[count]??=models.sculpture(root);
    display.body.position.set(count?6:-6,-.21,-6.4);
    display.body.scale.setScalar(.62);display.body.visible=true;
    display.dress(3,decodeOutfit(code));count++;
   }
  }
  for(let i=count;i<displays.length;i++)displays[i].body.visible=false;
 }
 function step(p,allowed,dt,players){
  const d=Math.hypot(p.x-fieldX,p.z-z),near=allowed&&d<radius;
  player=p;active=near;
  if(!contains(p))relocating=false;
  root.visible=d<124;
  if(state.spot&&root.visible){
   const compact=rolling&&gap(p,state.spot)<10;
   const width=compact?2.8:7.6;
   marker.scale.set(width,width*66/320,1);
   marker.position.set(0,compact?.68:state.stage===3?9.1:state.stage*2.15+2,compact?1.75:0);
   guide.visible=!rolling||gap(p,state.spot)>2;
  }
  p.snowRoll=0;
  if(rolling&&!near){
   stop();
   if(d>=radius)toast('공방 안으로 돌아오면 이어서 굴릴 수 있어요');
  }
  if(flight)land(dt,near);
  if(!rolling&&full()&&state.park){
   ball.visible=true;ball.scale.setScalar(models.radii[state.stage]);
   ball.position.set(state.park.x-x,models.radii[state.stage],state.park.z-z);
  }
  if(!state.spot||relocating)action.l=near&&valid(p)&&onGround(p)?'여기에 자리 확정':'자리 선택 중';
  else if(flight)action.l='⛄ '+state.stage+'단 쌓는 중';
  else if(rolling)roll(p,dt);
  else action.l=state.stage===3?'⛄ 눈사람 꾸미기':full()?'눈덩이 다시 밀기':state.stage||state.distance?'⛄ 이어 굴리기':'⛄ 눈 굴리기';
  hud.hidden=!near;
  if(near){
   let msg='';
   if(!state.spot||relocating)msg=valid(p)&&onGround(p)?'원하는 곳에 서서 아래 버튼으로 확정하세요':'길·시설·가장자리를 피해 빈 눈밭으로 이동하세요';
   else {
    const parked=!rolling&&full()&&state.park,target=parked||state.spot;
    const angle=Math.atan2(target.x-p.x,p.z-target.z)+options.yaw()+(rolling?.4:0);
    const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle*4/Math.PI)%8+8)%8];
    const nav=arrow+' '+(parked?'눈덩이':'내 자리')+' '+gap(target,p).toFixed(1)+'m';
    msg=state.stage===3?nav:parts[state.stage]+' · '+(full()?(closeEnough()?'도착! 놓기를 누르세요':state.delivered<1&&!parked?'100% · 조금 더 밀어 운반하세요':nav+'까지 밀기'):nav);
   }
   if(hud.textContent!==msg)hud.textContent=msg;
  }
  if(root.visible)gifts.forEach((gift,i)=>{
   gift.visible=state.owned.length<12&&state.gifts[i]!==options.giftDay();
   if(!gift.visible)return;
   gift.position.y=reduceMotion.matches?0:.12+.12*Math.sin(performance.now()*.002+i);
   if(near&&!flight&&Math.hypot(p.x-x-gift.position.x,p.z-z-gift.position.z)<3){
    state.gifts[i]=options.giftDay();
    gift.visible=false;ring(7);toast('🎁 공방 선물 · '+reward());
   }
  });
  if(players.size||displays.length)friends(players);
  if(root.visible&&building.size)animateBuilding(dt);
  if(root.visible&&!reduceMotion.matches){
   ghost.opacity=.27+Math.sin(performance.now()*.003)*.08;
   figure.sparkle.position.y=Math.sin(performance.now()*.004)*.13;
  }
 }
 addEventListener('pagehide',()=>{if(rolling)save()});
 return {action,step,reward,boxGift,setDeveloperWearKey,canGetSnow:()=>state.owned.length<12,snapshot,sharedDisplay,buildSnapshot,liveSnapshot,buildingDisplay,displayVisible:()=>root.visible,contains,presence,pushPose,get rolling(){return rolling},get stacking(){return !!flight}};
}

function createWardrobe({T,previewRenderer,focusGame},models,state,{currentWear,hasItem,equipItem,toggleAward,isDeveloper},reset){
 const $=id=>document.getElementById(id),panel=$('snowWardrobe'),canvas=$('snowFigure');
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-3.6,3.6,4.7,-4.7,.1,40);
 camera.position.set(0,5.3,16);camera.lookAt(0,4.22,0);
 scene.add(new T.HemisphereLight(0xfffaff,0xaac3ff,.57));
 const lamp=new T.DirectionalLight(0xffeed1,.53);lamp.position.set(-4,6,7);scene.add(lamp);
 const model=models.sculpture(scene);
 let slot=0,drag=null;
 // Reuse the avatar preview renderer only while its canvas is hidden.
 function preview(){
  const renderer=previewRenderer();
  if(!renderer){$('snowFitting').hidden=true;return}
  model.dress(3,currentWear());
  const ratio=renderer.getPixelRatio();
  if(renderer.domElement.width!==canvas.width||renderer.domElement.height!==canvas.height){
   renderer.setSize(Math.ceil(canvas.width/ratio),Math.ceil(canvas.height/ratio),false);
  }
  renderer.setScissorTest(false);
  renderer.clear();renderer.render(scene,camera);
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(renderer.domElement,0,0,canvas.width,canvas.height);
 }
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{
  if(drag===null)return;
  model.body.rotation.y+=(e.clientX-drag)*.018;drag=e.clientX;preview();
 };
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
 function button(parent,fn){
  const b=document.createElement('button');b.type='button';b.onclick=fn;parent.append(b);return b;
 }
 function select(id){
  if(!equipItem(slot,id))return;
  show();
  $('snowMessage').textContent=id<0?slots[slot]+' 해제':itemName(id)+' 착용';
 }
 const tabs=[...slots,'기념품'].map((name,i)=>{
  const b=button($('snowSlots'),()=>{slot=i;show()});
  b.textContent=name;return b;
 });
 const choices=tiers.map((_,i)=>button($('snowChoices'),()=>{if(slot===3){if(i<2&&toggleAward(1<<i))show();}else select(slot*4+i)}));
 function show(){
  $('snowCount').textContent=isDeveloper()?'개발자 · 전체 12종':'장식 '+state.owned.length+' / 12';
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===slot)));
  choices.forEach((b,i)=>{
   b.hidden=slot===3&&i>=2;
   if(slot===3){
    b.disabled=false;b.style.setProperty('--tier','#ffcf59');
    b.setAttribute('aria-pressed',String(!!((currentWear()[3]??0)&(1<<i))));
    b.textContent=i===0?'📜 합격증':'🏅 수석 배지';return;
   }
   const id=slot*4+i,equipped=currentWear()[slot]===id;
   b.disabled=!hasItem(id);
   b.style.setProperty('--tier',colors[i]);
   b.setAttribute('aria-pressed',String(equipped));
   b.innerHTML='<small>'+(equipped?'✓ 착용 · ':b.disabled?'🔒 ':'')+tiers[i]+'</small>'+names[slot][i];
  });
  $('snowOff').textContent=slot===3?'기념품 모두 빼기':slots[slot]+' 빼기';
  $('snowOff').disabled=slot===3?!currentWear()[3]:currentWear()[slot]<0;
  const pool=giftPool(state.owned);
  $('snowOdds').innerHTML=isDeveloper()?'개발자 모드에서는 전설 장식까지 모두 착용할 수 있어요. 일반 보유 목록은 바뀌지 않아요.':pool.length?'마을 선물 10개를 모아 상자를 열면 40% 확률로 장식이 추가돼요. 완성 보상과 마찬가지로 이미 가진 장식은 나오지 않아요.<br><strong>장식이 나왔을 때</strong>　'+pool.map(({rank,chance})=>tiers[rank]+' '+Number((100*chance).toFixed(1))+'%').join(' · '):'✦ 전설 장식까지 모두 모았어요! ✦';
  if(slot===3)$('snowOdds').textContent='완성 기념품 2종 · 둘 다 함께 장착할 수 있어요.';
  preview();
 }
 function open(prize){
  const id=state.owned.at(-1);
  slot=prize&&id!=null?id>>2:0;
  model.body.rotation.y=-.19;
  $('snowMessage').textContent=prize?'🎁 '+prize:'장식을 골라 보세요. 눈사람을 드래그하면 돌아가요.';
  show();panel.showModal();tabs[slot].focus({preventScroll:true});panel.scrollTop=0;
 }
 $('snowOff').onclick=()=>{if(slot===3){toggleAward(0);show();}else select(-1)};
 $('snowClose').onclick=$('snowDone').onclick=()=>panel.close();
 $('snowReset').onclick=()=>{panel.close();reset()};
 panel.addEventListener('keydown',e=>e.stopPropagation());
 panel.addEventListener('close',focusGame);
 return {open,refresh:()=>{if(panel.open){show();$('snowMessage').textContent='장식을 골라 보세요. 눈사람을 드래그하면 돌아가요.';}}};
}
