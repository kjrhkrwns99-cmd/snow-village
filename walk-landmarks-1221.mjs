export const WALK_KEY='winter-walk-landmarks-v1';
export const WALK_RADIUS=6.5;
export function createTracker(stops,{load,save}={}){
 const valid=new Set(stops.map(p=>p.id));
 let ids=[];
 try{const src=JSON.parse(load?.(WALK_KEY)||'[]');if(Array.isArray(src))ids=src.filter(p=>valid.has(p));}catch{}
 const done=new Set(ids);
 let prior=null;
 const nearest=({x,z})=>{
  let found=null,dist=Infinity;
  for(const stop of stops){if(done.has(stop.id))continue;const d=Math.hypot(stop.x-x,stop.z-z);if(d<dist){dist=d;found=stop;}}
  return found&&{stop:found,dist};
 };
 return {done,nearest,
  get complete(){return done.size===valid.size;},
  reset(){done.clear();prior=null;try{save?.(WALK_KEY,'[]');}catch{}},
  step(p){
   if(!p.eligible||!Number.isFinite(p.x)||!Number.isFinite(p.z)){prior=null;return;}
   const moved=prior&&Math.hypot(p.x-prior.x,p.z-prior.z);prior={x:p.x,z:p.z};
   if(!p.walking||moved<=.002||moved>2)return;
   const next=nearest(p);if(!next||next.dist>WALK_RADIUS)return;
   done.add(next.stop.id);
   try{save?.(WALK_KEY,JSON.stringify([...done]));}catch{}
   return next.stop;
  }
 };
}

export function mountWalk({T,scene,stops,player,groundY,toast,status,dayMotion,storage}){
 const tracker=createTracker(stops,{load:k=>storage.getItem(k),save:(k,v)=>storage.setItem(k,v)});
 let active=false,paintAt=0,pulseEnd=0,ending=null,mapAt=0,lastMessage='';
 const reduced=()=>dayMotion.matches;
 const geometries={
  base:new T.RingGeometry(2.85,3.06,32),
  glow:new T.RingGeometry(2.3,3.16,32),
  gem:new T.OctahedronGeometry(.63,0),
  spark:new T.OctahedronGeometry(.32,0)
 };
 const colors=[0xffce74,0xffa36c,0x8ff2d6,0xefbbff,0x86d5ff,0x99e7b7];
 const basic=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:opacity!==1,opacity,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const groups=stops.map((s,i)=>{
  const g=new T.Group(),color=colors[i%colors.length],y=groundY(s.x,s.z,0);
  const base=new T.Mesh(geometries.base,basic(color,.83));base.rotation.x=-Math.PI/2;
  const glow=new T.Mesh(geometries.glow,basic(color,.20));glow.rotation.x=-Math.PI/2;glow.position.y=.012;
  const gem=new T.Mesh(geometries.gem,basic(color));gem.position.y=2.15;
  g.position.set(s.x,(Number.isFinite(y)?y:0)+.075,s.z);g.add(glow,base,gem);g.visible=false;scene.add(g);
  return {g,s,base,glow,gem};
 });
 const burst=new T.Group();
 for(let i=0;i<10;i++){const m=new T.Mesh(geometries.spark,basic(colors[i%colors.length]));burst.add(m);}
 burst.visible=false;scene.add(burst);
 status.hidden=true;
 const title=status.querySelector('strong'),label=status.querySelector('span'),steps=status.querySelector('i');
 function render(){
  const next=tracker.nearest(player),p=tracker.done.size+'/'+stops.length;
  const headline=tracker.complete?'✦ 겨울길 별빛 메달':'겨울 마을 산책 · '+p;
  const line=next?next.stop.icon+' '+next.stop.name+' · 직선 '+Math.max(1,Math.round(next.dist))+'m':'명소 여섯 곳의 도장을 모두 모았어요!';
  if(title.textContent!==headline)title.textContent=headline;
  if(label.textContent!==line)label.textContent=line;
  steps.textContent=tracker.complete?'✓':p;
  status.dataset.completed=String(tracker.complete);
 }
 function mapTick(t,button,line,draw){
  if(t>=mapAt){mapAt=t+.25;
   const next=tracker.nearest(player);
   button.textContent=tracker.complete?'✦ 별빛 메달 획득 · 다시 산책하기':active?'산책 중 '+tracker.done.size+'/'+stops.length+' · '+next.stop.name+' 방향 보기':'겨울 마을 산책 시작 · 6곳';
   line.setAttribute('visibility',active&&next?'visible':'hidden');if(active&&next)draw(player,next.stop);}
 }
 return {mapTick,tracker,
  start(){if(tracker.complete)tracker.reset();active=true;paintAt=0;mapAt=0;render();},
  step(t,eligible,walking,hudAllowed){
   status.hidden=!active||!hudAllowed;
   if(!active)return;
   const taken=tracker.step({...{x:player.x,z:player.z},eligible,walking});
   const target=tracker.nearest(player)?.stop;
   if(taken){
    const won=tracker.complete;
    toast(won?'🏅 겨울길 별빛 메달을 받았어요!':'✦ '+taken.name+' 도장 '+tracker.done.size+'/'+stops.length);
    pulseEnd=t+(won?2.6:1.15);ending=won;lastMessage=taken.id;
    burst.position.set(player.x,player.y+1.1,player.z);render();
   }
   if(t>=paintAt){paintAt=t+.25;render();}
   for(const {s,g,base,glow,gem} of groups){
    const pulse=lastMessage===s.id&&t<pulseEnd;
    g.visible=eligible&&(pulse||(!tracker.done.has(s.id)&&Math.hypot(player.x-s.x,player.z-s.z)<(s===target?63:27)));
    if(!g.visible)continue;
    let wave=reduced()?.5:.5+.5*Math.sin(t*4);
    if(pulse)wave=.88;
    const focus=s===target||pulse;
    glow.material.opacity=(focus?.22:.10)+wave*(focus?.22:.09);
    base.material.opacity=focus?.92:.59;
    gem.position.y=2.05+(reduced()?0:wave*.24);gem.rotation.y=reduced()?0:t*1.7;
   }
   burst.visible=!reduced()&&hudAllowed&&t<pulseEnd;
   if(burst.visible){
    const span=ending?2.6:1.15,u=Math.max(0,1-(pulseEnd-t)/span);
    burst.children.forEach((m,i)=>{
     const a=i*Math.PI/5;
     const r=(ending?5.3:3.1)*u;
     m.position.set(Math.cos(a)*r,Math.sin(u*Math.PI)*1.45+i%3*.27,Math.sin(a)*r);
     m.scale.setScalar(Math.max(.01,(1-u)*(ending?1.4:.8)));
    });
   }
  }
 };
}
