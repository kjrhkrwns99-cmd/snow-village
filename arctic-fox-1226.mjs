import {makeBlenderPet} from './blender-pets-1226.mjs?v=remake1228';
import {PET_SPECIES,makeWinterPet} from "./winter-pets-1226.mjs?v=soft5";
// Original miniature fox companion. No external assets, network or game state mutations.
const PI=Math.PI, TAU=PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const angleDiff=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));

export function makeArcticFox(T) {
  const root=new T.Group();root.name='sv-arctic-fox';
  const rig=new T.Group();root.add(rig);
  const mat=(color,roughness=.84)=>new T.MeshStandardMaterial({color,roughness,metalness:0});
  const fur=mat(0xf5f5ff),shade=mat(0xcad3ea),cream=mat(0xf9e8d9),nose=mat(0x253246,.48),eyes=mat(0x182437,.22),glint=new T.MeshBasicMaterial({color:0xffffff}),mint=mat(0x6bb3ad),gold=mat(0xfad09b,.4);
  const ellGeo=new T.SphereGeometry(1,12,10),earGeo=new T.ConeGeometry(1,1,12);
  const make=(par,geo,m,x,y,z,sx=1,sy=1,sz=1)=>{
    const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);par.add(o);return o;
  };
  const ell=(p,m,x,y,z,sx,sy,sz)=>make(p,ellGeo,m,x,y,z,sx,sy,sz);
  const joint=(p,x,y,z)=>{const o=new T.Group();o.position.set(x,y,z);p.add(o);return o;};
  // Standing height is 0.89m, roughly 26% of the 3.4m avatar.
  const body=joint(rig,0,.36,0);
  ell(body,fur,0,.015,-.035,.217,.205,.355);
  ell(body,shade,0,.015,-.24,.19,.18,.18);
  ell(body,fur,0,.09,.235,.19,.21,.195);
  ell(body,cream,0,.025,.29,.157,.167,.14);
  const head=joint(rig,0,.58,.29);
  ell(head,fur,0,0,0,.232,.224,.222);
  ell(head,cream,0,-.095,.153,.174,.132,.202);
  ell(head,fur,0,-.068,.221,.119,.104,.136);
  ell(head,nose,0,-.044,.332,.057,.043,.045);
  const earJoints=[],eyeParts=[];
  for(const side of [-1,1]){
    const ear=joint(head,.145*side,.138,-.017);ear.rotation.z=-side*.18;
    make(ear,earGeo,shade,0,.068,0,.117,.20,.085);
    make(ear,earGeo,fur,0,.077,.019,.099,.18,.074);
    make(ear,earGeo,cream,0,.058,.063,.057,.122,.027);
    earJoints.push(ear);
    // Lower muzzle tufts, expressive black eyes and a tiny catchlight.
    const e=joint(head,.163*side,.014,.165);e.rotation.y=side*.47;
    ell(e,eyes,0,0,0,.032,.049,.024);ell(e,glint,-.006,.013,.021,.01,.013,.005);eyeParts.push(e);
    ell(head,fur,.16*side,-.105,.138,.092,.065,.12);
  }
  // A very small seafoam collar and brass tag read clearly against snow.
  const band=new T.Mesh(new T.TorusGeometry(.149,.028,7,20),mint);
  band.rotation.x=PI/2;band.position.set(0,.447,.25);rig.add(band);
  ell(rig,gold,0,.39,.393,.032,.042,.02);
  const limbs=[];
  for(const front of [true,false])for(const side of [-1,1]){
    const j=joint(rig,.136*side,.286,front?.235:-.212);
    ell(j,fur,0,-.091,0,.072,.14,.078);
    ell(j,shade,0,-.208,.035,.081,.076,.102);
    limbs.push(j);
  }
  // The characteristic thick, curled tail tapers to a cream tip.
  const tail=joint(rig,0,.395,-.315);
  const tailMid=joint(tail,0,0,-.12);tailMid.rotation.x=.62;
  ell(tailMid,fur,0,.025,-.1,.14,.13,.255);
  const end=joint(tailMid,0,.032,-.245);end.rotation.x=.51;
  ell(end,cream,0,.024,-.09,.116,.104,.185);
  const shadow=make(root,new T.CircleGeometry(.37,20),new T.MeshBasicMaterial({color:0x434e7b,transparent:true,opacity:.16,depthWrite:false}),0,.018,0,1,1.35,1);
  shadow.rotation.x=-PI/2;
  function pose(time,speed,rest=0,play=0,phase=0,air=0,hopVelocity=0){
    const stride=clamp(speed/8,0,1);const step=phase||time*12;
    const bounce=Math.abs(Math.sin(step))*.048*stride;
    rig.position.y=bounce-.055*rest+.046*play*Math.abs(Math.sin(time*8));
    rig.scale.y=1+.014*Math.sin(time*2.4)*(1-stride)-.07*rest;
    body.rotation.z=Math.sin(step)*.026*stride;head.rotation.x=.035*Math.sin(time*2)-.083*rest-.07*play;
    head.rotation.y=(1-stride)*(.09*Math.sin(time*1.73)+.13*play*Math.sin(time*3.1));
    limbs.forEach((leg,i)=>{leg.rotation.x=(i===0||i===3?1:-1)*Math.sin(step)*.61*stride+(i<2?-.22:.28)*rest;});
    tail.rotation.y=(.12+.26*stride)*Math.sin(time*(stride?6:2.1))+.17*play*Math.sin(time*11);
    tailMid.rotation.x=.62+.12*Math.sin(time*4.1)*stride-.17*rest;
    if(air>0){
      const up=clamp(hopVelocity/3,-1,1);
      rig.scale.y=1+.045*up;
      rig.position.y=air;
      head.rotation.x=-.08*up;
      limbs.forEach((leg,i)=>{leg.rotation.x=(i<2?-.47:.65)*(.75+.25*up);});
      tail.rotation.x=-.24*up;tail.rotation.y*=.5;
    }else tail.rotation.x=0;
    const blink=(time+1.12)%4.7; eyeParts.forEach(e=>e.scale.y=blink>4.51?clamp(Math.abs(blink-4.60)/.09,.11,1):1);
    earJoints.forEach((e,i)=>e.rotation.z=(i===0?1:-1)*(.18+.055*Math.sin(time*2.2+i)+.10*play));
  }
  return {root,rig,pose};
}

export function desiredFoxTarget(owner,side=1,distance=1.9) {
  const sn=Math.sin(owner.ry),cs=Math.cos(owner.ry);
  return {x:owner.x-side*cs*1.48-sn*distance,z:owner.z+side*sn*1.48-cs*distance};
}

function safePoint(owner,target,obstacles,groundY,range) {
 const point={...target};const max=Number.isFinite(range)?range:1e9;
 const L=Math.hypot(point.x,point.z);if(L>max-.4){point.x*= (max-.4)/L;point.z*= (max-.4)/L;}
 // Push away from scenery, with a margin for the smaller fox.
 for(let loop=0;loop<2;loop++) for(const c of obstacles||[]){
  const r=c[2]+.28,dx=point.x-c[0],dz=point.z-c[1],d=Math.hypot(dx,dz);
  if(d<r){const a=d>.01?Math.atan2(dx,dz):owner.ry+PI;point.x=c[0]+Math.sin(a)*r;point.z=c[1]+Math.cos(a)*r;}
 }
 const height=groundY(point.x,point.z,owner.gy||0);
 if(!Number.isFinite(height)||Math.abs(height-(owner.gy||0))>1.2)return null;
 return point;
}

export function createFoxFollower({T,scene,groundY,obstacles=[],range=()=>Infinity,canPrint=()=>true,initial=true,species="fox"}){
  if(!PET_SPECIES.includes(species))species="fox";
  const models=new Map();const modelFor=k=>{if(!models.has(k)){const m=makeBlenderPet(T,k);m.root.visible=false;models.set(k,m);}return models.get(k);};
  let fox=modelFor(species);scene.add(fox.root);fox.root.visible=false;
  // 36 reusable stamped paw shapes (one texture + one material per fade bucket).
  const shapes=[];
  function oval(x,y,rx,ry){const shape=new T.Shape();shape.moveTo(x+rx,y);shape.absellipse(x,y,rx,ry,0,TAU,false,0);shape.closePath();shapes.push(shape);}
  oval(0,-.035,.081,.068);
  for(const [x,y] of [[-.067,.047],[0,.071],[.067,.047]])oval(x,y,.033,.041);
  const stampGeo=new T.ShapeGeometry(shapes,8);
  const pawGroup=new T.Group();pawGroup.name='sv-arctic-fox-pawprints';scene.add(pawGroup);
  const stamps=Array.from({length:36},()=>{const m=new T.MeshBasicMaterial({color:0x929dbe,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});const o=new T.Mesh(stampGeo,m);o.rotation.x=-PI/2;o.visible=false;pawGroup.add(o);return {o,m,life:0};});
  let enabled=!!initial,ready=false,position={x:0,z:0},yaw=0,velocity=0,distRun=0,paw=0,index=0,idle=0,clock=0,phase=0,mode='hidden',lastOwner=null,hopHeight=0,hopVelocity=0,jumpStage=0,jumpEvents=0;
  const stopPrints=()=>{for(const p of stamps){p.life=0;p.o.visible=false;}};
  function resetHop(){hopHeight=0;hopVelocity=0;jumpStage=0;}
  // Called exclusively by the local player's accepted on-foot jump action.
  function jump(stage){
    if(!enabled||!Number.isInteger(stage)||stage<1||stage>2)return false;
    if(stage===1&&jumpStage!==0)return false;
    if(stage===2&&jumpStage!==1)return false;
    jumpStage=stage;jumpEvents++;
    hopHeight=Math.max(.025,hopHeight);
    hopVelocity=stage===1?3.25:3.0;
    idle=0;distRun=0;return true;
  }
  function setSpecies(next){
    if(!PET_SPECIES.includes(next)||species===next)return false;
    fox.root.visible=false;scene.remove(fox.root);species=next;fox=modelFor(species);
    scene.add(fox.root);fox.root.visible=false;ready=false;velocity=0;idle=0;distRun=0;mode='hidden';lastOwner=null;resetHop();stopPrints();return true;
  }
  function setEnabled(value){enabled=!!value;ready=false;resetHop();if(!enabled){fox.root.visible=false;stopPrints();mode='hidden';}}
  function step(owner,dt,opts={}){
    dt=clamp(Number(dt)||0,0,.075);clock+=dt;
    for(const p of stamps)if(p.life>0){p.life-=dt;p.o.visible=p.life>0;p.m.opacity=p.life>0?.40*Math.min(1,p.life/1.6):0;}
    if(!enabled||!opts.active||!owner){fox.root.visible=false;ready=false;velocity=0;idle=0;mode='hidden';lastOwner=null;resetHop();stopPrints();return;}
    const deltaOwner=lastOwner?Math.hypot(owner.x-lastOwner.x,owner.z-lastOwner.z):0;
    lastOwner={x:owner.x,z:owner.z};
    const target=[desiredFoxTarget(owner,1),desiredFoxTarget(owner,-1),desiredFoxTarget(owner,0,2.35)].map(p=>safePoint(owner,p,obstacles,groundY,range())).filter(Boolean)
      ;
    const desired=target[0]||{x:owner.x-Math.sin(owner.ry)*1.1,z:owner.z-Math.cos(owner.ry)*1.1};
    if(!ready||deltaOwner>12||Math.hypot(owner.x-position.x,owner.z-position.z)>10.5){
      if(ready)resetHop();
      position={...desired};yaw=owner.ry;velocity=0;distRun=0;idle=0;ready=true;stopPrints();}
    const dx=desired.x-position.x,dz=desired.z-position.z,d=Math.hypot(dx,dz),moving=!!owner.moving||d>.50;
    let travel=0;
    if(d>.15){
      const maxV=owner.moving?18:5.3;
      const proposed=Math.min(d,maxV*dt,(1-Math.exp(-dt*6.7))*d);
      const old={...position},p=safePoint(owner,{x:position.x+dx/d*proposed,z:position.z+dz/d*proposed},obstacles,groundY,range());
      if(p){position=p;travel=Math.hypot(position.x-old.x,position.z-old.z);}
      if(travel>.004)yaw+=angleDiff(yaw,Math.atan2(position.x-old.x,position.z-old.z))*(1-Math.exp(-dt*11));
    }else yaw+=angleDiff(yaw,(owner.ry+.42*Math.sin(clock*.7)))*(1-Math.exp(-dt*2.6));
    velocity+=(travel/Math.max(.001,dt)-velocity)*(1-Math.exp(-dt*10));
    // Analytic integration preserves a small ballistic arc across low frame rates.
    if(hopHeight>0){
      hopHeight+=hopVelocity*dt-.5*8*dt*dt;hopVelocity-=8*dt;
      if(hopHeight<=0){hopHeight=0;hopVelocity=0;distRun=0;}
    }
    if(!owner.jumpCount&&hopHeight===0)jumpStage=0;
    // Player may land quickly on a ledge; next grounded hop must still be accepted.
    if(!owner.jumpCount&&jumpStage!==0&&hopHeight>0){resetHop();distRun=0;}
    idle=moving||hopHeight>0?0:idle+dt;const rest=idle>=2.5&&idle%8<6.7?Math.min(1,(idle-2.5)*3):0,play=idle>=6.7&&idle%8>=6.7?1:0;
    const ground=groundY(position.x,position.z,owner.gy||0);
    fox.root.position.set(position.x,Number.isFinite(ground)?ground:owner.gy||0,position.z);
    fox.root.rotation.y=yaw;fox.root.visible=true;
    phase+=Math.max(.001,travel)*7.6;fox.pose(clock,velocity,rest,play,phase,hopHeight,hopVelocity);
    mode=hopHeight>0?(jumpStage===2?'double-jump':'jump'):velocity>1?'walk':rest>0?'rest':play?'play':'idle';
    if(hopHeight===0&&canPrint(position.x,position.z,ground)&&travel>0){distRun+=travel;
      if(distRun>=.64){distRun%=.64;const side=paw++%2===0?-1:1,forward=paw%4<2?.10:-.19;
       const x=position.x+Math.cos(yaw)*side*.14+Math.sin(yaw)*forward,z=position.z-Math.sin(yaw)*side*.14+Math.cos(yaw)*forward,p=stamps[index++%stamps.length];
       p.o.position.set(x,groundY(x,z,owner.gy||0)+.035,z);p.o.rotation.set(-PI/2,0,-yaw);p.o.visible=true;p.life=5.5;p.m.opacity=.4;
      }
    }
  }
  function status(){return {species,enabled,visible:fox.root.visible,x:position.x,z:position.z,y:fox.root.position.y+hopHeight,groundY:fox.root.position.y,hopHeight,jumpStage,jumpEvents,mode,pawprints:stamps.filter(x=>x.life>0).length};}
  return {step,setEnabled,setSpecies,status,jump,get fox(){return fox;}};
}
