// 꼬마산타(남) • Holly pair. The drawing coordinates used by the sculpt are converted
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

export function makeHollyBoy(T,ctex,body,head,joint,faces) {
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
    [119,1,1,418,-3,1],[152,136,119,418,-2,1],[237,196,181,418,0,1],[326,209,193,418,0,1],
    [385,208,191,418,0,1],[436,201,178,418,4,1],[481,173,152,418,11,1],[510,124,122,418,15,1],
    [527,59,73,418,17,1],[531,1,1,418,17,1]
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
  faces.set(0,skin);
  skin.slice(0,4).forEach((mat,i)=>{
    const mesh=new T.Mesh(portraitGeo,mat);
    mesh.name='mood'+i;mesh.visible=i===0;portrait.add(mesh);
  });
  // A single short cap of chestnut covers the scalp and nape even under an
  // accessory hat. Separately swept tapered panels catch light on its surface.
  lathe(head,0x60332e,HAIR,[[113,1,1,418,-17,.92],[141,137,129,418,-18,1],
    [193,216,190,418,-29,.97],[244,224,202,418,-43,1],[310,225,178,418,-53,.98],
    [360,224,148,418,-70,.98],[406,203,114,418,-95,.93],[446,181,84,418,-107,.9],
    [479,132,57,418,-115,.96],[490,52,22,418,-118,.9],[493,1,1,418,-120,.9]],52,33,(p,a,t)=>{
    // Lift the front hairline over the brow, not the temples. The original lift ran
    // across the whole front half and exposed a scalp wedge between the fringe and ear.
    const lift=Math.pow(Math.max(0,cos(a)),1.65);
    return [p[0]+4*sin(a*13)*sin(t*pi),p[1]-t**2*lift*91+3*cos(a*11)*t,p[2]+5*cos(a*11)*sin(t*pi),p[3]];
  });
  const lockOf=(rows,c=0x744039)=>lock(head,c,HAIR,rows,24,23,.015);
  for(const s of [-1,1]){
    const R=rows=>rows.map(([a,...r])=>[418+s*a,...r]);
    orb(head,0xffbf9e,0,418+s*205,426,33,34,45,38,s*.15);
    orb(head,0xe78b7a,0,418+s*218,428,55,18,28,14,s*.19);
    lockOf(R([[127,171,-52,28,37,.9],[183,231,-21,54,64,1],[202,302,3,38,63,1],
      [202,359,27,31,43,.99],[204,395,48,21,30,.99],[197,425,53,9,16,.92],[187,444,53,1,.8,.9]]),0x713b30);
    // The narrow tapered temple clump overlaps the fringe and touches the sideburn
    // without reaching the brow or covering the ear. Shape is mirrored for both sides.
    lockOf(R([[132,180,79,9,18,.84],[156,231,99,29,35,.97],[173,274,99,39,45,.96],
      [187,318,94,34,38,.98],[191,356,84,29,33,.99],[192,390,73,18,25,.97],
      [189,414,65,9,17,.96],[181,429,60,.45,1,.94]]),0x704035);
    lockOf(R([[127,181,-110,21,36,.8],[187,246,-109,52,62,.95],[206,325,-107,43,69,1],
      [202,386,-101,31,65,.97],[187,444,-99,18,38,1],[169,478,-93,.6,2,.9]]),0x754038);
    for(let j=0;j<4;j++){
      const x=20+j*51,z=-228+j*j*11;
      lockOf(R([[x*.54,149,z*.54,30,49,.94],[x*.87,229,z*.87,41,53,1],
        [x+3,299,z,38,52,1],[x+8,367,z-1,38,45,.95],[x-2,419-j,j<3?z+14:z+24,30,40,1],
        [x-16,462-j*4,z+52,13,29,.98],[x-27,477-j*5,z+69,1,1,.91]]),[0x744039,0x713b30,0x774139,0x6d392f][j]);
    }
  }
  // An offset part and five sculpted clumps give the short cut a readable sweep.
  lockOf([[357,166,123,44,30,.77],[323,228,146,57,45,.9],[265,297,160,54,43,1],
    [204,339,140,33,36,.99],[174,371,129,14,20,.95],[154,381,107,.2,.4,.91]],0x6d362f);
  lockOf([[361,146,131,46,44,.71],[331,212,167,58,50,.92],[295,273,185,57,41,1],
    [260,309,179,38,40,.97],[199,342,155,26,33,.98],[168,360,133,.7,1,.95]],0x7e4338);
  lockOf([[374,153,175,40,32,.79],[398,218,201,54,46,.93],[382,278,206,49,44,1],
    [347,319,199,34,38,.98],[310,342,183,16,28,.94],[282,350,174,1,1,.91]],0x7b4134);
  lockOf([[409,153,165,44,46,.78],[467,211,192,54,55,.92],[485,262,196,59,47,1],
    [511,306,188,44,41,.95],[529,347,178,27,27,.97],[524,389,166,.7,1,.97]],0x834638);
  lockOf([[444,159,120,52,48,.76],[520,201,141,63,53,.91],[562,255,159,60,54,.98],
    [593,301,145,46,47,1],[621,330,128,24,30,.96],[642,371,94,.8,1,.93]],0x793f34);
  lockOf([[506,160,92,51,50,.74],[552,206,118,42,56,.89],[604,266,122,35,55,1],
    [622,333,96,25,47,1],[615,393,71,14,22,.98],[607,428,67,.7,1,.91]],0x69362d);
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
  bow(cap,639,205,163,.78,-.13);
  lock(cap,0xe32237,SATIN,[[615,198,173,6,6,.70],[638,229,179,13,8,.93],[645,252,173,11,3,.98]],16,13);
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
  // Mirror the capped curl in the pair; all costume head pieces still toggle together.
  // The single-breasted coat ends over tapered red trousers, not a circle skirt.
  lathe(body,0xce1b32,FELT,[
    [493,25,26,418,-1,.73],[521,79,69,418,0,.9],[566,120,95,418,0,.95],[622,115,102,418,0,1],
    [655,114,108,418,0,.92],[694,120,109,418,0,.91],[728,126,111,418,0,.94],
    [754,121,109,418,0,.88],[765,104,91,418,0,.82],[769,1,1,418,0,.72]
  ],48,29,(p,a,t)=>{
    const vent=24*Math.exp(-((sin(a)*8.5)**2))*Math.max(0,cos(a))*Math.max(0,(t-.62)/.38)**1.5;
    return [p[0],p[1]-vent,p[2],p[3]];
  });
  rim(body,ivory,CASHMERE,418,752,0,115,102,22,23,22,u=>-15*Math.exp(-((sin(u)*6)**2))*Math.max(0,cos(u))+3*cos(u),100);
  // Plush standing collar and working front placket. Accessory scarf replaces just the collar.
  rim(collar,ivory,CASHMERE,418,549,0,89,78,27,28,18,u=>10*cos(u)-5*sin(u)**2,80);
  lock(body,0xb4182e,FELT,[[417,559,93,7,6,.88],[417,596,106,12,6,1],[417,651,107,12,6,1],
    [417,689,112,12,6,.91],[417,723,111,11,3,.87]],14,20);
  for(const [y,z,r] of [[585,104,9],[618,105,8],[717,113,7]])orb(body,0xf8bb54,METAL,418,y,z+7,r,r,6,0,16);
  lathe(body,0x432229,SATIN,[[645,107,103,418,0,.76],[649,118,111,418,0,.9],
    [669,120,115,418,0,.99],[677,120,115,418,0,.78],[679,111,108,418,0,.74]],42,10);
  grid(body,0xffae39,METAL,14,52,(a,t)=>{
    const u=t*tau;
    return [418+(24+6*cos(a))*powS(sin(u),.34),661+(18+6*cos(a))*powS(-cos(u),.34),119+6*sin(a),1];
  },true);
  for(const s of [-1,1]){
    // Discreet pocket seam follows the front curve but stands clear of the coat.
    lock(body,0xb5132d,FELT,[[418+s*62,708,96,2,2,.87],[418+s*80,699,88,2.7,2.6,.9],
      [418+s*99,685,75,2,2,.95],[418+s*105,681,72,.2,.6,.97]],9,12);
  }
  for(const s of [-1,1]){
    const x=418+s*58;
    const leg=pivot(body,'leg'+s,x,sole-.472/unit,0);
    lathe(leg,0xac1c31,FELT,[[710,1,1,x,0,.72],[727,43,43,x,0,.76],[774,46,47,x,0,.97],
      [817,44,43,x,1,1],[866,37,38,x,0,.89],[876,1,1,x,0,.9]],24,15);
    lathe(leg,0x37212b,PATENT,[[832,1,1,x,0,.62],[848,47,46,x,0,.67],[887,48,50,x,0,.84],[908,51,58,x,7,.95],
      [930,54,71,x,16,1],[948,52,68,x,19,.91],[958,44,57,x,18,.85],[961,1,1,x,18,.79]],26,18);
    orb(leg,0x271622,SATIN,x,953,21,53,16.8,69,0,24);
    rim(leg,ivory,CASHMERE,x,851,0,38,40,16,19,12,()=>0,48);
    const arm=pivot(body,'arm'+s,418+103*s,578,35);
    const points=rows=>rows.map(([x,...p])=>[418+s*x,...p]);
    lock(arm,0xd51d30,FELT,points([[78,558,24,4,8,.73],[105,579,29,43,44,.88],[130,616,50,40,40,1],[150,655,64,37,35,.91],[157,670,69,24,25,.84]]),20,15);
    orb(arm,0xffc3a3,0,418+s*171,685,72,29,32,28,.82*s,22);
    rim(arm,ivory,CASHMERE,418+s*153,663,68,32,32,16,19,11,()=>0,44,-s*.77);
  }
  for(const group of data.keys()){
    const mesh=new T.Mesh(seal(group),material);mesh.name='Holly Boy | '+group.name;group.add(mesh);
  }
  // Reflecting the asymmetric cap only, behind the fringe. The paired styles still read at a glance.
  if(cap.scale)cap.scale.x=-1;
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
  fill('#c8846e','M195 378 Q280 378 335 301 Q426 342 460 286 Q507 321 538 358 L601 340 L656 166 L163 124Z');c.restore();
  const ink='#512626', happy=mood===1,closed=happy||mood===4,sulk=mood===2;
  for(const s of [-1,1]){
    c.save();c.translate(418+s*83,415);c.scale(s*.968,.915);
    c.save();c.translate(45,47);c.scale(1.32,1);
    drop(0,0,57,57,fade(0,0,57,'#ff79888e','#ff6e8400'));c.restore();
    drop(39,43,1.6,1.45,'#fff9eb');
    if(sulk)fill(ink,'M-40 -44 Q-19 -48 0 -65 Q-10 -47 -37 -39Z');
    else fill('#8b4c3b','M-37 -72 Q-13 -92 18 -83 Q-7 -89 -36 -65Z');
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
      else fill(ink,'M-44 -8 C-32 -57 23 -64 43 -30 Q47 -24 54 -21 L48 -15 L53 -10 L47 -5 Q49 4 42 15 C46 -32 -7 -62 -44 -8Z');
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

