// World-space, local-only precipitation accompanying the owner firework show.
// A single depth-tested batch, no image overlays or external assets.
const TAU=Math.PI*2;
function random(seed){let v=seed>>>0;return ()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296;};}
export const CHRISTMAS_DENSITY=10;
function christmasBaseLayers(lowPower){
 return lowPower?[[73,65,24,20,.87],[89,76,51,33,.82],[58,49,90,54,.73]]:
  [[98,79,24,20,.90],[116,101,51,33,.85],[77,66,90,54,.76]];
}
export function festiveLayers(lowPower=true,christmas=false){
 if(christmas)return christmasBaseLayers(lowPower).map(([flakes,blossoms,...p])=>
  [flakes*CHRISTMAS_DENSITY,blossoms*CHRISTMAS_DENSITY,...p]);
 return lowPower?
  [[38,37,24,20,.89],[43,41,51,33,.81],[31,27,90,54,.70]]:
  [[53,49,24,20,.91],[59,53,51,33,.84],[39,37,90,54,.73]];
}
const VERTEX=`
 uniform float uTime,uPx,uFade,uCalm,uChristmas;
 uniform vec3 uEye;
 attribute vec4 aField;
 attribute vec3 aMotion;
 varying float fAlpha,fKind,fTurn,fTilt,fWarm;
 float wrapAt(float x,float c,float span){return c+mod(x-c+span*.5,span)-span*.5;}
 void main(){
  vec3 p=position;
  float span=aField.x,height=aField.y,kind=aField.z;
  float t=uTime, drift=mix(1.,.66,uCalm), phase=aMotion.x, seed=aMotion.z;
  float shift=sin(t*(.86+seed*.62)*drift+phase);
  float fall=(kind<.5?2.84:1.74)*mix(.68,1.41,aMotion.y);
  p.x=wrapAt(p.x+(.36+seed*.30)*t*drift+shift*(kind<.5?.35:.53),uEye.x,span);
  p.z=wrapAt(p.z+.22*t*drift+cos(phase+t*.62*drift)*.56,uEye.z,span);
  float yc=uEye.y+height*.06;
  p.y=wrapAt(p.y-t*fall*drift,yc,height);
  vec4 view=modelViewMatrix*vec4(p,1.);
  float d=max(.01,-view.z),edge=max(abs(p.x-uEye.x),abs(p.z-uEye.z));
  float boundary=(1.-smoothstep(span*.33,span*.494,edge))*(1.-smoothstep(height*.35,height*.496,abs(p.y-yc)));
  float fog=(1.-smoothstep(span*.37,span*.67,d))*smoothstep(2.3,4.6,d);
  fAlpha=aField.w*uFade*boundary*fog*(.83+seed*.17)*(1.-uCalm*.16);
  fKind=kind;
  fTurn=phase+t*(.26+seed*.59)*drift*(aMotion.y>.46?1.:-1.);
  fTilt=.54+.44*abs(cos(phase*.62+t*.63*drift));
  fWarm=kind>.5?seed:0.;
  gl_Position=projectionMatrix*view;
  float diameter=(kind<.5?.286:.315)*(1.+.055*uChristmas);
  gl_PointSize=clamp(uPx*diameter*(.71+seed*.54)/d,2.1,17.);
 }
`;
const FRAG=`
 uniform float uChristmas;
 varying float fAlpha,fKind,fTurn,fTilt,fWarm;
 float seg(vec2 p,vec2 a,vec2 b){
  vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));
 }
 void main(){
  vec2 p=2.*gl_PointCoord-1.;
  float c=cos(fTurn),s=sin(fTurn);
  p=vec2(p.x*c-p.y*s,p.x*s+p.y*c);
  p.x/=fTilt;
  float r=length(p);
  if(r>1.||fAlpha<.011)discard;
  float angle=atan(p.y,p.x+1.e-6);
  float opacity=0.;vec3 tint=vec3(.80,.94,1.);
  if(fKind<.5){
   float a=floor(angle/1.04719755+.5)*1.04719755;
   vec2 q=vec2(p.x*cos(a)+p.y*sin(a),abs(p.y*cos(a)-p.x*sin(a)));
   float d=seg(q,vec2(.08,0.),vec2(.88,0.));
   d=min(d,seg(q,vec2(.60,0.),vec2(.43,.28)));
   d=min(d,seg(q,vec2(.80,0.),vec2(.66,.21)));
   float ice=1.-smoothstep(.025,.10,d);
   float heart=1.-smoothstep(.045,.22,r);
   opacity=max(ice,heart*.81);
   tint=mix(vec3(.64,.84,1.),vec3(.97,1.,1.),max(heart,ice*.58));
   tint=mix(tint,vec3(.97,.984,1.),uChristmas*.85);
  }else{
   float petal=.35+.51*pow(.5+.5*cos(angle*5.),1.65);
   float body=1.-smoothstep(petal-.055,petal+.034,r);
   float pollen=1.-smoothstep(.03,.26,r);
   float edge=1.-smoothstep(.037,.095,abs(r-petal+.072));
   vec3 ice=vec3(.68,.92,1.),gold=vec3(1.,.79,.47);
   tint=mix(ice,gold,smoothstep(.22,.60,fWarm));
   tint=mix(tint,mix(vec3(1.,.64,.30),vec3(1.,.88,.59),fWarm),uChristmas);
   tint=mix(tint,vec3(1.,.97,.81),max(pollen,edge*.63));
   opacity=body*(.67+pollen*.23+edge*.09)+(.08*(1.-smoothstep(.28,.97,r)));
  }
  float a=opacity*fAlpha;
  if(a<.019)discard;
  gl_FragColor=vec4(tint,a);
 }
`;
export function createFestiveFall(T,scene,renderer,camera,{lowPower=true,christmas=false,seasonal=false}={}){
 const life=christmas?172800:seasonal?86400:64;
 let mesh=null,uniforms=null,last=-Infinity;
 const eye=new T.Vector3(),size=new T.Vector2();
 function mount(){
  const layers=festiveLayers(lowPower,christmas), count=layers.reduce((n,s)=>n+s[0]+s[1],0);
  const pos=new Float32Array(count*3),field=new Float32Array(count*4),motion=new Float32Array(count*3);
  // Keep the original snowfall realization as the first bank, adding four more
  // deterministic copies of each distance-layer budget. Render them all in one draw.
  const batches=christmas?CHRISTMAS_DENSITY:1,base=christmas?christmasBaseLayers(lowPower):layers;
  let i=0;
  for(let bank=0;bank<batches;bank++){
   const rng=random(christmas?(0x24be7625+Math.imul(bank,0x9e3779b9))>>>0:0x12b20e27);
   for(const [flakes,blossoms,span,height,opacity] of base){
    for(let j=0;j<flakes+blossoms;j++,i++){
     pos.set([(rng()-.5)*span,(rng()-.5)*height,(rng()-.5)*span],i*3);
     field.set([span,height,j<flakes?0:1,opacity],i*4);
     motion.set([rng()*TAU,rng(),rng()],i*3);
    }
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.BufferAttribute(pos,3));
  g.setAttribute('aField',new T.BufferAttribute(field,4));
  g.setAttribute('aMotion',new T.BufferAttribute(motion,3));
  uniforms={uTime:{value:0},uEye:{value:eye},uPx:{value:750},uFade:{value:1},uCalm:{value:0},uChristmas:{value:christmas||seasonal?1:0}};
  const material=new T.ShaderMaterial({uniforms,vertexShader:VERTEX,fragmentShader:FRAG,
   transparent:true,depthTest:true,depthWrite:false});
  mesh=new T.Points(g,material);mesh.name=christmas?'christmas-white-snow-and-gold-stars':'nye-falling-crystals-and-star-blossoms';mesh.frustumCulled=false;mesh.renderOrder=8;
  scene.add(mesh);
 }
 function hide(){if(mesh)mesh.visible=false;last=-Infinity;}
 function draw(seconds,calm=false){
  if(seconds<0||seconds>=life){hide();return;}
  if(!mesh)mount();mesh.visible=true;eye.copy(camera.position);
  const slot=Math.floor(seconds*24);
  if(slot===last)return;last=slot;
  renderer.getDrawingBufferSize(size);
  uniforms.uPx.value=size.y*.5/(Math.tan(camera.fov*Math.PI/360)||.6);
  uniforms.uTime.value=seconds;uniforms.uCalm.value=calm?1:0;
  uniforms.uFade.value=Math.min(1,(life-seconds)*1.6);
 }
 return {draw,hide};
}
