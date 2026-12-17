// World-space village weather and a local-only physical willow firework. No media, audio or network.
const TAU=Math.PI*2;
export function snowRanges(){
 return [
  {count:112,width:31,height:23,speed:3.0,scale:.201,alpha:.83,fade:14,seed:37},
  {count:212,width:79,height:46,speed:2.37,scale:.157,alpha:.74,fade:39,seed:113},
  {count:276,width:176,height:84,speed:1.78,scale:.113,alpha:.53,fade:83,seed:209}
 ];
}
function rand(seed){let t=seed>>>0;return ()=>{t=(Math.imul(t,1664525)+1013904223)>>>0;return t/4294967296;};}
export function streamedAxis(value,center,span){
 return center+((value-center+span*.5)%span+span)%span-span*.5;
}
const SNOW_V=`
 uniform float uClock,uHeight,uWidth,uSpeed,uScale,uPx,uOpacity,uFade;
 uniform vec3 uCenter;
 attribute vec3 aVariation;
 varying float vAlpha,vWarm,vTurn,vThin;
 float stream(float x,float origin,float span){
   return origin+mod(x-origin+span*.5,span)-span*.5;
 }
 void main(){
   vec3 p=position;
   float time=uClock;
   // Positions are in the world, not attached to the screen. Only particles crossing
   // the outer edge of the streamed volume wrap; the faded edge hides the exchange.
   float altitude=uCenter.y+uHeight*.07;
   p.y=stream(position.y-time*uSpeed*aVariation.y,altitude,uHeight);
   float sway=time*(.85+1.24*aVariation.z)+aVariation.x;
   p.x=stream(position.x+time*.31+sin(sway)*(.33+aVariation.y*.46)+sin(time*.43+aVariation.x)*.47,uCenter.x,uWidth);
   p.z=stream(position.z+time*.14+cos(sway*.75)*(.23+aVariation.z*.62),uCenter.z,uWidth);
   vec4 wp=modelMatrix*vec4(p,1.);
   vec4 mv=viewMatrix*wp;float d=max(1.,-mv.z);
   float tree=length(vec3(wp.x,(wp.y-17.)*.62,wp.z))-7.;
   float warm1=max(0.,1.-max(0.,tree)/20.);
   float warm2=max(0.,1.-length(vec3(wp.x+29.,(wp.y-3.5)*1.32,wp.z-12.))/14.);
   float warm3=max(0.,1.-length(vec3(wp.x-22.,(wp.y-4.0)*1.4,wp.z-19.))/11.);
   vWarm=max(warm1,max(warm2,warm3));
   float nearFade=smoothstep(1.6,3.95,d);
   float edge=max(abs(p.x-uCenter.x),abs(p.z-uCenter.z));
   float visibleBand=(1.-smoothstep(uWidth*.34,uWidth*.49,edge))*
    (1.-smoothstep(uHeight*.34,uHeight*.495,abs(p.y-altitude)));
   vAlpha=nearFade*visibleBand*uOpacity*(.58+.38*aVariation.y)*(1.-smoothstep(uFade*.78,uFade*1.18,d))*(.85+vWarm*.52);
   vTurn=aVariation.x+time*(.83+aVariation.z);
   vThin=.54+.43*abs(cos(vTurn*.62));
   gl_Position=projectionMatrix*mv;
   gl_PointSize=clamp(uScale*uPx*(.73+aVariation.y*.59)/d,1.65,11.25);
 }
`;
const SNOW_F=`
 varying float vAlpha,vWarm,vTurn,vThin;
 void main(){
  vec2 p=(gl_PointCoord-.5)*2.;
  float c=cos(vTurn),s=sin(vTurn);
  p=vec2(p.x*c-p.y*s,p.x*s+p.y*c);
  p.x/=vThin;
  float d=length(p),soft=1.-smoothstep(.14,.99,d);
  float core=1.-smoothstep(.005,.51,d);
  float alpha=soft*vAlpha*.81+core*vAlpha*.22;
  if(alpha<.027)discard;
  vec3 cold=vec3(.79,.88,1.),warm=vec3(1.,.83,.60);
  gl_FragColor=vec4(mix(cold,warm,vWarm*.72),alpha);
 }
`;
export function createSpatialSnow(T,scene,renderer,camera,{lowPower=false}={}){
 let fields=[], stamp=-1;
 const sizeProbe=new T.Vector2(),uCenter={value:new T.Vector3()};
 function mount(){
  fields=snowRanges().map(s=>{
   const n=lowPower?Math.ceil(s.count*.65):s.count;
   const rng=rand(s.seed),xyz=new Float32Array(n*3),v=new Float32Array(n*3);
   for(let i=0,j=0;i<n;i++,j+=3){
    xyz[j]=(rng()-.5)*s.width;xyz[j+1]=rng()*s.height;xyz[j+2]=(rng()-.5)*s.width;
    v[j]=rng()*TAU;v[j+1]=.66+rng()*.66;v[j+2]=rng();
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(xyz,3));geo.setAttribute('aVariation',new T.BufferAttribute(v,3));
   const uniforms={uClock:{value:0},uCenter,uHeight:{value:s.height},uWidth:{value:s.width},uFade:{value:s.fade},
    uSpeed:{value:s.speed},uScale:{value:s.scale},uPx:{value:700},uOpacity:{value:s.alpha}};
   const material=new T.ShaderMaterial({uniforms,vertexShader:SNOW_V,fragmentShader:SNOW_F,
    transparent:true,depthTest:true,depthWrite:false});
   const mesh=new T.Points(geo,material);mesh.frustumCulled=false;
   mesh.name='snowfall-depth-'+s.seed;mesh.renderOrder=5;scene.add(mesh);return {mesh,uniforms};
  });
 }
 return {step(on,t,reduce){
  if(!on){for(const f of fields)f.mesh.visible=false;return;}
  if(!fields.length)mount();
  for(const f of fields)f.mesh.visible=true;
  uCenter.value.copy(camera.position);
  const slot=Math.floor(t*24);
  if(stamp!==slot){
   stamp=slot;renderer.getDrawingBufferSize(sizeProbe);
   const scale=sizeProbe.y*.5/(Math.tan(camera.fov*Math.PI/360)||.6);
   for(const f of fields){f.uniforms.uClock.value=reduce?0:t;f.uniforms.uPx.value=scale;}
  }
 }};
}

const ORIGIN=[13.3,4.4,-44],APEX=[15.8,66,-47];
export const WILLOW_RISE=1.35;
export const WILLOW_LENGTH=9.7;
export function willowPosition(out,star,age,apex=APEX){
 const a=Math.max(0,age);
 const drag=(1-Math.exp(-a*star.drag))/star.drag;
 out[0]=apex[0]+star.x*drag+.12*a*a;
 out[1]=apex[1]+star.y*drag-1.53*a*a;
 out[2]=apex[2]+star.z*drag+.23*a*a;
 return out;
}
export function cometPosition(out,second,origin=ORIGIN,apex=APEX){
 const u=Math.max(0,Math.min(1,second/WILLOW_RISE)), rise=1-Math.pow(1-u,1.34);
 for(let i=0;i<3;i++)out[i]=origin[i]+(apex[i]-origin[i])*(i===1?rise:u);
 return out;
}
export function willowStars(count=88){
 const rng=rand(20270101);
 return Array.from({length:count},(_,i)=>{
  const a=i*2.39996322972865+(rng()-.5)*.19;
  const side=(rng()-.39)*1.55, radial=Math.sqrt(Math.max(.12,1-side*side));
  const strength=14+rng()*11.7,ov=1+rng()*2.6;
  return {x:Math.cos(a)*radial*strength,y:side*strength*.89+ov,z:Math.sin(a)*radial*strength,
   drag:.63+rng()*.36,tail:.86+rng()*.88,life:4.38+rng()*2.32,spark:rng(),phase:rng()*TAU};
 });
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
  float a=(1.-smoothstep(.04,.88,d))*.91;
  if(a<.019||dot(fTone,vec3(.34))<.015)discard;
  gl_FragColor=vec4(fTone,a);
 }
`;
export function createSpatialWillow(T,scene,renderer,camera,motionReduced){
 const stars=willowStars(),sections=16,limit=stars.length*sections;
 let lines=null,heads=null,startAt=-1,last=-Infinity,active=false,origin=ORIGIN,apex=APEX;
 const gp=[0,0,0],gq=[0,0,0],sz=new T.Vector2();
 function build(){
  const makeAttr=(len,dim)=>new T.BufferAttribute(new Float32Array(len*dim),dim).setUsage(T.DynamicDrawUsage);
  const lng=new T.BufferGeometry(), pos=makeAttr(limit*2,3),color=makeAttr(limit*2,3);
  lng.setAttribute('position',pos);lng.setAttribute('color',color);lng.setDrawRange(0,0);
  const lm=new T.LineBasicMaterial({vertexColors:true,transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending});
  const line=new T.LineSegments(lng,lm);line.name='willow-depth-trails';line.frustumCulled=false;line.renderOrder=11;
  const hg=new T.BufferGeometry(),hp=makeAttr(stars.length,3),tone=makeAttr(stars.length,3),radius=makeAttr(stars.length,1);
  hg.setAttribute('position',hp);hg.setAttribute('aTone',tone);hg.setAttribute('aRadius',radius);hg.setDrawRange(0,0);
  const hm=new T.ShaderMaterial({uniforms:{uPx:{value:700}},vertexShader:HEAD_V,fragmentShader:HEAD_F,
   transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending});
  const head=new T.Points(hg,hm);head.name='willow-depth-embers';head.frustumCulled=false;head.renderOrder=12;
  lines={obj:line,geo:lng,pos,color};heads={obj:head,geo:hg,pos:hp,tone,radius};scene.add(line,head);
 }
 function stop(){
  active=false;startAt=-1;last=-Infinity;
  if(lines){lines.obj.visible=false;heads.obj.visible=false;}
 }
 function start(now=performance.now(),launch=null){
  if(!lines)build();
  origin=launch?.origin||ORIGIN;apex=launch?.apex||APEX;
  active=true;startAt=now;last=-Infinity;lines.obj.visible=true;heads.obj.visible=true;
  step(now);
 }
 function step(now){
  if(!active)return;
  const second=(now-startAt)/1000;
  if(second>WILLOW_LENGTH){stop();return;}
  if(now-last<31)return;last=now;
  const calm=motionReduced(), t=calm?WILLOW_RISE+2.55:second;
  const fade=calm?Math.max(0,Math.min(1,(WILLOW_LENGTH-second)*1.17)):
   Math.max(0,Math.min(1,(WILLOW_LENGTH-second)*1.35));
  renderer.getDrawingBufferSize(sz);heads.obj.material.uniforms.uPx.value=sz.y*.5/(Math.tan(camera.fov*Math.PI/360)||.6);
  let l=0,h=0;
  function line(a,b,f,g){
   lines.pos.setXYZ(l,a[0],a[1],a[2]);lines.color.setXYZ(l++,f,f*.78,f*.43);
   lines.pos.setXYZ(l,b[0],b[1],b[2]);lines.color.setXYZ(l++,g,g*.61,g*.24);
  }
  function spark(p,k,s){
   heads.pos.setXYZ(h,p[0],p[1],p[2]);heads.tone.setXYZ(h,k,k*.73,k*.38);heads.radius.setX(h++,s);
  }
  if(t<WILLOW_RISE){
   cometPosition(gp,t,origin,apex);spark(gp,.96,.87);
   for(let j=0;j<sections;j++){
    cometPosition(gp,t-j*.021,origin,apex);cometPosition(gq,t-(j+1)*.021,origin,apex);
    const a=1-j/sections;line(gp,gq,a*.77,a*.64);
   }
  }else{
   const age=t-WILLOW_RISE, pulse=.91+.09*Math.sin(age*2.2);
   for(const star of stars){
    if(age>star.life+star.tail)continue;
    const head=Math.min(age,star.life),k=Math.pow(Math.max(0,1-age/star.life),.88);
    if(k>0){willowPosition(gp,star,age,apex);spark(gp,k*(.67+.29*star.spark)*fade,.35+.36*star.spark);}
    for(let j=0;j<sections;j++){
     const a=age-star.tail*j/sections,b=age-star.tail*(j+1)/sections;
     if(a<0||a>head)continue;
     const lam=Math.pow(1-j/sections,1.37);
     const flicker=calm?1:.89+.11*Math.sin(star.phase+j*.54+age*3.2);
     const hot=Math.pow(Math.max(0,1-a/star.life),.83);
     const bright=lam*hot*pulse*flicker*(.61+.28*star.spark)*fade;
     if(bright<.014)continue;
     willowPosition(gp,star,a,apex);willowPosition(gq,star,b,apex);
     line(gp,gq,bright,bright*.96);
    }
   }
  }
  lines.geo.setDrawRange(0,l);heads.geo.setDrawRange(0,h);
  for(const b of [lines.pos,lines.color,heads.pos,heads.tone,heads.radius])b.needsUpdate=true;
 }
 return {start,step,stop,get running(){return active;}};
}

// Korea's Jan 1 all-day event. Stored marker is only a local replay preference, not identity.
const NEW_YEAR_START=Date.parse('2027-01-01T00:00:00+09:00');
const NEW_YEAR_END=Date.parse('2027-01-02T00:00:00+09:00');
const SEEN_KEY='sv_holiday_2027_private_fireworks_seen';
export function isNewYearKST(t=Date.now()){return t>=NEW_YEAR_START&&t<NEW_YEAR_END;}
export function createNewYearOnce(storage){
 let seen=false;
 return {
  hasSeen(){if(seen)return true;try{return storage?.getItem(SEEN_KEY)==='yes';}catch{return false;}},
  record(){seen=true;try{storage?.setItem(SEEN_KEY,'yes');}catch{}}
 };
}
export function ownerTokenMatches(token,user,expectedEmail,project,now=Date.now()){
 if(!token||!user||!expectedEmail||!project)return false;
 const c=token.claims; if(!c)return false;
 const expires=Number(c.exp)*1000;
 return token.signInProvider==='google.com'&&c.email===expectedEmail&&c.email_verified===true&&
  Boolean(user.uid)&&c.sub===user.uid&&c.aud===project&&c.iss==='https://securetoken.google.com/'+project&&
  Number.isFinite(expires)&&expires>now;
}
