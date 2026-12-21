// Public, local-only display. Visitors share the KST clock and one physical plaza launch site.
import {showPhase,NEW_YEAR_START,NEW_YEAR_END,DAILY_SHOW_SECONDS} from './new-year-world-show.mjs?v=festival1218';
import {createChristmasDownpour,christmasPhase} from './christmas-outdoor.mjs?v=public20261217';
import {createFestiveFall} from './festive-fall.mjs?v=festival1218';

const LEAD=10000;
const OPENING_SECONDS=18;
export function codexLoopPhase(seconds){return Number.isFinite(seconds)&&seconds>=0?seconds%OPENING_SECONDS:-1;}
export const TREE_FIREWORK_SKY=Object.freeze([0,97,-23]);
const DAY=86_400_000;
export const FESTIVAL_START=Date.parse('2026-12-24T00:00:00+09:00');
export const FESTIVAL_END=Date.parse('2027-01-04T00:00:00+09:00');
export const DAILY_START_OFFSET=20*60*60*1000;
export function festivalPhase(wall){
 const elapsed=wall-FESTIVAL_START;
 if(!Number.isFinite(elapsed)||elapsed<0||wall>=FESTIVAL_END)return null;
 const withinDay=elapsed%DAY;
 const dailyMs=withinDay-DAILY_START_OFFSET;
 return {seconds:withinDay/1000,daily:dailyMs>=0&&dailyMs<DAILY_SHOW_SECONDS*1000?{seconds:dailyMs/1000}:null};
}
const GREETING_MS=4500;
export function holidayStatus(wall,started,outdoors,visible){
 const christmas=christmasPhase({wallNow:wall,monoNow:0});
 const newYear=showPhase({wallNow:wall,monoNow:0,visible});
 const festival=festivalPhase(wall);
 const daily=festival?.daily??null;
 const allow=started&&outdoors&&visible;
 const until=NEW_YEAR_START-wall;
 let label='',number='';
 if(started&&visible&&until>0&&until<=LEAD){
  label='새해 카운트다운';number=String(Math.ceil(until/1000));
 }else if(started&&visible&&newYear&&wall-NEW_YEAR_START<GREETING_MS){label='2027 새해 복 많이 받으세요!';}
 else if(started&&visible&&daily&&daily.seconds<4.5){label='별빛 점등식 불꽃놀이';}
 const hint=!label?'':outdoors?'광장에서 시점을 위로 올려 보세요':'밖으로 나가면 불꽃을 볼 수 있어요';
 return {christmas:allow?christmas:null,newYear:allow?newYear:null,festival:allow?festival:null,daily:allow?daily:null,label,number,hint,banner:wall<FESTIVAL_END,showChristmasNotice:wall<CHRISTMAS_NOTICE_END,showNewYearNotice:wall<NEW_YEAR_END};
}
const CHRISTMAS_NOTICE_END=Date.parse('2026-12-26T00:00:00+09:00');
export function createVillageHoliday(T,scene,renderer,camera,groundY,motion,options={}){
 const downpour=createChristmasDownpour(T,scene,renderer,camera,options);
 const seasonal=createFestiveFall(T,scene,renderer,camera,{lowPower:options.lowPower,seasonal:true});
 const newYearFall=createFestiveFall(T,scene,renderer,camera,{lowPower:options.lowPower});
 const codex=createCodexOpening(T,scene,camera,TREE_FIREWORK_SKY,options.lowPower);
 const {notice,christmasLine,newYearLine,panel,label,number,hint}=options;
 const previewLink=typeof location!=='undefined'&&new URLSearchParams(location.search).get('fireworks')==='dev';
 // Use the game's already verified developer session, not a separate auth observer.
 let preview=previewLink,button,epoch=null,developerShow=null;
 const allowed=()=>options.canPreview?.()===true;
 function stopPreview(){
  preview=false;epoch=null;
  if(button)button.textContent='🎆 폭죽 다시 보기';
 }
 function startPreview(){
  if(!allowed())return false;
  preview=true;epoch=null;
  if(button)button.textContent='폭죽 2배 · 관람 종료';
  return true;
 }
 function previewFrame(open){
  if(!allowed()){
   if(button)button.style.display='none';
   epoch=null;
   return false;
  }
  if(!button&&open){
   button=document.createElement('button');
   button.type='button';
   button.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 70px);left:50%;transform:translateX(-50%);z-index:2147483646;background:#101d38e6;color:white;border:1px solid #ffdf94;border-radius:24px;padding:10px 16px;font:bold 14px system-ui;white-space:nowrap;pointer-events:auto';
   button.textContent=preview?'폭죽 2배 · 관람 종료':'🎆 폭죽 미리보기';
   button.onclick=()=>{if(allowed()){if(preview)stopPreview();else startPreview();}};
   document.body.appendChild(button);
  }
  if(button){button.style.display=open?'block':'none';button.style.top=preview?'82%':'calc(env(safe-area-inset-top,0px) + 70px)';}
  if(!open||!preview){epoch=null;return false;}
  const now=performance.now();
  if(epoch===null)epoch=now;
  camera.position.set(0,24,125);
  camera.lookAt(0,73,0);
  camera.updateMatrixWorld();
  codex.hide();
  developerShow??=createDeveloperShow(T,scene,camera,TREE_FIREWORK_SKY,options.lowPower);
  developerShow.draw(codexLoopPhase((now-epoch)/1000),motion(),true);
  return true;
 }
 let last='',lastNotice;
 function updateDOM(view){
  // Hide the notice once the event has ended, including for a tab kept open.
  const nkey=String(view.banner)+String(view.showChristmasNotice)+String(view.showNewYearNotice);
  if(nkey!==lastNotice){
   lastNotice=nkey;
   if(notice)notice.hidden=!view.banner;
   if(christmasLine)christmasLine.hidden=!view.showChristmasNotice;
   if(newYearLine)newYearLine.hidden=!view.showNewYearNotice;
  }
  const key=view.label+'|'+view.number+'|'+view.hint;
  if(key===last)return;
  last=key;
  if(panel)panel.hidden=!view.label;
  if(label)label.textContent=view.label;
  if(number)number.textContent=view.number;
  if(hint)hint.textContent=view.hint;
 }
 return {startPreview,stopPreview,step({wall=Date.now(),started=false,outdoors=false,visible=true}={}){
  const view=holidayStatus(wall,started,outdoors,visible);
  updateDOM(view);
  const reduced=motion();
  if(view.christmas)downpour.draw(view.christmas.seconds,reduced);else downpour.hide();
  if(view.festival&&!view.christmas&&!view.newYear)seasonal.draw(view.festival.seconds,reduced);else seasonal.hide();
  const dailyLead=view.festival && view.festival.seconds>=DAILY_START_OFFSET/1000-20 && view.festival.seconds<DAILY_START_OFFSET/1000+DAILY_SHOW_SECONDS;
  if(dailyLead||Math.abs(wall-NEW_YEAR_START)<20000||view.newYear)codex.preload();
  if(previewFrame(started&&outdoors&&visible)){newYearFall.hide();return;}
  developerShow?.hide();
  if(view.newYear){
   newYearFall.draw(view.newYear.seconds,reduced);
   codex.draw(codexLoopPhase(view.newYear.seconds),reduced);
  }else{
   newYearFall.hide();
   if(view.daily)codex.draw(codexLoopPhase(view.daily.seconds),reduced);
   else codex.hide();
  }
 }};
}

function createCodexOpening(T,scene,camera,anchor,lowPower){
 let mesh,ctx,texture,previous=-1,light;
 function preload(){
  if(mesh)return;
  const canvas=document.createElement('canvas'),size=lowPower?512:1024;
  canvas.width=canvas.height=size;
  ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.scale(size/560,size/560);ctx.translate(40,44);
  texture=new T.CanvasTexture(canvas);
  texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
  mesh=new T.Mesh(new T.PlaneGeometry(118,118),new T.MeshBasicMaterial({
   map:texture,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,toneMapped:false
  }));
  mesh.position.set(...anchor);mesh.visible=false;mesh.renderOrder=13;
  scene.add(mesh);
  light=new T.PointLight(0xff9955,0,50);light.position.set(0,19,0);scene.add(light);
 }
 function hide(){if(mesh){mesh.visible=false;light.intensity=0;previous=-1;}}
 function draw(time,reduced,scale=1){
  if(!(time>=0))return hide();
  preload();if(!mesh)return;
  mesh.scale.setScalar(scale);mesh.quaternion.copy(camera.quaternion);mesh.visible=true;
  mesh.material.opacity=reduced?.48:1;
  const tick=Math.floor(time*(lowPower?20:30));
  if(tick===previous)return;
  previous=tick;light.intensity=0;
  ctx.clearRect(-40,-44,560,560);
  paint(ctx,time,(color,power)=>{
   if(!reduced&&power*.68>light.intensity){light.color.set(color);light.intensity=power*.68;}
  });
  texture.needsUpdate=true;
 }
 return {preload,draw,hide};
}
function paint(c,time,reflect){
let w=480,h=844,t=time%18,seed=428,r=()=>((seed=seed*16807%2147483647)/2147483647),pi=Math.PI*2
function glow(x,y,d,col,k){let g=c.createRadialGradient(x,y,0,x,y,d);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.globalAlpha=k;c.fillStyle=g;c.fillRect(x-d,y-d,d*2,d*2);c.globalAlpha=1}
c.globalCompositeOperation='lighter'
let colors=['#ff496f','#ffd375','#53ffce','#62aaff','#da70ff','#ff8f49']
function shell(start,x,y,size,id,n=165,willow=false){
let a=t-start;seed=234+Math.floor(start*100)
if(a<-.95||a>4.4)return
if(a<0){for(let j=0;j<34;j++){let u=-a+j*.008;if(u>1)break;glow(x+Math.sin(u*6)*7,y+(501-y)*u**1.6,4,'#ffba55',1-j/34)}return}
let col=colors[id%6],power=Math.exp(-a*1.7)
glow(x,y,size*1.6,col,power*.56);glow(x,y,61,'#fff3ce',Math.exp(-a*8))
reflect(col,power)
for(let i=0;i<n;i++){
let theta=i*2.39996,cos=1-2*(i+.5)/n,rad=Math.sqrt(1-cos*cos)*size*(.83+.23*r()),dx=rad*Math.cos(theta),dy=rad*Math.sin(theta),life=(willow?3.7:2.25)*(.68+.48*r()),cl=id===6?colors[i%6]:r()<.18?'#fff1c0':col
if(a>life)continue
let k=(1-a/life)**.64*(.83+.17*Math.sin(a*14+i)),steps=willow?16:9
c.beginPath()
for(let j=0;j<=steps;j++){let u=Math.max(0,a-j*(willow?.054:.029)),s=1-Math.exp(-u*1.92),xx=x+dx*s,yy=y+dy*s+(willow?14:8)*u*u
if(!j){c.moveTo(xx,yy);c.globalAlpha=k;c.fillStyle=cl;c.fillRect(xx-1.5,yy-1.5,3,3);if(i%3===0)glow(xx,yy,6,cl,.62*k)}
else c.lineTo(xx,yy)}
c.globalAlpha=k*.84;c.lineWidth=1.1;c.strokeStyle=cl;c.stroke()
}c.globalAlpha=1}
shell(1,240,236,210,6,350);shell(1.55,240,236,92,0)
for(let i=0;i<5;i++)shell(3.8+i*.32,68+i*86,313-87*Math.sin(i*.79),88,i,110)
shell(7,230,183,196,1,260,true)
for(let i=0;i<6;i++)shell(9.3+i*.17,240+145*Math.cos(i*pi/6),246+112*Math.sin(i*pi/6),61,i,64)
for(let i=0;i<9;i++)shell(12+i*.3,83+i%3*153,330-Math.floor(i/3)*95,110,i%6,96)
shell(14.7,240,207,213,1,290,true)
}

function createDeveloperShow(T,scene,camera,anchor,lowPower){
 let mesh,ctx,texture,previous=-1,light;
 function preload(){
  if(mesh)return;
  const canvas=document.createElement('canvas'),size=lowPower?768:1120;
  canvas.width=canvas.height=size;
  ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.scale(size/560,size/560);ctx.translate(40,44);
  texture=new T.CanvasTexture(canvas);
  texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
  mesh=new T.Mesh(new T.PlaneGeometry(118,118),new T.MeshBasicMaterial({
   map:texture,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,toneMapped:false
  }));
  mesh.position.set(...anchor);mesh.visible=false;mesh.renderOrder=13;
  scene.add(mesh);
  light=new T.PointLight(0xff9955,0,50);light.position.set(0,19,0);scene.add(light);
 }
 function hide(){if(mesh){mesh.visible=false;light.intensity=0;previous=-1;}}
 function draw(time,reduced,framed=false){
  if(!(time>=0))return hide();
  preload();if(!mesh)return;
  // Let the outer ring extend past the sides on portrait displays.
  let scale=4.30;
  if(framed){
   const depth=-mesh.position.clone().applyMatrix4(camera.matrixWorldInverse).z;
   const height=2*depth/camera.projectionMatrix.elements[5];
   scale=height*Math.min(camera.aspect*3.24,1.80)*(560/480)/118;
  }
  mesh.scale.setScalar(scale);mesh.quaternion.copy(camera.quaternion);mesh.visible=true;
  mesh.material.opacity=reduced?.48:1;
  const tick=Math.floor(time*(lowPower?20:30));
  if(tick===previous)return;
  previous=tick;light.intensity=0;
  ctx.clearRect(-40,-44,560,560);
  paintDeveloper(ctx,time,(color,power)=>{
   if(!reduced&&power*.68>light.intensity){light.color.set(color);light.intensity=power*.68;}
  });
  texture.needsUpdate=true;
 }
 return {preload,draw,hide};
}
function paintDeveloper(c,time,reflect){
let w=480,h=844,t=time%18,seed=428,r=()=>((seed=seed*16807%2147483647)/2147483647),pi=Math.PI*2
function glow(x,y,d,col,k){let g=c.createRadialGradient(x,y,0,x,y,d);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.globalAlpha=k;c.fillStyle=g;c.fillRect(x-d,y-d,d*2,d*2);c.globalAlpha=1}
c.globalCompositeOperation='lighter'
let colors=['#ff496f','#ffd375','#53ffce','#62aaff','#da70ff','#ff8f49']
function shell(start,x,y,size,id,n=165,willow=false){
let a=t-start;seed=234+Math.floor(start*100)
if(a<-.95||a>4.4)return
if(a<0){for(let j=0;j<34;j++){let u=-a+j*.008;if(u>1)break;glow(x+Math.sin(u*6)*7,y+(501-y)*u**1.6,4,'#ffba55',1-j/34)}return}
let col=colors[id%6],power=Math.exp(-a*1.7)
glow(x,y,size*1.6,col,power*.56);glow(x,y,61,'#fff3ce',Math.exp(-a*8))
reflect(col,power)
for(let i=0;i<n;i++){
let theta=i*2.39996,cos=1-2*(i+.5)/n,rad=Math.sqrt(1-cos*cos)*size*(.83+.23*r()),dx=rad*Math.cos(theta),dy=rad*Math.sin(theta),life=(willow?3.7:2.25)*(.68+.48*r()),cl=id===6?colors[i%6]:r()<.18?'#fff1c0':col
if(a>life)continue
let k=(1-a/life)**.64*(.83+.17*Math.sin(a*14+i)),steps=willow?16:9
c.beginPath()
for(let j=0;j<=steps;j++){let u=Math.max(0,a-j*(willow?.054:.029)),s=1-Math.exp(-u*1.92),xx=x+dx*s,yy=y+dy*s+(willow?14:8)*u*u
if(!j){c.moveTo(xx,yy);c.globalAlpha=k;c.fillStyle=cl;c.fillRect(xx-2.2,yy-2.2,4.4,4.4);if(i%3===0)glow(xx,yy,9,cl,.8*k)}
else c.lineTo(xx,yy)}
c.globalAlpha=k*.84;c.lineWidth=1.8;c.strokeStyle=cl;c.stroke()
}c.globalAlpha=1}
shell(1,240,236,210,6,460);shell(1.55,240,236,126,0);shell(1.97,240,236,58,1,92)
for(let i=0;i<5;i++)shell(3.8+i*.32,154+i*43,274-44*Math.sin(i*.79),88,i,110)
shell(7,235,210,196,1,260,true)
for(let i=0;i<6;i++)shell(9.3+i*.17,240+73*Math.cos(i*pi/6),241+56*Math.sin(i*pi/6),61,i,64)
for(let i=0;i<9;i++)shell(12+i*.3,162+i%3*76.5,283-Math.floor(i/3)*47.5,110,i%6,96)
shell(14.7,240,222,213,1,380,true);shell(15.42,240,236,68,6,120)
}
