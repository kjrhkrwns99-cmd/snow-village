// 꼬마산타(여) • Holly. The drawing coordinates used by the sculpt are converted
// to the existing village rig once. No billboard, external texture or extra RAF.
const pi=Math.PI, tau=2*pi, {cos,sin,abs,pow}=Math;
const unit=.00315, middle=418, sole=970;
const cherry=0xd61c2e, cocoa=0x713c34, ivory=0xfff4ef;
const FELT=1, CASHMERE=2, HAIR=3, SATIN=4, PATENT=5, METAL=6;
const vertex=`
  attribute vec4 fabric;
  attribute vec2 weave;
  varying vec4 paint;
  varying vec3 n, point;
  varying vec2 st;
  void main(){
    n=normalMatrix*normal;
    paint=fabric;
    point=position;
    st=weave;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;
const fragment=`
  varying vec4 paint;
  varying vec3 n, point;
  varying vec2 st;
  float rand(vec3 p) {
    p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z)-.5;
  }
  void main(){
    vec3 N=normalize(n);
    if(!gl_FrontFacing) N=-N;
    vec3 L=normalize(vec3(-.54,.86,.81));
    float rim=pow(max(0.,1.-max(N.z,0.)),2.5);
    float soft=dot(N,L)*.5+.5;
    float gloss=max(dot(N,normalize(vec3(-.38,.55,1.))),0.);
    vec3 rgb=paint.rgb*mix(vec3(.46,.37,.46),vec3(1.045,1.025,1.045),smoothstep(-.06,.98,soft));
    rgb+=vec3(.069,.019,.023)*max(-N.y,0.);
    float grain=rand(floor(point*380.));
    if(paint.w<.5){
      rgb+=vec3(.12,.085,.06)*pow(gloss,10.);
    }else if(paint.w<1.5){
      rgb+=.038*pow(gloss,12.)+grain*.034;
      rgb+=vec3(.06,.018,.025)*max(N.y,0.);
    }else if(paint.w<2.5){
      rgb=mix(rgb,vec3(.98,.84,.96),.14)+.054*grain;
      rgb+=.024*rand(floor(point*97.));
    }else if(paint.w<3.5){
      float line=sin(st.x*78.+1.2*st.y)+sin(st.x*132.+1.77*st.y);
      float satin=pow(max(0.,1.-abs(N.y-.35)*.97),5.);
      rgb+=vec3(.108,.065,.060)*satin+.006*line+.012*grain;
      rgb+=vec3(.066,.041,.03)*pow(gloss,9.);
    }else if(paint.w<4.5){
      rgb+=vec3(.19,.12,.10)*pow(gloss,16.)+.026*grain;
    }else{
      rgb+=vec3(.35,.31,.26)*pow(gloss,54.)+.09*pow(gloss,6.);
      if(paint.w>5.5)rgb+=vec3(.5,.34,.1)*pow(max(-N.y,0.),4.);
    }
    rgb+=rim*(vec3(.17,.095,.22)+vec3(.26,.22,.26)*max(N.y-N.x,0.));
    gl_FragColor=vec4(rgb,1.);
  }`;

// Parametric sections sampled with a C1 spline. Use shared vertices around
// closed loops so that the rim light never reveals a seam at the back.
function sample(row,t) {
  const p=Math.min(1,Math.max(0,t))*(row.length-1), i=Math.min(row.length-2,Math.floor(p)), u=p-i;
  const a=row[Math.max(0,i-1)],b=row[i],c=row[i+1],d=row[Math.min(row.length-1,i+2)];
  return b.map((v,j)=>v+.5*u*((c[j]-a[j])+u*((2*a[j]-5*v+4*c[j]-d[j])+u*(3*(v-c[j])+d[j]-a[j]))));
}
const powS=(x,e)=>Math.sign(x)*pow(abs(x),e);

export function makeHollyGirl(T,ctex,body,head,joint,faces) {
  const data=new Map(),material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide});
  const cap=joint(head,'cap'),collar=joint(body,'scarf');
  function offset(o){
    let x=0,y=0,z=0;
    while(o&&o!==body){x+=o.position.x;y+=o.position.y;z+=o.position.z;o=o.parent}
    return [x,y,z];
  }
  function pivot(g,name,x,y,z){
    const [ax,ay,az]=offset(g);
    return joint(g,name,(x-middle)*unit-ax,(sole-y)*unit-ay,z*unit-az);
  }
  function grid(g,color,finish,n,m,point,ring=false,face=false){
    const [ox,oy,oz]=offset(g);
    if(!data.has(g))data.set(g,{pos:[],paint:[],index:[],weave:[]});
    const {pos,paint,index,weave}=data.get(g),base=pos.length/3;
    const red=(color>>16)/255,green=((color>>8)&255)/255,blue=(color&255)/255;
    for(let i=0;i<(ring?m:m+1);i++)for(let j=0;j<n;j++){
      const u=j*tau/n,v=i/m;
      const [x,y,z,ao=1]=point(u,v);
      pos.push((x-middle)*unit-ox,(sole-y)*unit-oy,z*unit-oz);
      paint.push(red*ao,green*ao,blue*ao,finish);
      weave.push(face?(x-178)/480:sin(u),face?1-(y-100)/480:v);
      if(i===m)continue;
      const k=base+i*n,l=base+((i+1)%m)*n,a=(j+1)%n;
      index.push(k+j,l+j,k+a,k+a,l+j,l+a);
    }
  }
  function seal(g){
    const {pos,paint,index,weave}=data.get(g);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('fabric',new T.Float32BufferAttribute(paint,4));
    geo.setAttribute('weave',new T.Float32BufferAttribute(weave,2));
    geo.setIndex(index);geo.computeVertexNormals();if(g===cap){const p=geo.attributes.position,n=geo.attributes.normal;for(let i=0;i<p.count;i++)if(p.getY(i)>.978)n.setXYZ(i,0,1,0);}data.delete(g);return geo;
  }
  function orb(g,c,f,x,y,z,w,h=w,d=w,roll=0,n=20,vary=0){
    grid(g,c,f,Math.round(n*.85),Math.round(n*.49),(a,t)=>{
      const b=pi*(t-.5),bump=1+vary*(cos(6*a+sin(3*b))*cos(b)+.56*cos(8*b+a));
      const dx=w*sin(a)*cos(b)*bump,dy=h*sin(b)*bump;
      return [x+dx*cos(roll)-dy*sin(roll),y+dy*cos(roll)+dx*sin(roll),z+d*cos(a)*cos(b)*bump];
    });
  }
  // Horizontal section: height, half-width, depth, centre X, centre Z, ambient occlusion.
  function lathe(g,c,f,rows,n=36,m=24,custom=null,face=false){
    grid(g,c,f,n,m,(a,t)=>{
      const [y,w,d,x,z,ao]=sample(rows,t);
      const p=[x+w*sin(a),y,z+d*cos(a),ao];
      return custom?custom(p,a,t):p;
    },false,face);
  }
  // A lock or a seam with independently shaped width and depth in each cross section.
  function lock(g,c,f,rows,n=14,m=22,rib=0) {
    grid(g,c,f,Math.max(8,n-4),Math.max(6,Math.round(m*.78)),(a,t)=>{
      const [x,y,z,w,d,ao=1]=sample(rows,t);
      const p=sample(rows,t-.001),q=sample(rows,t+.001),angle=Math.atan2(q[1]-p[1],q[0]-p[0]);
      const sw=1+rib*(cos(7*a+t)*.62+sin(4*a-t*1.3));
      const r=Math.max(.12,w)*sin(a)*sw;
      return [x+r*sin(angle),y-r*cos(angle),z+Math.max(.12,d)*cos(a)*sw,ao];
    });
  }
  function rim(g,c,f,x,y,z,rx,rz,r,h,lobes,drape=()=>0,n=80,tilt=0){
    grid(g,c,f,n,12,(u,v)=>{
      const a=tau*(v-.5);
      const bob=1+.064*cos(u*lobes)+.014*sin(7*u+.2);
      const w=sin(u)*(rx+r*cos(a)*bob),dy=h*sin(a)*bob+drape(u);
      return [x+cos(tilt)*w-sin(tilt)*dy,y+dy*cos(tilt)+w*sin(tilt),z+cos(u)*(rz+r*cos(a)*bob),.986+.014*cos(u*lobes)];
    },true);
  }
  function bow(g,x,y,z,k,angle=0) {
    for(const s of [-1,1]){
      const local=rows=>rows.map(([a,b,c,w,d,ao])=>[x+(a*s*cos(angle)-b*sin(angle))*k,y+(b*cos(angle)+s*a*sin(angle))*k,z+c*k,k*w,k*d,ao]);
      lock(g,0xc92731,SATIN,local([[1,1,-5,11,6,.52],[16,23,-10,16,9,.86],[35,45,-8,18,7,1],[43,51,-8,16,2,.93]]),12,9);
      lock(g,0xcf1e2f,SATIN,local([[1,0,-2,7,9,.6],[20,-1,0,16,16,.88],[48,-3,5,27,20,1],[62,-3,7,25,17,1],[69,-3,9,16,8,.95],[70,-3,9,.3,.2,.9]]),20,18);
      lock(g,0x971225,SATIN,local([[16,3,13,2,1,.89],[32,8,19,3,1,.96],[48,14,20,.2,.3,.86]]),8,6);
    }
    orb(g,0xd72432,SATIN,x,y+1*k,z+15*k,13.7*k,16.5*k,12*k,angle,20);
  }
  // One rounded head silhouette, with the paint wrapped over the cheeks.
  const portrait=joint(head,'cheeks');
  lathe(portrait,0xffffff,0,[
    [116,1,1,418,0,1],[149,130,115,418,0,1],[236,196,181,418,0,1],[327,211,193,418,0,1],
    [393,209,190,418,0,1],[440,198,181,418,5,1],[481,166,155,418,12,1],[511,115,123,418,16,1],
    [527,52,76,418,18,1],[531,1,1,418,17,1]
  ],48,30,null,true);
  const portraitGeo=seal(portrait);
  portraitGeo.setAttribute("uv",portraitGeo.getAttribute("weave"));
  const skin=Array.from({length:5},(_,i)=>{
    const map=ctex(640,640,(c,w,h)=>paintFace(c,w,h,i));
    return new T.ShaderMaterial({
      uniforms:{ink:{value:map}},
      vertexShader:`varying vec2 faceUV;varying vec3 N;
        void main(){faceUV=uv;N=normalMatrix*normal;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform sampler2D ink;varying vec2 faceUV;varying vec3 N;
        void main(){
          vec3 n=normalize(N);
          vec3 c=texture2D(ink,faceUV).rgb;
          float side=dot(n,normalize(vec3(-.42,.47,1.)));
          c*=mix(vec3(.83,.70,.68),vec3(1.05,1.045,1.04),smoothstep(-.36,.98,side));
          c+=vec3(.14,.128,.158)*pow(max(0.,1.-n.z),3.);
          gl_FragColor=vec4(c,1.);
        }`
    });
  });
  faces.set(3,skin);
  skin.slice(0,4).forEach((mat,i)=>{
    const mesh=new T.Mesh(portraitGeo,mat);
    mesh.name='mood'+i;mesh.visible=i===0;portrait.add(mesh);
  });
  // The continuous underlayer closes the crown and the back even with another hat equipped.
  lathe(head,0x5c302d,HAIR,[
    [111,.4,.4,418,-24,.86],[130,144,145,418,-27,.9],[194,209,201,418,-33,.95],
    [260,227,198,418,-55,1],[349,233,164,418,-70,.94],[455,220,126,418,-102,.95],
    [546,237,109,418,-132,.88],[651,268,94,418,-153,.88],[739,232,65,418,-149,.89],
    [778,159,31,418,-144,.9],[787,1,1,418,-141,.93]
  ],44,36,(p,a,t)=>[p[0]+4*sin(a*11)*sin(t*pi),p[1],p[2]+4*cos(a*11)*sin(t*pi),p[3]]);
  for(const s of [-1,1]){
    const side=(points,shade=cocoa,n=20,steps=27)=>lock(head,shade,HAIR,points.map(([x,...r])=>[418+s*x,...r]),n,steps,.014);
    // Melted chocolate curls; two staggered shells and the outer S-wave.
    side([[131,211,-58,11,40,.8],[182,323,-76,66,119,.93],[184,478,-101,72,108,.9],
          [221,561,-100,68,92,.89],[262,653,-67,62,89,.9],[252,735,-63,43,64,.92],
          [221,779,-57,18,38,.95],[185,791,-45,1,2,.96]],0x64342e);
    side([[103,323,-74,31,74,.8],[137,485,-89,67,96,.78],[181,621,-107,72,98,.92],
          [175,730,-64,46,66,.88],[202,782,-25,21,30,.94],[226,800,-10,.3,1,.97]],0x67342e);
    side([[164,224,-4,53,61,.72],[188,344,-1,59,81,.83],[197,456,-16,45,77,.88],
          [223,527,-32,44,69,.98],[271,595,-41,51,65,1],[291,654,-28,48,62,1],
          [273,700,-3,28,49,.97],[222,722,18,.3,.3,.96]],0x794034);
    // Ear shell and a softly shaded sideburn that frames the cheek.
    orb(head,0xffbc9e,0,418+s*202,446,46,38,47,41,s*.18);
    orb(head,0xe38574,0,418+s*210,450,77,20,27,12,s*.25);
    side([[171,276,69,27,62,.83],[189,353,91,37,54,.88],[181,418,100,21,34,.89],
          [168,481,93,13,23,.95],[144,514,88,.8,1,.95]],0x783b30,16,18);
    // A row of tapering waves gives the rear view its own readable silhouette.
    for(let j=0;j<3;j++){
      const x=38+j*69,z=-232+j*j*16;
      side([[x*.5,165,z*.54,35,38,.83],[x*.9,279,z,63,47,.95],[x+16,426,z-5,56,48,.88],
        [x-5,511,z-9,56,41,.98],[x+19+j*6,635,z-8,61,46,1],[x+15,736-j*6,z+8,41,33,.96],
        [x-19,779-j*5,z+42,13,19,.95],[x-40,780-j*5,z+54,.4,.7,.96]],j===0?0x6e372f:j===1?0x774033:0x713a32,16,25);
    }
  }
  // Long side-swept fringe. Volumes overlap at the roots instead of leaving
  // visible gaps when the hat is hidden or when the head turns.
  const bang=(rows,c)=>lock(head,c,HAIR,rows,24,25,.015);
  bang([[301,168,93,66,70,.8],[236,224,109,59,65,.82],[195,320,90,46,67,.93],
    [187,409,73,28,41,.91],[204,470,56,1,1,.95]],0x64342f);
  bang([[520,167,79,67,65,.8],[587,223,108,59,64,.81],[626,318,93,42,70,.9],
    [637,408,78,21,38,.89],[627,477,40,1,1,.93]],0x693933);
  bang([[377,155,126,62,43,.67],[313,210,156,74,56,.78],[271,292,166,67,58,.96],
    [235,352,157,47,53,1],[180,394,141,22,34,.97],[146,398,127,.5,.8,.96]],0x783e34);
  bang([[452,151,129,56,42,.66],[508,215,159,65,57,.75],[547,292,167,57,52,.97],
    [592,358,150,43,50,.98],[630,387,141,21,29,.98],[662,396,130,.5,.7,.96]],0x794034);
  bang([[378,157,162,43,41,.69],[358,245,199,37,37,.86],[359,311,186,29,35,.91],
    [369,354,193,16,25,.94],[394,382,201,.3,.7,.93]],0x6a372e);
  bang([[403,151,157,49,56,.63],[408,208,185,62,58,.72],[406,279,211,60,58,.94],
    [414,339,209,44,45,1],[434,370,218,24,28,.96],[463,386,222,.2,.7,.97]],0x834539);
  // Santa cap: curved-front plush trim and the draped point, all on one detachable joint.
  lathe(cap,cherry,FELT,[
    [14,.05,.05,439,-28,.96],[16,52,53,439,-27,1],[27,94,94,439,-23,1],[53,158,149,436,-19,1],
    [102,212,201,429,-12,1],[168,249,242,421,-9,.98],[199,252,236,418,-7,.83],
    [213,212,183,418,-4,.8],[216,1,1,418,0,.7]
  ],44,31,(p,a,t)=>{
    const crown=(p[0]-439)**2+(p[2]+28)**2;
    const drop=(90*cos(a)+5)*t*t;
    const mix=Math.max(0,Math.min(1,(t-.16)/.18));
    return [p[0],(14+crown*.00118)*(1-mix)+(p[1]-drop)*mix,p[2],p[3]];
  });
  lock(cap,0xd01b31,FELT,[[555,120,-37,54,56,.89],[614,144,-34,86,99,.96],
    [665,202,-28,69,82,.99],[698,260,-24,38,59,.97],[721,325,-11,19,37,.91],[725,376,1,.6,1,.89]],24,22);
  rim(cap,ivory,CASHMERE,416,203,-19,244,253,48,55,23,a=>-59*cos(a)+43*sin(a)**2+6*sin(a),124);
  const pom=pivot(cap,'pom',719,314,1);
  orb(pom,ivory,CASHMERE,729,378,6,57,57,58,0,30,.022);
  bow(cap,635,210,163,1.14,-.08);
  lock(cap,0xe32237,SATIN,[[610,191,172,11,8,.62],[643,235,184,22,12,.86],[650,277,180,20,11,1],[650,308,178,21,3,.93]],16,13);
  // Scalloped holly leaves and centre veins.
  for(const [ex,ey,ez,green] of [[488,98,277,0x3d6b36],[553,92,252,0x4f733e]]){
    const start=[585,190,236],dx=ex-start[0],dy=ey-start[1],len=Math.hypot(dx,dy);
    const point=t=>[585+t*dx,190+t*dy,236+t*(ez-236)+sin(t*pi)*7];
    grid(cap,green,SATIN,18,28,(a,t)=>{
      const [x,y,z]=point(t),w=(.4+36*pow(sin(t*pi),.69))*(.91+.21*cos(8*pi*t))*sin(a);
      return [x+dy*w/len,y-dx*w/len,z+9*sin(t*pi)*cos(a),.87+.14*cos(a)];
    });
    lock(cap,0x537542,0,[.04,.45,.96].map(t=>{const [x,y,z]=point(t);return [x,y,z+9*sin(t*pi),1.5,1.4,1]}),8,8);
  }
  for(const [x,y,z,r] of [[607,164,249,25],[623,198,240,22],[580,198,260,28]])orb(cap,0xe82330,PATENT,x,y,z,r,r,r,0,24);
  // Bell skirt deliberately flares below the waist. Leather belt conforms
  // to the waist, gold buckle has four softened round corners.
  lathe(body,0xd21b31,FELT,[
    [495,18,19,418,0,.68],[521,87,72,418,0,.74],[571,111,98,418,0,.85],
    [625,100,99,418,0,.98],[657,103,108,418,0,.86],[704,134,125,418,0,.97],
    [742,156,141,418,0,1],[769,144,127,418,0,.78],[779,32,27,418,0,.78],[779.5,1,1,418,0,.76]
  ],48,29,(p,a,t)=>{
    const k=Math.max(0,(t-.42)*.065)*sin(10*a);
    return [418+(p[0]-418)*(1+k),p[1],p[2]*(1+k),p[3]+k*2.7];
  });
  rim(body,ivory,CASHMERE,418,760,0,144,129,35,38,19,u=>5*cos(u),100);
  lathe(body,0x48242a,SATIN,[[638,94,98,418,0,.76],[640,106,107,418,0,.88],
    [665,113,116,418,0,.97],[672,115,117,418,0,.77],[674,108,105,418,0,.74]],36,9);
  grid(body,0xffaf3f,METAL,14,48,(a,t)=>{
    const u=t*tau;
    return [418+(23+6*cos(a))*powS(sin(u),.34),656+(19+6*cos(a))*powS(-cos(u),.34),116+6*sin(a),1];
  },true);
  rim(collar,ivory,CASHMERE,418,554,0,86,88,37,34,14,u=>12*cos(u)-6*sin(u)**2,70);
  bow(collar,418,576,125,1.06);
  for(const s of [-1,1]){
    const x=418+s*58;
    const leg=pivot(body,'leg'+s,x,sole-.472/unit,0);
    lathe(leg,0xffbd9c,0,[[710,1,1,x,0,.72],[731,42,43,x,0,.76],[781,45,44,x,0,.82],
      [836,43,41,x,1,1],[882,39,40,x,0,1],[889,1,1,x,0,1]],20,13);
    lathe(leg,0x37212b,PATENT,[[832,1,1,x,0,.62],[848,47,46,x,0,.67],[887,48,50,x,0,.84],[908,51,58,x,7,.95],
      [930,54,71,x,16,1],[948,52,68,x,19,.91],[958,44,57,x,18,.85],[961,1,1,x,18,.79]],26,18);
    orb(leg,0x271622,SATIN,x,953,21,53,16.8,69,0,24);
    rim(leg,ivory,CASHMERE,x,849,0,39,40,22,27,12,()=>0,44);
    const arm=pivot(body,'arm'+s,418+92*s,578,36);
    const points=rows=>rows.map(([x,...p])=>[418+s*x,...p]);
    lock(arm,0xd51d30,FELT,points([[69,561,27,5,7,.7],[90,583,42,40,40,.84],[125,623,64,40,40,1],[148,651,71,40,40,.92],[157,663,76,22,26,.86]]),20,15);
    orb(arm,0xffc3a3,0,418+s*178,682,79,32,37,34,.82*s,22);
    rim(arm,ivory,CASHMERE,418+s*148,653,74,31,33,19,22,11,()=>0,44,-s*.77);
  }
  for(const group of data.keys()){
    const mesh=new T.Mesh(seal(group),material);mesh.name='Holly | '+group.name;group.add(mesh);
  }
}

function paintFace(c,w,h,mood) {
  c.scale(w/480,h/480);c.translate(-178,-100);
  const fill=(ink,path)=>{c.fillStyle=ink;c.fill(new Path2D(path))};
  function drop(x,y,rx,ry,ink) {
    c.fillStyle=ink;c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fill();
  }
  function fade(x,y,r,ink,outer){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,ink);g.addColorStop(1,outer);return g;
  }
  const skin=fade(418,425,225,'#ffe1cd','#e79376');
  skin.addColorStop(.62,'#ffd4be');skin.addColorStop(.83,'#ffc3ad');
  c.fillStyle=skin;c.fillRect(178,100,480,480);
  const warm=c.createLinearGradient(0,305,0,545);
  warm.addColorStop(0,'#aa483548');warm.addColorStop(.36,'#ffdbbf00');warm.addColorStop(.8,'#ffdac500');warm.addColorStop(1,'#ec7d5f97');
  c.fillStyle=warm;c.fillRect(178,100,480,480);
  drop(418,447,22,22,fade(418,447,16,'#fa90785b','#f9897600'));
  c.save();c.shadowBlur=17;c.shadowOffsetY=10;c.shadowColor='#8c291d54';
  fill('#c8846e','M195 382 Q295 401 336 286 Q426 369 456 363 L459 245 Q532 334 633 381 L652 150 L163 124Z');c.restore();
  const ink='#512626', happy=mood===1,closed=happy||mood===4,sulk=mood===2;
  for(const s of [-1,1]){
    c.save();c.translate(418+s*86,421);c.scale(s,1);
    c.save();c.translate(45,47);c.scale(1.32,1);
    drop(0,0,57,57,fade(0,0,57,'#ff7988bc','#ff6e8400'));c.restore();
    drop(41,45,2.25,1.95,'#fffaf0');
    if(sulk)fill(ink,'M-40 -44 Q-19 -48 0 -65 Q-10 -47 -37 -39Z');
    else fill('#a4543c','M-33 -86 Q-13 -110 17 -96 Q-9 -105 -33 -81Z');
    if(mood===3){
      const g=c.createLinearGradient(0,-46,0,38);g.addColorStop(0,'#ff4882');g.addColorStop(1,'#ed265f');
      fill(g,'M0 39 C-68 -4 -46 -60 -9 -39 L0 -30 Q16 -51 34 -40 C61 -20 39 12 0 39Z');
      drop(-23,-24,5,6,'#ffacc2');
    }else if(closed){
      fill(ink,'M-46 6 Q-16 -44 43 -13 L51 -16 L48 -7 L59 -3 L49 2 L46 11 Q6 -23 -46 6Z');
    }else{
      c.save();
      const clip=new Path2D(sulk?'M-41 -10 L51 -16 Q49 34 0 39 Q-39 39 -41 -10Z':'M-43 -1 C-42 -62 40 -60 48 -4 Q43 37 5 40 Q-44 48 -43 -1Z');
      c.clip(clip);
      const whites=c.createLinearGradient(0,-36,0,25);whites.addColorStop(0,'#d3948e');whites.addColorStop(.5,'#ffe9db');whites.addColorStop(1,'#fff8ef');c.fillStyle=whites;c.fillRect(-66,-70,136,128);
      const iris=c.createLinearGradient(0,-42,0,42);iris.addColorStop(0,'#291318');iris.addColorStop(.59,'#56261e');iris.addColorStop(1,'#8f4432');
      drop(-5,2,31,42,iris); drop(-4,-4,12,21,'#30151465');
      drop(-4,35,22,17,'#e2875648');drop(-11,-20,7.7,8,'#fff7f7');
      if(sulk)drop(-11,-1,5,5,'#ffffff');
      c.restore();
      if(sulk)fill(ink,'M-46 -13 L51 -20 L48 -8 L-44 -6Z');
      else fill(ink,'M-44 -8 C-33 -58 21 -65 42 -31 Q47 -23 55 -22 L49 -17 L60 -15 L50 -7 Q51 2 42 15 C46 -32 -7 -62 -44 -8Z M23 -40 L33 -50 Q35 -43 30 -34Z');
    }
    c.restore();
  }
  if(happy){
    fill('#942931','M390 458 Q418 453 446 458 Q445 497 418 498 Q389 494 390 458Z');
    fill('#f27576','M395 483 Q417 466 441 483 Q421 511 395 483Z');
  }else{
    c.strokeStyle=sulk?'#9b483e':'#a7392b';c.lineCap='round';c.lineWidth=5.3;
    c.beginPath();c.moveTo(sulk?405:397,sulk?480:468);c.bezierCurveTo(405,sulk?466:482,431,sulk?466:482,sulk?431:439,sulk?480:468);c.stroke();
  }
}

