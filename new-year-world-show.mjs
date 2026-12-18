// Owner-facing test: a spatial, silent fireworks show. No media, networking or storage.
import {createFestiveFall} from './festive-fall.mjs?v=3';
export const NEW_YEAR_START=Date.parse('2027-01-01T00:00:00+09:00');
export const SHOW_MS=64_000;
export const NEW_YEAR_END=NEW_YEAR_START+SHOW_MS;
export const DAILY_SHOW_SECONDS=18;
export const RISE=1.31;
export const TAIL_LIFE=6.8;
export const BANK_TIMES=Object.freeze([0,7.1,14.2,21.35,28.48,35.75,42.86,50.03,57.34]);
// Four distinct rows of five. Start near center, alternate fronts/backs, then open the edges.
const ROWS=[
 [0,-.5],[0,.5],[0,-1.5],[0,1.5],
 [-1,-.5],[1,.5],[-1,1.5],[1,-1.5],
 [1,-.5],[-1,.5],[1,1.5],[-1,-1.5],
 [-2,-.5],[2,.5],[-2,-1.5],[2,1.5],
 [2,-.5],[-2,.5],[2,-1.5],[-2,1.5]
];
const COLORS=[[1,.81,.46],[1,.57,.39],[.80,.94,1],[.98,.74,.87],[.81,.97,.74],[1,.90,.68]];
export const SHELLS=Object.freeze(BANK_TIMES.flatMap((at,bank)=>{
 const pace=bank===8?.148:bank%3===0?.157:bank%3===1?.174:.152, mirror=bank%2?-1:1;
 const shots=ROWS.map(([x,y],n)=>Object.freeze({
  at:at+n*pace+.035*Math.sin(n*1.85+bank)*(n?1:0),bank,n, side:x*mirror,row:y, link:false,
  rise:RISE+(n===0?0:.06*y), color:(bank*2+n*3+Math.floor(n/2))%COLORS.length,
  scale:1.22+((n*3+bank)%7)*.033+(bank===8?.12:0)
 }));
 if(bank<8)shots.push(Object.freeze({at:at+4.83,bank,n:20,side:mirror*.53,row:-.5,link:true,rise:1.03,
  color:(bank+3)%COLORS.length,scale:.72}));
 return shots;
}).map((s,i)=>Object.freeze({...s,i})));
export function shellOffsets(s){
 const sideways=s.side*6.75+[-1.74,.86,-.86,1.74][s.row+1.5], high=s.row*5.65+(s.link?-2:0);
 return {sideways, high, depth:s.row*5.95+Math.sin(s.bank*.78+s.n)*1.20};
}
export function shellPositions(s,launch,origin,apex){
 const {sideways,high,depth}=shellOffsets(s);
 origin[0]=launch.origin[0]+launch.right[0]*sideways*.83+launch.forward[0]*depth;
 origin[1]=s.link?launch.origin[1]:(launch.grounds?.[s.row+1.5]?.[Math.round(s.side)+2]??launch.origin[1]);
 origin[2]=launch.origin[2]+launch.right[1]*sideways*.83+launch.forward[1]*depth;
 apex[0]=launch.apex[0]+launch.right[0]*sideways+launch.forward[0]*depth;
 apex[1]=launch.apex[1]+high;
 apex[2]=launch.apex[2]+launch.right[1]*sideways+launch.forward[1]*depth;
}
export function showPhase({wallNow,monoNow,manualStart=null,owner=true,visible=true}){
 if(owner!==true||!visible)return null;
 const elapsed=Number.isFinite(manualStart)?monoNow-manualStart:wallNow-NEW_YEAR_START;
 if(!Number.isFinite(elapsed)||elapsed<0||elapsed>=SHOW_MS)return null;
 return {seconds:elapsed/1000,manual:Number.isFinite(manualStart)};
}
export function activeShells(seconds){
 return SHELLS.filter(s=>seconds>=s.at&&seconds-s.at<s.rise+(s.link?4.2:TAIL_LIFE+1.2));
}
function rand(seed){let t=seed>>>0;return ()=>{t=(Math.imul(t,1664525)+1013904223)>>>0;return t/4294967296;};}
const TAU=Math.PI*2;
function buildStars(n,seed){
 const rng=rand(seed);
 return Array.from({length:n},(_,i)=>{
  const a=i*2.39996322972865+(rng()-.5)*.32, j=(rng()-.42)*1.53;
  const r=Math.sqrt(Math.max(.08,1-j*j)), v=14.3+rng()*10.8;
  return {x:Math.cos(a)*r*v,y:j*v*.91+2.6,z:Math.sin(a)*r*v,drag:.64+rng()*.29,
   trail:.88+rng()*.94,life:4.1+rng()*2.7,light:.71+rng()*.28,phase:rng()*TAU};
 });
}
export function cometPosition(out,age,origin,apex,rise=RISE){
 const u=Math.max(0,Math.min(1,age/rise)),y=1-Math.pow(1-u,1.37);
 out[0]=origin[0]+(apex[0]-origin[0])*u;
 out[1]=origin[1]+(apex[1]-origin[1])*y;
 out[2]=origin[2]+(apex[2]-origin[2])*u;
 return out;
}
export function sparkPosition(out,age,star,apex,scale=1){
 const a=Math.max(0,age),d=(1-Math.exp(-a*star.drag))/star.drag;
 out[0]=apex[0]+star.x*d*scale+.16*a*a;
 out[1]=apex[1]+star.y*d*scale-1.74*a*a;
 out[2]=apex[2]+star.z*d*scale+.12*a*a;
 return out;
}

const HEAD_V=`
 attribute vec3 aTone;attribute float aRadius;uniform float uPx;
 varying vec3 fTone;
 void main(){
  vec4 mv=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp(aRadius*uPx/max(1.,-mv.z),1.,12.);
  fTone=aTone;
 }
`;
const HEAD_F=`
 varying vec3 fTone;
 void main(){
  float d=length((gl_PointCoord-.5)*2.);
  float a=(1.-smoothstep(.03,.91,d))*.94;
  if(a<.021||dot(fTone,vec3(.333))<.013)discard;
  gl_FragColor=vec4(fTone,a);
 }
`;
export function createWorldShow(T,scene,renderer,camera,{lowPower=true}={}){
 const falling=createFestiveFall(T,scene,renderer,camera,{lowPower});
 const starCount=lowPower?19:34,sections=lowPower?7:9,maxShots=48,limit=maxShots*starCount*sections;
 const data=SHELLS.map(s=>buildStars(starCount,20270101+s.i*5279));
 const p=[0,0,0],q=[0,0,0],o=[0,0,0],a=[0,0,0],probe=new T.Vector2();
 let tails=null,heads=null,lastSlot=-1,lastAnchor=null,lastCalm=false,lastShort=false;
 function create(){
  const attr=(n,d)=>new T.BufferAttribute(new Float32Array(n*d),d).setUsage(T.DynamicDrawUsage);
  const tg=new T.BufferGeometry(),tp=attr(limit*2,3),tc=attr(limit*2,3);
  tg.setAttribute('position',tp);tg.setAttribute('color',tc);tg.setDrawRange(0,0);
  const line=new T.LineSegments(tg,new T.LineBasicMaterial({vertexColors:true,transparent:true,
   depthTest:true,depthWrite:false,blending:T.AdditiveBlending}));
  line.name='nye-64s-world-willow-trails';line.renderOrder=11;line.frustumCulled=false;
  const hg=new T.BufferGeometry(),hp=attr(maxShots*starCount,3),hc=attr(maxShots*starCount,3),hr=attr(maxShots*starCount,1);
  hg.setAttribute('position',hp);hg.setAttribute('aTone',hc);hg.setAttribute('aRadius',hr);hg.setDrawRange(0,0);
  const hm=new T.ShaderMaterial({uniforms:{uPx:{value:680}},vertexShader:HEAD_V,fragmentShader:HEAD_F,
   transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending});
  const point=new T.Points(hg,hm);point.name='nye-64s-world-ember-heads';point.renderOrder=12;point.frustumCulled=false;
  scene.add(line,point);tails={obj:line,g:tg,p:tp,c:tc};heads={obj:point,g:hg,p:hp,c:hc,r:hr};
 }
 function hide(){
  falling.hide();
  if(!tails)return;
  tails.obj.visible=heads.obj.visible=false;
  lastSlot=-1;
 }
 function draw(seconds,launch,calm=false,official=false,short=false){
  const duration=short?DAILY_SHOW_SECONDS:SHOW_MS/1000;
  if(!launch||seconds<0||seconds>=duration){hide();return;}
  if(!tails)create();
  tails.obj.visible=heads.obj.visible=true;
  // Lower-motion mode preserves the actual moving launch and fall at gentler density.
  const slot=Math.floor(seconds*(calm?22:lowPower?25:32));
  if(slot===lastSlot&&lastAnchor===launch&&lastCalm===calm&&lastShort===short)return;
  lastSlot=slot;lastAnchor=launch;lastCalm=calm;lastShort=short;
  const stage=seconds;
  renderer.getDrawingBufferSize(probe);
  heads.obj.material.uniforms.uPx.value=probe.y*.5/(Math.tan(camera.fov*Math.PI/360)||.6);
  const colorFade=Math.min(1,(duration-seconds)*1.10)*(calm?.74:1);
  let ti=0,hi=0;
  function trail(x,y,col,v,w){
   if(ti+1>=tails.p.count)return;
   tails.p.setXYZ(ti,x[0],x[1],x[2]);tails.c.setXYZ(ti++,col[0]*v,col[1]*v,col[2]*v);
   tails.p.setXYZ(ti,y[0],y[1],y[2]);tails.c.setXYZ(ti++,col[0]*w,col[1]*w*.89,col[2]*w*.74);
  }
  function spark(x,col,v,r){
   if(hi>=heads.p.count)return;
   heads.p.setXYZ(hi,x[0],x[1],x[2]);heads.c.setXYZ(hi,col[0]*v,col[1]*v,col[2]*v);heads.r.setX(hi++,r);
  }
  for(const s of SHELLS){
   if(short&&(s.bank>1||s.link||s.n%3!==0))continue;
   const lead=official&&s.i===0?s.rise:0, age=stage-s.at+lead;
   if(age<0||age>s.rise+(s.link?4.2:TAIL_LIFE+1.2))continue;
   const col=COLORS[s.color],shellGlow=s.link?.71:.86+((s.n+s.bank)%4)*.045;
   shellPositions(s,launch,o,a);
   if(age<s.rise){
    cometPosition(p,age,o,a,s.rise);
    spark(p,col,Math.min(1,age*17+.30)*colorFade*shellGlow,s.link?.64:.94);
    for(let k=0;k<sections;k++){
     cometPosition(p,age-k*.037,o,a,s.rise);cometPosition(q,age-(k+1)*.037,o,a,s.rise);
     const decay=1-k/sections;trail(p,q,col,decay*.86*colorFade*shellGlow,decay*.66*colorFade*shellGlow);
    }
    continue;
   }
   const burst=age-s.rise;
   const stars=data[s.i],visibleStars=Math.ceil(stars.length*(calm?.60:s.link?.63:1));
   for(let i=0;i<visibleStars;i++){
    const star=stars[i];
    const life=star.life*(s.link?.60:1),trailLife=star.trail*(s.link?.68:1.09);
    if(burst>life+trailLife)continue;
    const glow=Math.pow(Math.max(0,1-burst/life),.87)*Math.min(1,.24+burst*8)*star.light*colorFade*shellGlow;
    if(glow>.017){sparkPosition(p,burst,star,a,s.scale);spark(p,col,glow,(.42+star.light*.27)*s.scale);}
    let previous=-2;
    for(let k=0;k<sections;k++){
     const u=burst-trailLife*k/sections,w=burst-trailLife*(k+1)/sections;
     if(u<0||u>life)continue;
     const shimmer=calm?1:.93+.07*Math.sin(star.phase+burst*2.74+k*.43);
     const v=Math.pow(1-k/sections,1.36)*Math.pow(Math.max(0,1-u/life),.85)*star.light*shimmer*colorFade*shellGlow;
     if(v<.017)continue;
     if(previous+1===k){p[0]=q[0];p[1]=q[1];p[2]=q[2];}else sparkPosition(p,u,star,a,s.scale);
     sparkPosition(q,w,star,a,s.scale);trail(p,q,col,v,v*.93);previous=k;
    }
   }
  }
  tails.g.setDrawRange(0,ti);heads.g.setDrawRange(0,hi);
  for(const [buf,len] of [[tails.p,ti],[tails.c,ti],[heads.p,hi],[heads.c,hi],[heads.r,hi]]){
   buf.updateRange.offset=0;buf.updateRange.count=len*buf.itemSize;buf.needsUpdate=true;
  }
 }
 return {draw,hide,drawFalling:falling.draw};
}
