// Three.js r160+; pass your existing THREE namespace.
export function createSnowVillageAvatarFactory(T){
const PI=Math.PI;
const ctex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);return t;};
const add=(g,geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o;};
const winterCast=(()=>{
 const TAU=2*PI,V=(...a)=>new T.Vector3(...a),seed=n=>{const a=Math.sin(n*127.1+48.77)*43758.5453;return a-Math.floor(a)};
 const cloth=ctex(128,128,(c,w,h)=>{
  c.fillStyle='#b4b4b4';c.fillRect(0,0,w,h);
  for(let y=-8;y<h;y+=8)for(let x=-8;x<w;x+=8){
   c.lineCap='round';c.lineWidth=1.8;c.strokeStyle='#dedede';c.beginPath();
   c.moveTo(x+.6,y+.9);c.quadraticCurveTo(x+1,y+4.4,x+4,y+6);c.quadraticCurveTo(x+7,y+4.4,x+7.3,y+.9);c.stroke();
   c.strokeStyle='#909090';c.lineWidth=.65;c.beginPath();c.moveTo(x+4,y);c.lineTo(x+4,y+2.8);c.stroke();
  }
 });
 const grain=ctex(128,128,(c,w,h)=>{
  c.fillStyle='#bcbcbc';c.fillRect(0,0,w,h);
  for(let i=0;i<3100;i++){const v=150+Math.floor(100*seed(i+819));c.fillStyle='rgb('+v+','+v+','+v+')';const s=.35+seed(i+95)*2;c.fillRect(seed(i+172)*w,seed(i+288)*h,s,s);}
 });
 for(const x of [cloth,grain]){x.wrapS=x.wrapT=T.RepeatWrapping;x.repeat.set(2,1.5);x.anisotropy=2;}
 const M=(color,roughness=.72,metalness=0,bumpMap=null,bumpScale=.045)=>new T.MeshStandardMaterial({color,roughness,metalness,...(bumpMap?{bumpMap,bumpScale}:{} )});
 const wine=M(0xb92040,.88,0,cloth,.034),darkWine=M(0x761b33,.92,0,cloth),trim=M(0xffede0,.91,0,grain,.072),ivory=M(0xfff6ed,.87,0,grain,.030),
 beard=M(0xfff9ee,.75,0,grain,.019),beardDark=M(0xf5e7dd,.78),leather=M(0x392b36,.52,0,grain,.055),sole=M(0x222536,.72),brass=M(0xc99444,.35,.49),thread=M(0xf5cb83,.59),
 skin=M(0xffbb97,.66),skinLight=M(0xffd0ad,.65),pink=M(0xea837e,.71),ink=M(0x2b2232,.39),white=M(0xffffff,.32),black=M(0x15131f,.23),
 deer=M(0xb97744,.82,0,grain,.016),deerLight=M(0xe8ad76,.81,0,grain,.017),deerFur=M(0xffdcaf,.89,0,grain,.022),antler=M(0x725049,.72,0,grain,.028),spruce=M(0x147970,.89,0,cloth,.042),mint=M(0x80c9ab,.84,0,cloth),cranberry=M(0xec2940,.28),snow=M(0xf1f7ff,.92,0,grain,.030),
 ice=M(0x287694,.87,0,cloth,.050),iceL=M(0x73c9e4,.82,0,cloth),amber=M(0xef9b37,.69,0,grain),wood=M(0x80503a,.74,0,grain,.044),
 hair=M(0x603d36,.49),hairSheen=M(0x80534a,.55),chestnut=M(0x724738,.58),holly=M(0x427f55,.70),ruby=M(0xca2c39,.44);
 const ballG=new T.SphereGeometry(1,24,16),smallG=new T.SphereGeometry(1,12,8),cube=new T.BoxGeometry(1,1,1);
 const part=(g,geo,m,x=0,y=0,z=0)=>add(g,geo,m,x,y,z);
 const ell=(g,m,x,y,z,sx,sy,sz,low=false)=>{const o=part(g,low?smallG:ballG,m,x,y,z);o.scale.set(sx,sy,sz);return o;};
 const makeGroup=(g,x=0,y=0,z=0)=>{const q=new T.Group();q.position.set(x,y,z);g.add(q);return q;};
 const box=(g,m,x,y,z,sx,sy,sz)=>{const o=part(g,cube,m,x,y,z);o.scale.set(sx,sy,sz);return o;};
 const curve=pts=>new T.CatmullRomCurve3(pts.map(p=>V(...p)));
 const pipe=(g,m,pts,r=.025,n=15,s=7)=>part(g,new T.TubeGeometry(curve(pts),n,r,s,false),m);
 const loop=(g,m,y,r,zScale,th=.045)=>{const o=part(g,new T.TorusGeometry(r,th,8,36),m,0,y,0);o.rotation.x=-PI/2;o.scale.y=zScale;return o;};
 const taper=(g,m,A,B,ra,rb)=>{const a=V(...A),b=V(...B),ab=b.clone().sub(a),o=part(g,new T.CylinderGeometry(rb,ra,ab.length(),10),m,...a.addScaledVector(ab,.5).toArray());o.quaternion.setFromUnitVectors(V(0,1,0),ab.normalize());return o;};
 function sculpt(g,m,profile,sz=1,bend=()=>[0,0],pleat=0){
  const geo=new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),40);
  const a=geo.attributes.position;
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),z=a.getZ(i),t=Math.atan2(x,z),v=bend(y),k=1+pleat*(Math.sin(t*5+y*3)+.42*Math.sin(t*9-y*9));
   a.setXYZ(i,x*k+v[0],y,z*k*sz+v[1]);
  }
  geo.computeVertexNormals();return part(g,geo,m);
 }
 function scrunch(g,m,sgn,back=false){
  const q=makeGroup(g,sgn*.33,.61,0);
  ell(q,m,0,-.18,0,.226,.295,.24);
  ell(q,leather,0,-.377,.096,.239,.227,.355);
  ell(q,sole,0,-.535,.115,.245,.069,.348);
  ell(q,back?ivory:trim,0,-.17,.017,.244,.096,.251);
  if(!back)for(let i=0;i<3;i++)pipe(q,thread,[[-.093,-.267-i*.051,.299],[0,-.255-i*.053,.325],[.093,-.267-i*.051,.299]],.013,6,5);
  return q;
 }
 function sleeves(g,m,s){
  const a=makeGroup(g,s*.625,1.60,.015);
  ell(a,m,s*.14,-.235,0,.235,.398,.25).rotation.z=s*.27;
  ell(a,trim,s*.24,-.514,.018,.184,.103,.188);
  ell(a,leather,s*.26,-.621,.067,.147,.174,.155);
  ell(a,leather,s*.155,-.618,.126,.080,.098,.092,true);
  return a;
 }
 function gaze(head,s,x,y,z,irisColor,size=1){
  const e=makeGroup(head,x,y,z);e.rotation.y=s*.26;
  const pupil=makeGroup(e);pupil.scale.setScalar(size);
  ell(pupil,ivory,0,0,0,.131,.147,.079);
  ell(pupil,irisColor,0,-.006,.057,.104,.122,.037);
  ell(pupil,black,0,-.006,.086,.065,.082,.024);
  ell(pupil,white,-.028,.045,.102,.026,.032,.007,true);
  ell(pupil,white,.032,-.044,.109,.012,.016,.004,true);
  pipe(pupil,ink,[[-.13,.025,.04],[-.082,.117,.055],[0,.147,.048],[.091,.119,.048],[.134,.039,.035]],.017,14,6);
  return e;
 }
 function smile(head,m,z,y,w=.15){pipe(head,m,[[-w,y+.041,z-.022],[-w*.6,y-.004,z],[0,y-.017,z+.007],[w*.6,y-.004,z],[w,y+.041,z-.022]],.017,16,7);}
 function medal(g,x,y,z,m=brass){
  const u=part(g,new T.CylinderGeometry(.072,.072,.037,16),m,x,y,z);u.rotation.x=PI/2;
  ell(g,thread,x,y,z+.023,.029,.029,.009,true);
 }
 function scarf(g,m,line,y,r,zRatio,sw=.28,tails=true){
  const q=makeGroup(g);loop(q,m,y,r,zRatio,.122);loop(q,line,y+.063,r+.065,zRatio,.033);loop(q,m,y-.048,r+.05,zRatio,.058);
  if(!tails)return q;
  const z=r*zRatio+.12;
  ell(q,m,.28,y-.052,z,.207,.148,.116);
  for(const s of [-1,1]){
   const len=s===1?.63:.48,position=[],uv=[],idx=[];
   const point=(t,u)=>[.26+s*.055+s*sw*t+u*(.29+.045*t),y-.08-t*len+u*s*.045,z+.043+Math.sin(t*2.8)*.13+t*.07+.039*(1-4*u*u)];
   for(let i=0;i<=12;i++)for(let j=0;j<=4;j++){const t=i/12,u=j/4-.5;position.push(...point(t,u));uv.push(j/4,t);if(i<12&&j<4){const a=i*5+j;idx.push(a,a+5,a+1,a+1,a+5,a+6);}}
   const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(position,3));h.setAttribute('uv',new T.Float32BufferAttribute(uv,2));h.setIndex(idx);h.computeVertexNormals();const layer=m.clone();layer.side=T.DoubleSide;part(q,h,layer);
   for(const t of [.81,.89])pipe(q,line,[-.48,-.25,0,.25,.48].map(u=>{const p=point(t,u);p[2]+=.012;return p;}),.012,9,5);
   for(let i=0;i<7;i++){const a=point(1,(i-3)/7);taper(q,line,a,[a[0]+(i-3)*.010,a[1]-.067-seed(i)*.04,a[2]+.017],.012,.008);}
  }
  return q;
 }
 function emblem(g,m,x,y,z,s=.12){
  const q=makeGroup(g,x,y,z);
  for(let i=0;i<3;i++){const o=box(q,m,0,0,0,.025,s*2,.022);o.rotation.z=i*PI/3;}
  return q;
 }
 function snowHead(g){
  // Compact forms are lightly uneven, with coal pieces embedded rather than floating.
  const head=makeGroup(g,0,2.63,0);
  ell(head,snow,0,0,0,.714,.669,.642);
  for(const s of [-1,1]){
   const e=makeGroup(head,s*.257,.07,.594);
   ell(e,ink,0,0,0,.090,.105,.054);ell(e,white,-.024,.03,.054,.019,.022,.007,true);
   ell(head,pink,s*.461,-.074,.487,.10,.043,.025,true).rotation.y=s*.61;
   if(!head.userData.eyes)head.userData.eyes=[];head.userData.eyes.push(e);
  }
  const carrot=makeGroup(head,-.03,-.115,.64);carrot.rotation.set(1.39,0,-.14);
  sculpt(carrot,amber,[[-.015,.07],[.01,.123],[.099,.101],[.19,.078],[.36,.043],[.49,.010],[.50,.001]],.90, y=>[.12*y*y,0]);
  for(const y of [.13,.235,.31])pipe(carrot,wood,[[-.039,y,.069],[.007,y-.004,.078],[.039,y-.011,.065]],.0065,6,5);
  for(let i=-2;i<=2;i++)ell(head,ink,i*.082,-.270+Math.abs(i)*.021,.593-Math.abs(i)*.018,.027,.028,.013,true);
  return head;
 }
 function snowbody(g,b){
  ell(b,snow,0,.864,-.012,.969,.853,.853);
  ell(b,snow,0,1.60,.014,.80,.686,.733);
  const head=snowHead(b);
  const cap=makeGroup(head,0,.41,0);cap.rotation.z=-.12;
  sculpt(cap,ice,[[-.02,.56],[.047,.677],[.205,.648],[.37,.547],[.484,.37],[.537,.19],[.557,.003]],.91,y=>[-.12*y,-.035*y],.016);
  loop(cap,iceL,.021,.626,.89,.103);loop(cap,ice,.09,.655,.89,.033);
  ell(cap,ivory,-.08,.609,-.025,.17,.168,.160);emblem(cap,ivory,.135,.176,.589,.074);
  const sc=scarf(b,ice,iceL,2.079,.636,.9,.19);
  for(const [y,z] of [[1.78,.725],[1.56,.755],[1.31,.735]]){ell(b,ink,.01,y,z,.062,.068,.05,true);ell(b,white,-.009,y+.017,z+.044,.013,.015,.010,true);}
  const arms=[];
  for(const s of [-1,1]){
   const a=makeGroup(b,s*.643,1.535,.028);arms.push(a);
   pipe(a,wood,[[0,0,0],[s*.36,.07,-.01],[s*.61,.27,.032],[s*.87,.355,.065]],.059,18,7);
   taper(a,wood,[s*.58,.248,.03],[s*.66,.52,.093],.047,.020);
   taper(a,wood,[s*.73,.314,.055],[s*.95,.244,.136],.040,.019);
   ell(a,ivory,s*.44,.167,.009,.132,.036,.057,true).rotation.z=s*.49;
  }
  return {arms,legs:[],eyes:head.userData.eyes,cap,scarf:sc,head,hand:arms[1]};
 }
 function parka(g,b,kind){
  const santa=kind===0,stag=kind===1;
  const jacket=stag?deer:wine,accent=stag?spruce:darkWine;
  sculpt(b,jacket,[[.55,.02],[.56,.61],[.65,.752],[.88,.774],[1.08,.715],[1.38,.70],[1.61,.616],[1.78,.48],[1.86,.40],[1.87,.005]],.74,
   y=>[0,(1.3-y)*.06],.025);
  loop(b,stag?deerFur:ivory,.664,.707,.76,.071);
  const legs=[scrunch(b,jacket,-1,!santa),scrunch(b,jacket,1,!santa)];
  const arms=[sleeves(b,jacket,-1),sleeves(b,jacket,1)];
  const h=makeGroup(b,0,2.47,0),eyes=[];
  if(santa){
   const collar=makeGroup(b);loop(collar,ivory,1.707,.565,.84,.115);
   const belt=makeGroup(b);loop(belt,leather,1.03,.704,.781,.079);
   box(belt,brass,.04,1.046,.629,.315,.249,.052);box(belt,leather,.04,1.046,.663,.214,.146,.028);
   box(belt,thread,.06,1.05,.686,.201,.033,.016);
   const placket=pipe(b,ivory,[[-.04,1.73,.40],[-.037,1.47,.515],[-.03,1.20,.586]],.057);
   for(const [y,z] of [[1.33,.581],[1.54,.538],[.83,.626]])medal(b,.15,y,z);
   for(const s of [-1,1]){
    pipe(b,darkWine,[[s*.22,.82,.558],[s*.30,.78,.546],[s*.45,.788,.469],[s*.51,.87,.430]],.028);
    pipe(b,accent,[[s*.43,1.39,.371],[s*.52,1.46,.341],[s*.57,1.58,.285]],.024);
   }
   ell(h,skin,0,0,.009,.736,.670,.628);
   ell(h,beard,0,-.23,.135,.738,.590,.571);
   const beardBib=sculpt(h,beard,[[-.94,.006],[-.89,.197],[-.77,.421],[-.56,.606],[-.37,.671],[-.27,.541],[-.21,.003]],.60,
      y=>[.09*Math.sin(y*5),.32+.07*Math.sin(y*5)],.043);
   // The face opening and cheek lobes form a continuous beard contour.
   ell(h,skinLight,0,.054,.400,.578,.488,.318);
   for(const s of [-1,1]){
    ell(h,skin,s*.711,-.022,.033,.133,.175,.112);ell(h,pink,s*.758,-.028,.117,.057,.077,.032,true);
    ell(h,pink,s*.428,-.053,.624,.12,.052,.026,true).rotation.y=.44*s;
    eyes.push(gaze(h,s,s*.249,.161,.656,M(0x6a3e39,.39),.81));
    pipe(h,beard,[[s*.128,.326,.62],[s*.223,.353,.627],[s*.339,.327,.598]],.043,12,8);
    ell(h,beard,s*.196,-.182,.666,.241,.102,.142).rotation.z=s*.23;
    for(let i=0;i<3;i++)pipe(h,beardDark,[[s*(.20+i*.065),-.40+i*.017,.716-i*.027],[s*(.17+i*.072),-.51-i*.035,.693-i*.013],[s*(.055+i*.068),-.617-i*.048,.611-i*.012]],.010,10,6);
   }
   ell(h,skin,.005,.003,.749,.171,.134,.155);
   smile(h,ink,.685,-.317,.117);
   const cap=makeGroup(h,0,.42,0);
   loop(cap,ivory,.009,.650,.88,.119);loop(cap,trim,.081,.661,.87,.044);
   sculpt(cap,wine,[[.02,.61],[.09,.655],[.257,.616],[.463,.496],[.606,.364],[.675,.267],[.70,.153],[.661,.066],[.624,.002]],.89,
     y=>[.87*Math.pow(Math.max(0,y),1.86),-.081*y],.038);
   ell(cap,ivory,.661,.642,-.060,.163,.156,.16);
   emblem(cap,thread,-.324,.17,.494,.083);
   return {eyes,legs,arms,head:h,cap,scarf:null,hand:arms[1]};
  }
  if(stag){
   // The upright fawn has a muzzle, mobile ears and branched antlers, not a human head under a cap.
   ell(b,deerFur,0,1.36,.444,.437,.489,.16);
   ell(b,deer,0,1.01,-.558,.244,.26,.203).rotation.x=-.39;
   ell(b,deerFur,0,1.127,-.644,.125,.127,.089);
   ell(h,deer,0,.015,0,.713,.671,.64);
   ell(h,deerLight,0,-.074,.385,.551,.435,.359);
   ell(h,deerFur,0,-.207,.662,.423,.271,.274);
   const antlers=makeGroup(h);
   for(const s of [-1,1]){
    const e=makeGroup(h,s*.61,.365,-.009);e.rotation.z=-s*.67;e.rotation.y=s*.27;
    const outer=ell(e,deer,0,.229,0,.209,.390,.125);outer.rotation.z=-s*.12;
    ell(e,pink,s*.012,.242,.083,.127,.278,.048).rotation.z=-s*.12;
    ell(e,deerFur,0,.111,.058,.121,.165,.064,true);
    eyes.push(gaze(h,s,s*.316,.154,.625,M(0x643a32,.36),1));
    pipe(h,deer,[[s*.194,.308,.615],[s*.314,.360,.615],[s*.430,.322,.540]],.033,11,7);
    ell(h,pink,s*.445,-.082,.633,.079,.044,.022,true);
    const A=[s*.358,.487,-.162],B=[s*.543,.777,-.153],C=[s*.654,1.035,-.178],D=[s*.600,1.257,-.206],E=[s*.935,1.035,-.192],F=[s*.794,1.199,-.225];
    for(const [p,q,a,c] of [[A,B,.092,.077],[B,C,.076,.057],[C,D,.058,.025],[B,E,.058,.026],[C,F,.046,.021]]){
      taper(antlers,antler,p,q,a,c);ell(antlers,antler,...q,c,c,c,true);
    }
    for(let i=0;i<3;i++)ell(h,deerFur,s*(.48+i*.044),.041+i*.072,.543-i*.062,.027,.023,.011,true);
   }
   ell(h,cranberry,0,-.117,.904,.162,.134,.116);
   ell(h,pink,-.044,-.071,.995,.043,.025,.009,true);
   smile(h,ink,.867,-.329,.111);
   const sc=scarf(b,spruce,mint,1.91,.540,.84,.22);
   const bell=part(sc,new T.SphereGeometry(.103,14,10),brass,-.061,1.655,.587);
   pipe(sc,leather,[[-.105,1.627,.659],[-.060,1.612,.681],[-.025,1.628,.666]],.011,8,5);
   return {eyes,legs,arms,head:h,cap:null,scarf:sc,antlers,hand:arms[1]};
  }
  // Original winter-stage stylization; only selected in the developer's local view.
  ell(h,hair,0,-.041,-.221,.759,.789,.661);
  const back=makeGroup(h,0,-.24,-.37);
  sculpt(back,hair,[[-1.31,.035],[-1.18,.68],[-.90,.84],[-.59,.83],[-.30,.79],[.17,.666],[.37,.522],[.51,.009]],.68,y=>[-.064*y,.024*y],.047);
  for(const side of [-1,1])for(let n=0;n<3;n++){
   const off=n*.09; const A=[side*(.62-off),.38,-.17+off], B=[side*(.74+off),-.22,-.25+off], C=[side*(.72+off),-.68,.02+off], D=[side*(.86+off),-1.04,-.07+off], E=[side*(.75+off),-1.41,-.12+off];
   pipe(h,n===1?chestnut:hair,[A,B,C,D,E],.111-.016*n,24,9);ell(h,hair,...E,.073,.084,.076,true);
  }
  ell(h,skinLight,0,.008,.103,.667,.687,.599);
  for(const s of [-1,1]){
   ell(h,skin,s*.635,-.118,.06,.11,.153,.096);
   ell(h,thread,s*.681,-.23,.142,.042,.082,.034,true);
   eyes.push(gaze(h,s,s*.251,.032,.657,M(0x683a32,.41),.92));
   pipe(h,hair,[[s*.143,.221,.636],[s*.243,.253,.650],[s*.356,.222,.596]],.022,11,7);
   ell(h,pink,s*.406,-.155,.561,.096,.044,.022,true).rotation.y=s*.42;
   const x=s*.625;
   pipe(h,hair,[[x*.69,.455,.436],[x,.242,.381],[x*1.06,-.22,.213],[x*1.10,-.56,.091]],.118,18,9);
   pipe(h,chestnut,[[x*.67,.474,.507],[x*.95,.261,.480],[x*1.08,-.19,.320],[x*1.10,-.53,.218]],.027,18,7);
  }
  sculpt(h,hair,[[.33,.52],[.39,.652],[.48,.693],[.58,.628],[.68,.449],[.731,.244],[.755,.003]],.87,y=>[-.075*y,-.021*y]);
  for(let i=0;i<5;i++){
   const u=i/4,x=-.51+u*.91, front=.535+.116*(1-Math.abs(.5-u)*2);
   const lock=ell(h,i%2?hair:chestnut,x,.42-.085*Math.sin(u*PI),front,.147+.027*(i===2),.25,.122);
   lock.rotation.z=.62-.82*u;
   pipe(h,hairSheen,[[x*.91-.027,.555,front+.025],[x-.031,.433,front+.121],[x+.036,.268-.053*Math.sin(u*PI),front+.077]],.009,13,6);
  }
  ell(h,skin,0,-.112,.692,.072,.086,.055,true);
  smile(h,M(0x9d4959,.59),.583,-.243,.110);
  const sc=scarf(b,ivory,trim,1.847,.518,.86,.16,false);
  const bow=makeGroup(sc,0,1.667,.566);
  for(const side of [-1,1]){
   ell(bow,wine,side*.139,.05,0,.162,.107,.068).rotation.z=side*.31;
   ell(bow,darkWine,side*.071,-.083,-.006,.056,.118,.045).rotation.z=-side*.29;
  }
  ell(bow,wine,0,.032,.044,.074,.070,.057);
  loop(b,leather,1.05,.689,.76,.063);
  box(b,brass,0,1.07,.578,.230,.186,.050);box(b,leather,0,1.07,.612,.152,.117,.025);
  pipe(b,ivory,[[0,1.548,.52],[0,1.361,.578],[0,1.21,.593]],.035);
  const cap=makeGroup(h,0,.525,0);cap.rotation.z=-.18;
  loop(cap,ivory,.044,.671,.917,.120);
  sculpt(cap,wine,[[.052,.648],[.125,.671],[.294,.607],[.454,.506],[.582,.388],[.649,.252],[.599,.149],[.535,.061],[.477,.004]],.894,y=>[1.18*Math.pow(Math.max(0,y),1.7),-.08*y],.028);
  ell(cap,ivory,.849,.457,-.068,.163,.156,.158);
  for(const [x,y,z,j] of [[.375,.169,.515,-.26],[.48,.104,.485,.52]]){
   ell(cap,holly,x,y,z,.102,.177,.033,true).rotation.z=j;
   pipe(cap,mint,[[x-.04,y-.096,z+.03],[x,y,z+.031],[x+.034,y+.097,z+.031]],.008,7,6);
  }
  for(const [x,y,z] of [[.425,.083,.560],[.51,.099,.51],[.465,.150,.546]])ell(cap,ruby,x,y,z,.059,.059,.053,true);
  return {eyes,legs,arms,head:h,cap,scarf:sc,hand:arms[1]};
 }

 // Chibi figure sculpt: closed 3D forms, independent joint pivots and shared materials.
 const chRed=M(0xd52d3e,.80,0,grain,.018),chRedDark=M(0xa71e32,.77),chFur=M(0xfff3ed,.91,0,grain,.035),
 chSkin=M(0xffd3b6,.62),chCheek=M(0xf49b9b,.78),chHair=M(0x754637,.52),chHairLight=M(0x8a5442,.58),
 chBrown=M(0x61372a,.42),chPupil=M(0x38211e,.27),chBoot=M(0x30252c,.42),chGold=M(0xe9b34f,.34,.38),
 chGreen=M(0x397d5a,.75),chSnow=M(0xfaf4f8,.85,0,grain,.023),chBlue=M(0x468eb7,.78,0,cloth,.023),
 chFawn=M(0xbb8050,.83,0,grain,.015),chMuzzle=M(0xffd9ae,.82),chMouth=M(0x9b4b43,.6);
 function tuft(g,m,points,width,depth){
  const c=curve(points),pos=[],uv=[],idx=[],N=20,K=12;
  for(let i=0;i<=N;i++){
   const t=i/N,p=c.getPoint(t),tan=c.getTangent(t).normalize();
   let u=tan.clone().cross(V(0,0,1));if(u.lengthSq()<.001)u=tan.clone().cross(V(1,0,0));u.normalize();
   const v=tan.clone().cross(u).normalize(),f=.025+.975*Math.pow(Math.sin(PI*t),.58);
   for(let j=0;j<=K;j++){
    const a=j/K*TAU,q=p.clone().addScaledVector(u,Math.cos(a)*width*f).addScaledVector(v,Math.sin(a)*depth*f);
    pos.push(q.x,q.y,q.z);uv.push(j/K,t);
    if(i<N&&j<K){const k=i*(K+1)+j;idx.push(k,k+1,k+K+1,k+1,k+K+2,k+K+1);}
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
  return part(g,geo,m);
 }
 function chEye(h,s,x,y,z,deerKind=false){
  const e=makeGroup(h,x,y,z);e.rotation.y=s*.25;
  ell(e,white,0,0,0,.229,.254,.065);
  ell(e,chBrown,.009*s,-.011,.050,.176,.229,.040);
  ell(e,chPupil,.009*s,.021,.076,.130,.179,.024);
  ell(e,white,-.058,.092,.096,.049,.057,.011,true);
  ell(e,white,.067,-.105,.093,.022,.025,.008,true);
  pipe(e,chPupil,[[-.222,.04,.023],[-.158,.199,.055],[0,.254,.057],[.145,.195,.055],[.218,.062,.021]],.023,16,8);
  if(!deerKind)pipe(e,chPupil,[[s*.16,.17,.044],[s*.237,.211,.031],[s*.260,.23,.014]],.018,9,6);
  return e;
 }
 function chBow(g,x,y,z,s=1){
  const q=makeGroup(g,x,y,z);q.scale.setScalar(s);
  for(const side of [-1,1]){
   ell(q,chRed,side*.15,.036,0,.182,.115,.080).rotation.z=side*.26;
   ell(q,chRedDark,side*.083,-.118,-.015,.073,.158,.047).rotation.z=-side*.29;
  }
  ell(q,chRed,0,.018,.060,.081,.090,.077);return q;
 }
 function chHat(h){
  const q=makeGroup(h,0,.53,0);q.rotation.z=-.09;
  sculpt(q,chRed,[[.03,.82],[.10,.88],[.29,.845],[.49,.729],[.65,.548],[.77,.36],[.80,.18],[.74,.06],[.70,.003]],.84,y=>[.79*Math.pow(Math.max(0,y),1.8),-.055*y],.018);
  loop(q,chFur,.015,.83,.86,.145);
  for(let i=0;i<24;i++){const a=i/24*TAU;ell(q,chFur,Math.sin(a)*.83,.015+Math.cos(a*4)*.012,Math.cos(a)*.714,.133,.13,.126,true);}
  ell(q,chFur,.91,.68,-.045,.18,.18,.175);
  const deco=makeGroup(q,.59,.082,.60);deco.rotation.y=.30;
  for(const side of [-1,1]){
   ell(deco,chGreen,side*.073,.103,0,.086,.164,.027).rotation.z=side*.62;
   pipe(deco,chGreen,[[0,.006,.03],[side*.083,.105,.03],[side*.15,.20,.012]],.013,8,5);
  }
  for(const [x,y] of [[-.06,.004],[.055,.015],[.003,.092]])ell(deco,chRed,x,y,.049,.058,.058,.05);
  chBow(q,.77,-.015,.51,.68);return q;
 }
 function chibi(g,b,kind){
  const girl=kind===3,stag=kind===1,jacket=stag?chFawn:chRed;
  const legs=[],arms=[],eyes=[];
  sculpt(b,jacket,[[.51,.005],[.54,girl?.66:.59],[.66,girl?.69:.61],[.86,.55],[1.13,.48],[1.40,.45],[1.56,.38],[1.65,.005]],.79,y=>[0,0],girl?.022:.012);
  loop(b,stag?chMuzzle:chFur,.59,girl?.65:.57,.80,.088);
  for(const s of [-1,1]){
   const leg=makeGroup(b,s*.27,.59,0);legs.push(leg);
   ell(leg,stag?chFawn:girl?chSkin:chRed,0,-.15,0,.182,.235,.184);
   ell(leg,stag?chBrown:chBoot,0,-.356,.063,.215,.225,.275);
   ell(leg,chBoot,0,-.530,.08,.215,.046,.269);
   ell(leg,stag?chMuzzle:chFur,0,-.168,.025,.218,.090,.212);
   const arm=makeGroup(b,s*.46,1.41,.012);arms.push(arm);
   ell(arm,jacket,s*.133,-.205,0,.188,.30,.199).rotation.z=s*.40;
   ell(arm,stag?chMuzzle:chFur,s*.234,-.423,.015,.166,.099,.161).rotation.z=s*.28;
   ell(arm,stag?chBrown:chSkin,s*.268,-.516,.034,.141,.133,.136);
  }
  let sc;
  if(stag){
   ell(b,chMuzzle,0,1.13,.356,.346,.401,.111);
   ell(b,chFawn,0,.91,-.46,.181,.214,.173).rotation.x=-.4;
   sc=scarf(b,spruce,mint,1.54,.414,.89,.15);
   ell(sc,chGold,-.12,1.29,.51,.084,.085,.08);
  }else{
   sc=makeGroup(b);
   loop(sc,chFur,1.49,.405,.94,.105);chBow(sc,0,1.37,.435,girl?1:.79);
   loop(b,chBoot,.94,.53,.79,.064);
   box(b,chGold,0,.94,.475,.235,.185,.065);box(b,chBoot,0,.94,.514,.145,.106,.022);
   if(!girl)for(const y of [1.17,.76])ell(b,chGold,0,y,y>.9?.435:.505,.042,.044,.025,true);
  }
  const h=makeGroup(b,0,2.35,0);let cap=null,antlers=null;
  if(stag){
   ell(h,chFawn,0,.025,0,.91,.84,.71);
   ell(h,chMuzzle,0,-.23,.50,.54,.34,.30);
   for(const s of [-1,1]){
    const e=makeGroup(h,s*.73,.48,-.04);e.rotation.z=-s*.89;
    ell(e,chFawn,0,.19,0,.22,.35,.13);
    ell(e,chCheek,0,.205,.09,.136,.24,.044);
    eyes.push(chEye(h,s,s*.37,.07,.655,true));
    ell(h,chCheek,s*.53,-.22,.55,.115,.055,.022).rotation.y=s*.45;
    pipe(h,chBrown,[[s*.22,.37,.64],[s*.34,.42,.64],[s*.46,.38,.58]],.025,10,6);
    for(let j=0;j<3;j++)ell(h,chMuzzle,s*(.53+j*.048),.29+j*.07,.55-j*.06,.025,.024,.014,true);
   }
   antlers=makeGroup(h);
   for(const s of [-1,1]){
    const A=[s*.43,.62,-.16],B=[s*.53,.91,-.16],C=[s*.69,1.19,-.18];
    tuft(antlers,antler,[A,B,C,[s*.63,1.39,-.20]],.106,.083);
    tuft(antlers,antler,[B,[s*.78,1.03,-.17],[s*.94,1.16,-.18]],.075,.063);
    tuft(antlers,antler,[C,[s*.88,1.29,-.20]],.056,.048);
   }
   ell(h,cranberry,0,-.205,.804,.17,.133,.12);
   ell(h,white,-.047,-.164,.913,.036,.024,.007,true);
   smile(h,chMouth,.751,-.389,.115);
  }else{
   // A solid overlapping hair cap covers the entire back and crown from every viewing angle.
   ell(h,chHair,0,.125,-.19,.98,.91,.68);
   if(girl){
    ell(h,chHair,0,-.40,-.41,.92,.85,.55);
    for(const s of [-1,1]){
     for(let j=0;j<3;j++){
      const o=j*.085;
      tuft(h,j===2?chHairLight:chHair,[[s*(.65-o),.55,-.19+o],[s*(.86+o),.01,-.34+o],[s*(.78+o),-.43,-.24+o],[s*(.97+o),-.91,-.21+o],[s*(.75+o),-1.18,-.09+o]],.21-j*.021,.20-j*.025);
     }
    }
   }
   ell(h,chSkin,0,-.035,.09,.88,.765,.67);
   for(const s of [-1,1]){
    ell(h,chSkin,s*.851,-.12,.015,.135,.17,.122);
    ell(h,chCheek,s*.90,-.125,.102,.055,.075,.032,true);
    eyes.push(chEye(h,s,s*.325,-.039,.683));
    ell(h,chCheek,s*.535,-.285,.593,.132,.066,.026).rotation.y=s*.50;
    ell(h,white,s*.586,-.261,.619,.021,.013,.005,true).rotation.y=s*.50;
    pipe(h,chHair,[[s*.20,.255,.665],[s*.29,.284,.666],[s*.39,.267,.631]],.022,10,6);
    tuft(h,chHair,[[s*.53,.68,.29],[s*.77,.35,.40],[s*.85,-.065,.27],[s*.68,-.35,.32]],.188,.165);
   }
   // Broad, tapered, interlocking fringe instead of exposed scalp or detached strands.
   for(let i=0;i<5;i++){
    const x=-.62+i*.30,sgn=x<0?-1:1;
    tuft(h,i===2?chHairLight:chHair,[[x*.63,.79,.22],[x*.85,.59,.56],[x,.39,.704],[x+sgn*.13,.20+Math.abs(x)*.19,.684]],.199,.112);
   }
   ell(h,chSkin,0,-.205,.747,.067,.060,.042,true);
   smile(h,chMouth,.678,-.386,.128);
   cap=chHat(h);
  }
  return {eyes,legs,arms,head:h,cap,scarf:sc,antlers,hand:arms[1]};
 }
 function chibiSnow(g,b){
  ell(b,chSnow,0,.71,0,.82,.71,.76);
  ell(b,chSnow,0,1.44,.01,.70,.64,.65);
  const h=makeGroup(b,0,2.48,0),eyes=[],arms=[];
  ell(h,chSnow,0,0,0,.90,.80,.76);
  for(const s of [-1,1]){
   eyes.push(chEye(h,s,s*.32,.04,.681,true));
   ell(h,chCheek,s*.51,-.25,.60,.118,.062,.026).rotation.y=s*.47;
   const a=makeGroup(b,s*.57,1.52,0);arms.push(a);
   pipe(a,wood,[[0,0,0],[s*.25,-.08,0],[s*.51,.035,.06]],.060,12,7);
   ell(a,chBlue,s*.56,.035,.07,.16,.175,.14).rotation.z=s*.30;
   ell(a,chFur,s*.43,-.035,.06,.08,.13,.11);
   ell(a,chBlue,s*.50,.14,.15,.082,.095,.085,true);
  }
  const carrot=makeGroup(h,0,-.20,.735);carrot.rotation.x=PI/2;
  sculpt(carrot,amber,[[0,.10],[.07,.12],[.17,.087],[.31,.04],[.38,.001]],.90,y=>[.04*y,0]);
  smile(h,chMouth,.704,-.385,.135);
  const cap=makeGroup(h,0,.52,0);cap.rotation.z=-.09;
  sculpt(cap,chBlue,[[0,.77],[.14,.78],[.32,.69],[.47,.49],[.56,.21],[.59,.002]],.85);
  loop(cap,chFur,.01,.76,.86,.122);ell(cap,chFur,-.035,.64,0,.169,.164,.166);
  emblem(cap,white,.20,.17,.617,.085);
  const sc=scarf(b,chBlue,iceL,1.93,.59,.9,.16);
  for(const [y,z] of [[1.51,.647],[1.14,.667],[.82,.755]])ell(b,chBrown,0,y,z,.057,.062,.043,true);
  return {eyes,arms,legs:[],head:h,cap,scarf:sc,hand:arms[1]};
 }

 function pack(root){
  // Batch immobile details inside each articulation. No batching across a movable pivot.
  for(const group of root.children.filter(o=>o.isGroup))pack(group);
  const bins=new Map(),nrm=new T.Matrix3(),p=V(),n=V();
  for(const o of root.children.filter(o=>o.isMesh)){
   if(!bins.has(o.material))bins.set(o.material,[]);
   bins.get(o.material).push(o);
  }
  for(const [m,v] of bins){
   if(v.length<2)continue;
   const pos=[],nor=[],uv=[],indices=[];
   for(const o of v){
    o.updateMatrix();nrm.getNormalMatrix(o.matrix);
    const a=o.geometry.attributes,b=pos.length/3;
    for(let i=0;i<a.position.count;i++){
     p.fromBufferAttribute(a.position,i).applyMatrix4(o.matrix);pos.push(p.x,p.y,p.z);
     n.fromBufferAttribute(a.normal,i).applyNormalMatrix(nrm);nor.push(n.x,n.y,n.z);
     uv.push(a.uv?.getX(i)||0,a.uv?.getY(i)||0);
    }
    const idx=o.geometry.index;
    if(idx){for(let i=0;i<idx.count;i++)indices.push(b+idx.getX(i));}
    else{for(let i=0;i<a.position.count;i++)indices.push(b+i);}
    root.remove(o);
    if(![ballG,smallG,cube].includes(o.geometry))o.geometry.dispose();
   }
   const baked=new T.BufferGeometry();
   baked.setAttribute('position',new T.Float32BufferAttribute(pos,3));baked.setAttribute('normal',new T.Float32BufferAttribute(nor,3));baked.setAttribute('uv',new T.Float32BufferAttribute(uv,2));baked.setIndex(indices);part(root,baked,m);
  }
 }
 const fit=[
  {ny:1.49,rx:.49,rz:.45,drop:.52,h:2.90,hr:.83,hz:.86,back:-.47,by:1.40,shoulder:.46},
  {ny:1.54,rx:.49,rz:.45,drop:.52,h:2.91,hr:.82,hz:.86,back:-.48,by:1.40,shoulder:.46},
  {ny:1.93,rx:.68,rz:.59,drop:.57,h:3.00,hr:.76,hz:.86,back:-.65,by:1.55,shoulder:.58},
  {ny:1.49,rx:.49,rz:.45,drop:.52,h:2.90,hr:.83,hz:.86,back:-.94,by:1.40,shoulder:.46}
 ];
 const masters=new Map(),shadow=ctex(64,64,(c,w)=>{const r=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);r.addColorStop(0,'#30355766');r.addColorStop(.43,'#30355745');r.addColorStop(1,'#30355700');c.fillStyle=r;c.fillRect(0,0,w,w);}),
 shade=new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false});
 function master(kind){
  const root=new T.Group(),b=makeGroup(root);b.name='rig:body';
  const rig=kind===2?chibiSnow(root,b):chibi(root,b,kind);
  rig.legs.forEach((x,i)=>x.name='rig:leg'+i);rig.arms.forEach((x,i)=>x.name='rig:arm'+i);rig.eyes.forEach((x,i)=>x.name='rig:eye'+i);
  for(const key of ['head','cap','scarf','antlers'])if(rig[key])rig[key].name='rig:'+key;
  pack(root);
  for(const [name,sx,sy,x,z] of [['shade',2.63,2.27,0,0],['cast',3.72,1.65,1.36,-.81]]){
   const s=part(root,new T.PlaneGeometry(sx,sy),shade,x,.023,z);s.rotation.x=-PI/2;s.visible=false;s.name='rig:'+name;
  }
  masters.set(kind,root);return root;
 }
 function build(kind){
  const root=(masters.get(kind)||master(kind)).clone(true),by=n=>root.getObjectByName('rig:'+n);
  const legs=[by('leg0'),by('leg1')].filter(Boolean),arms=[by('arm0'),by('arm1')],eyes=[by('eye0'),by('eye1')];
  root.userData={b:by('body'),arm:arms[0],outfit:{kind,cap:by('cap'),head:by('head'),scarf:by('scarf'),antlers:by('antlers'),hand:arms[1],fit:fit[kind]},story:{legs,arms,eyes,sh:by('shade'),cast:by('cast')}};
  return root;
 }
 return {build};
})();

const ids={santaBoy:0,santaGirl:3,rudolph:1,snowman:2};
return {build(id){if(!Object.prototype.hasOwnProperty.call(ids,id))throw new Error('Unknown avatar: '+id);return winterCast.build(ids[id]);}};
}
