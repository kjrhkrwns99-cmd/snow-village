import {makeHollyBoy} from './holly-boy.mjs?v=remake1228';
import {makeHollyGirl} from './holly-star.mjs?v=holly1';
import {makeWardrobe} from './winter-wardrobe.mjs?v=winter-1';

// Public character numbers are shared by saved profiles, multiplayer and the wardrobe.
const FAWN = 1, SNOW = 2, RIBBON = 3;
const headHeight=[2.029,2.093,2.565,2.025];
const grips=[[.214,-.352,.107],[.207,-.492,.05],[.79,.341,.077],[.244,-.338,.11]];
const fits = [
  {ny:1.33,rx:.47,rz:.45,drop:.43,h:2.51,hr:.71,hz:.96,back:-.56,by:1.12,shoulder:.49},
  {ny:1.44,rx:.47,rz:.45,drop:.46,h:2.54,hr:.59,hz:.91,back:-.47,by:1.19,shoulder:.46},
  {ny:2.00,rx:.64,rz:.59,drop:.57,h:2.98,hr:.66,hz:.95,back:-.78,by:1.80,shoulder:.78},
  {ny:1.32,rx:.48,rz:.46,drop:.44,h:2.51,hr:.71,hz:.96,back:-.72,by:1.13,shoulder:.49}
];
const cream=0xfff2d9, snow=0xf5f9ff, honey=0xffbf49, light=0xffed97, evergreen=0x116356;
const red=0xe33042, berry=0xba1945, leather=0x402335, cocoa=0x603127, chestnut=0xa75433;
const sides=[-1,1], pi=Math.PI, tau=2*pi;

// Paint directly in longitude / height on the head, so eyes follow the cheek
// surface in profile. All expressions and the blink frame are shared per kind.
function portrait(c,w,h,kind,mood) {
  const deer=kind===FAWN, ice=kind===SNOW, girl=kind===RIBBON;
  c.translate(w/2,h/2);
  c.scale(w/2.64,h/2);
  const wash=c.createLinearGradient(0,-1,0,1);
  const palette=deer?['#934434','#e38a52','#ffca83']:ice?['#c7dcfa','#fcffff','#d7ebff']:['#e99a74','#ffe0bd','#ffc3a5'];
  palette.forEach((v,i)=>wash.addColorStop(i*.5,v));
  c.fillStyle=wash;c.fillRect(-1.4,-1.1,2.8,2.2);
  function dot(x,y,a,b,paint){
    c.fillStyle=paint;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill();
  }
  function arc(x,y,u,v,x1,y1,size,ink){
    c.lineCap='round';c.lineWidth=size;c.strokeStyle=ink;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,x1,y1);c.stroke();
  }
  const ink=ice?'#17223e':'#391e27', lip=ice?'#27365b':'#8f3e3e';
  if(deer){
    dot(0,.50,.68,.43,'#ffdda4');
    dot(0,.38,.48,.31,'#ffebc4');
    for(const s of sides){
      dot(s*.18,-.38,.045,.055,creamHex);dot(s*.36,-.47,.031,.039,creamHex);
      dot(s*.70,-.29,.054,.042,creamHex);
    }
  }
  for(const s of sides){
    const x=(deer?.458:ice?.393:.37)*s,y=deer?-.052:ice?-.012:.06;
    c.save();c.translate(s*(deer?.71:.615),y+.214);c.scale(1.7,1);
    const blush=c.createRadialGradient(0,0,0,0,0,.18);
    blush.addColorStop(0,mood===2?'#fb6466ef':'#ff737db8');blush.addColorStop(1,'#ff617000');
    dot(0,0,.19,.19,blush);c.restore();
    for(let j=0;j<3;j++)dot(s*((deer?.62:.53)+j*.073),y+.204-(j%2)*.034,.018,.015,creamHex);
    c.save();c.translate(x,y);
    if(!ice){
      c.save();c.scale(s,1);
      if(mood===2)arc(-.119,-.23,0,-.324,.12,-.23,.035,cocoaHex);
      else arc(-.103,-.254,.012,-.332,.108,-.27,.033,cocoaHex);
      c.restore();
    }
    if(mood===1||mood===4){
      arc(-.132,.026,0,mood===1?-.198:.101,.132,.026,.047,ink);
    }else if(mood===3){
      c.fillStyle='#f32d62';c.beginPath();c.moveTo(0,.168);
      c.bezierCurveTo(-.336,-.046,-.113,-.271,0,-.123);
      c.bezierCurveTo(.113,-.271,.336,-.046,0,.168);c.fill();
      dot(-.077,-.085,.035,.033,'#fff9e5');
    }else{
      if(mood===2)c.scale(1,.79);
      const r=ice?.105:girl?.148:.14,b=ice?.136:girl?.198:.183;
      dot(0,.004,r+.018,b+.01,'#fffaec');
      dot(0,-.01,r,b,ink);
      const iris=c.createLinearGradient(0,-b,0,b);
      iris.addColorStop(.28,'#221322');iris.addColorStop(.69,ice?'#29548a':girl?'#8a3e3a':'#85401d');
      iris.addColorStop(1,ice?'#7cd5f6':girl?'#ff9983':'#f7ad4f');
      dot(0,.003,r*.87,b*.86,iris);
      dot(0,-.016,r*.6,b*.66,ice?'#0e142c':'#231320');
      if(!ice){
        arc(-r,-.043,0,-b*1.8,r,-.043,.031,ink);
        if(girl)arc(s*.10,-.113,s*.15,-.106,s*.181,-.165,.034,ink);
      }
      dot(-r*.35,-b*.46,r*.33,r*.33,'white');
      dot(r*.44,b*.22,r*.16,r*.16,creamHex);
      dot(-r*.2,b*.71,r*.26,r*.10,'#ffeaba');
    }
    c.restore();
  }
  const y=deer?.415:ice?.351:.304;
  if(mood===2){
    arc(-.075,y+.048,.005,y-.027,.075,y+.048,.036,lip);
    arc(-.035,y+.072,0,y+.09,.035,y+.072,.022,lip);
  }else if(mood===1||mood===3){
    const r=mood===1?.151:.114;
    c.beginPath();c.moveTo(-r,y-.028);c.quadraticCurveTo(0,y+.008,r,y-.028);
    c.bezierCurveTo(r*.83,y+r*1.34,-r*.83,y+r*1.34,-r,y-.028);c.fillStyle='#692136';c.fill();
    c.save();c.clip();dot(.014,y+r,r*.87,r*.54,'#ff8390');c.restore();
  }else if(ice){
    for(let j=-2;j<=2;j++)dot(.085*j,y+.068-.02*j*j,.026,.03,ink);
  }else arc(-.093,y,0,y+.109,.093,y,.032,lip);
}
const creamHex='#fff5ce',cocoaHex='#783930';

export function makeVillageCast(T,ctex){
  const library=new Map(),faces=new Map(),batches=new Map();
  const cloth=new T.MeshPhongMaterial({vertexColors:true,shininess:10,specular:0x181221});
  const orb=new T.SphereGeometry(1,16,12), bead=new T.SphereGeometry(1,9,7),cube=new T.BoxGeometry();
  const at=new T.Vector3(),normal=new T.Vector3(),matrix=new T.Matrix4(),normalMatrix=new T.Matrix3();
  const rot=new T.Quaternion(),angles=new T.Euler(),size=new T.Vector3(),color=new T.Color();
  const ground=new T.MeshBasicMaterial({depthWrite:false,transparent:true,map:ctex(64,64,c=>{
    const grad=c.createRadialGradient(32,32,0,32,32,32);
    grad.addColorStop(0,'#24204477');grad.addColorStop(1,'#24204400');
    c.fillStyle=grad;c.fillRect(0,0,64,64);
  })});
  function joint(parent,name,x=0,y=0,z=0){
    const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
  }
  // Bake the fixed pieces of each joint into a single indexed mesh. Accessories
  // and moving parts stay independent. Instances share the finished buffers.
  function part(g,shape,paint,x=0,y=0,z=0,w=1,h=1,d=1,rz=0,rx=0,ry=0){
    if(!batches.has(g))batches.set(g,{pos:[],nor:[],rgb:[],idx:[]});
    const {pos,nor,rgb,idx}=batches.get(g),base=pos.length/3;
    const {position,normal:n}=shape.attributes;
    matrix.compose(at.set(x,y,z),rot.setFromEuler(angles.set(rx,ry,rz)),size.set(w,h,d));
    normalMatrix.getNormalMatrix(matrix);
    color.setHex(paint);
    for(let i=0;i<position.count;i++){
      at.fromBufferAttribute(position,i).applyMatrix4(matrix);
      normal.fromBufferAttribute(n,i).applyNormalMatrix(normalMatrix);
      pos.push(at.x,at.y,at.z);nor.push(normal.x,normal.y,normal.z);
      const shade=.94+.06*normal.y;
      rgb.push(color.r*shade,color.g*shade,color.b*shade);
    }
    const index=shape.index;
    for(let i=0;i<(index?index.count:position.count);i++)idx.push(base+(index?index.getX(i):i));
  }
  function finish(){
    for(const [g,{pos,nor,rgb,idx}] of batches){
      const mesh=new T.BufferGeometry();
      mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      mesh.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
      mesh.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      mesh.setIndex(idx);g.add(new T.Mesh(mesh,cloth));
    }
    batches.clear();
  }
  function oval(g,m,x,y,z,w,h=w,d=w,rz=0,rx=0,ry=0){
    part(g,Math.max(w,h,d)<.12?bead:orb,m,x,y,z,w,h,d,rz,rx,ry);
  }
  function rim(g,m,y,r,t,zScale=1,x=0,z=0){
    part(g,new T.TorusGeometry(r,t,8,36),m,x,y,z,1,zScale,1,0,pi/2);
  }
  function lathe(g,m,levels,depth=1,x=0,y=0,z=0){
    const profile=levels.map(([r,h])=>new T.Vector2(r,h));
    part(g,new T.LatheGeometry(profile,36),m,x,y,z,1,1,depth);
  }
  // A curved strand with variable cross section, for bangs, wool, ribbons and antlers.
  function sweep(g,m,points,radii,depth=1,steps=14){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const geo=new T.TubeGeometry(path,steps,1,9),a=geo.attributes.position;
    for(let i=0;i<=steps;i++){
      const t=i/steps,p=path.getPointAt(t),u=t*(radii.length-1),k=Math.floor(u);
      const r=T.MathUtils.lerp(radii[k],radii[k+1]??radii[k],u-k);
      for(let j=0;j<10;j++){
        const q=10*i+j;
        a.setXYZ(q,p.x+(a.getX(q)-p.x)*r,p.y+(a.getY(q)-p.y)*r,p.z+(a.getZ(q)-p.z)*r*depth);
      }
    }
    geo.computeVertexNormals();part(g,geo,m);
  }
  function star(g,x,y,z,r,m=honey){
    const shape=new T.Shape();
    for(let i=0;i<10;i++){
      const a=i*pi/5,l=r*(i%2?.54:1);
      shape[i?'lineTo':'moveTo'](-Math.sin(a)*l,Math.cos(a)*l);
    }
    shape.closePath();
    part(g,new T.ExtrudeGeometry(shape,{depth:.028,bevelSize:.009,bevelThickness:.009,bevelSegments:2}),m,x,y,z);
    oval(g,light,x-.016,y+.017,z+.041,r*.20,r*.22,.008);
  }
  function bow(g,x,y,z,r,m){
    for(const s of sides){
      oval(g,m,x+s*r*.72,y+.025,z,r*.75,r*.54,r*.32,s*.26);
      oval(g,m,x+s*r*.43,y-r*.55,z-.01,r*.28,r*.64,r*.20,s*.5);
    }
    oval(g,honey,x,y,z+r*.24,r*.41,r*.43,r*.30);
  }
  function sprig(g,x,y,z){
    for(const s of sides){
      oval(g,evergreen,x+s*.092,y+.06,z,.14,.057,.042,s*.60);
      oval(g,0xff3e45,x+s*.056,y-.016,z+.052,.063);
    }
    oval(g,red,x,y+.059,z+.066,.06);oval(g,cream,x-.019,y+.077,z+.123,.012);
  }
  function fluff(g,y,r,t,depth=1){
    rim(g,cream,y,r,t*.93,depth);
    const count=Math.round(r*2.9/t);
    for(let i=0;i<count;i++){
      const a=i*tau/count;
      part(g,bead,cream,r*Math.sin(a),y+.009*Math.cos(a*8),r*depth*Math.cos(a),
        t*1.42,t,t*.97,0,0,a);
    }
  }
  function face(head,kind){
    const deer=kind===FAWN,ice=kind===SNOW;
    const geo=new T.SphereGeometry(1,48,32,-pi/2);
    const {position,uv}=geo.attributes;
    for(let i=0;i<position.count;i++){
      const y=position.getY(i);
      uv.setXY(i,.5+(uv.getX(i)-.5)*tau/2.64,.5+y/2);
      const cheek=1-.095*y;
      position.setX(i,position.getX(i)*cheek);
      position.setZ(i,position.getZ(i)*cheek);
    }
    geo.computeVertexNormals();
    const materials=Array.from({length:5},(_,i)=>new T.MeshPhongMaterial({
      map:ctex(512,384,(c,w,h)=>portrait(c,w,h,kind,i)),shininess:8,specular:0x120d10
    }));
    faces.set(kind,materials);
    for(let i=0;i<4;i++){
      const skin=new T.Mesh(geo,materials[i]);
      skin.name='mood'+i;skin.visible=i===0;
      skin.scale.set(...(deer?[.686,.626,.607]:ice?[.742,.697,.71]:[.756,.692,.681]));
      head.add(skin);
    }
    if(deer){
      oval(head,0xc31b3b,0,-.114,.632,.15,.121,.129);
      oval(head,0xff3740,0,-.10,.671,.141,.108,.108);
      oval(head,0xffcfb0,-.041,-.056,.76,.041,.023,.011,.26);
    }else if(ice){
      const carrot=new T.Group();carrot.position.set(0,-.11,.66);carrot.rotation.set(1.52,.16,0);head.add(carrot);
      lathe(carrot,0xff7a23,[[.001,0],[.099,.007],[.105,.075],[.059,.239],[.019,.34],[.001,.35]]);
      rim(carrot,0xf06621,.135,.086,.009);rim(carrot,0xf06621,.224,.060,.008);
    }else{
      oval(head,0xffb089,0,-.125,.68,.034,.026,.026);
      for(const s of sides)oval(head,0xffbd96,s*.718,-.111,.064,.115,.139,.105);
    }
  }

  function hair(head,girl){
    const base=girl?0x813a32:0x512636,tint=girl?0xad5337:0x6a3330;
    // A smooth cap keeps the hairline continuous around the ears and nape.
    part(head,new T.SphereGeometry(1,44,30),base,0,.047,-.128,.842,.764,.736);
    for(const s of sides){
      oval(head,base,s*.685,.053,.146,.145,.339,.185,-s*.19);
      if(!girl)continue;
      const braid=joint(head,'braid'+s,s*.735,-.022,.06);
      for(let i=0;i<4;i++){
        const x=s*(.03+.10*Math.sin(i*.89)),y=-i*.188;
        oval(braid,i%2?tint:base,x,y,.03,.184-i*.015,.23-i*.013,.181-i*.015,s*(i%2?.54:-.52));
        oval(braid,i%2?base:tint,x-s*.067,y-.051,.114,.123-i*.012,.16,.108,s*.68);
      }
      sweep(braid,tint,[[s*.08,-.68,.08],[s*.108,-.845,.075],[s*.24,-.987,.14]],[.07,.118,.003]);
      bow(braid,s*.08,-.736,.19,.125,berry);
    }
    // Side-swept locks sit on the forehead, tapering towards each temple.
    const locks=girl?[
      [[-.04,.52,.49],[-.23,.33,.612],[-.45,.184,.535],[-.65,.07,.41]],
      [[.015,.50,.49],[.215,.353,.597],[.462,.21,.536],[.66,.035,.37]],
      [[-.10,.52,.46],[-.055,.357,.641],[-.12,.20,.69],[-.184,.148,.65]]
    ]:[
      [[-.32,.49,.461],[-.536,.301,.425],[-.604,.162,.398],[-.64,.044,.382]],
      [[.29,.50,.465],[.475,.31,.504],[.576,.208,.457],[.657,.068,.364]],
      [[.076,.50,.5],[.187,.353,.602],[.369,.192,.602],[.395,.076,.545]],
      [[.25,.474,.523],[.025,.343,.642],[-.264,.199,.622],[-.461,.105,.489]],
      [[.087,.47,.554],[-.034,.287,.654],[-.11,.178,.692],[-.211,.071,.66]]
    ];
    locks.forEach((path,i)=>sweep(head,i%2?base:tint,path,[.15,.156,.092,.004],.66));
    for(const s of sides)oval(head,girl?0xc97247:0x945244,s*.417,.334,.587,.074,.021,.019,-s*.5);
  }

  function santaHat(head,girl){
    const cap=joint(head,'cap',0,.413,-.066),s=girl?-1:1;
    cap.rotation.z=-s*.08;cap.rotation.x=-.065;
    // Rings bend over the side of the head instead of flattening the tip.
    const rings=[[0,0,.78,0],[0,.125,.799,0],[.018,.252,.735,.06],[.061,.393,.623,.15],
      [.151,.514,.478,.36],[.299,.594,.347,.73],[.482,.641,.251,1.3],
      [.662,.603,.169,1.97],[.777,.501,.105,2.43],[.849,.367,.038,2.83],[.855,.31,.002,2.92]];
    const coords=[],indices=[],n=36;
    rings.forEach(([x,y,r,bend],i)=>{
      for(let j=0;j<n;j++){
        const a=j*tau/n,u=r*Math.sin(a);
        coords.push(x*s+u*Math.cos(bend),y-s*u*Math.sin(bend),r*.975*Math.cos(a)+i*i*.0013);
        if(i){
          const p=i*n+j,q=i*n+(j+1)%n;
          indices.push(p-n,q-n,p,q-n,q,p);
        }
      }
    });
    const hat=new T.BufferGeometry();
    hat.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    hat.setIndex(indices);hat.computeVertexNormals();part(cap,hat,girl?berry:red);
    rim(cap,girl?0xff8182:honey,.165,.781,.022,.975);
    fluff(cap,0,.795,.141,.97);
    for(let i=0;i<18;i++){
      const a=i*tau/18;
      part(cap,new T.OctahedronGeometry(.038),girl?0xffb1a8:0xffcf70,
        s*.024+.738*Math.sin(a),.252-.052*s*Math.sin(a),.719*Math.cos(a),.76,1.12,.76);
    }
    const pom=joint(cap,'pom',s*.833,.423,.138);
    oval(pom,cream,s*.044,-.172,0,.204,.212,.204);
    for(let i=0;i<8;i++)oval(pom,cream,s*.044+.147*Math.cos(i*pi/4),-.17+.146*Math.sin(i*pi/4),.036,.074);
    if(girl){
      bow(cap,.405,.05,.85,.197,berry);star(cap,.405,.063,.947,.102);
    }else sprig(cap,-.395,0,.80);
  }

  function boots(body,girl){
    for(const s of sides){
      const leg=joint(body,'leg'+s,s*.222,.472,0);
      oval(leg,girl?cream:0x462338,0,-.122,0,.131,.208,.124);
      oval(leg,leather,0,-.292,0,.155,.158,.148);
      oval(leg,leather,0,-.347,.062,.171,.116,.216);
      oval(leg,0x8a4331,0,-.418,.068,.171,.053,.218);
      rim(leg,girl?berry:cream,-.201,.13,.033);
      oval(leg,honey,s*.085,-.272,.126,.029);
    }
  }
  function mitten(g,m,x,y,z,s){
    oval(g,m,x,y,z,.144,.16,.144,s*.24);
    oval(g,m,x-s*.084,y+.016,z+.098,.077,.098,.077,s*.46);
    oval(g,cream,x+s*.058,y-.021,z+.129,.032,.031,.014);
  }
  function jacket(body,girl){
    const wool=girl?berry:red;
    lathe(body,wool,[[.001,.47],[girl?.639:.534,.47],[girl?.666:.554,.56],[girl?.61:.54,.69],
      [.501,.868],[.49,1.061],[.474,1.18],[.414,1.29],[.281,1.367],[.001,1.37]],.894);
    fluff(body,.494,girl?.641:.531,.079,.89);
    rim(body,honey,.633,girl?.637:.553,.015,.89);
    const collar=joint(body,'scarf');
    if(girl){
      lathe(collar,cream,[[.001,1.079],[.554,1.079],[.564,1.112],[.48,1.283],[.362,1.39],[.001,1.39]],.958);
      rim(collar,honey,1.10,.562,.016,.958);
      bow(collar,0,1.15,.541,.163,berry);
      for(let i=0;i<12;i++){
        const a=i*tau/12;
        part(body,new T.OctahedronGeometry(.047),cream,.595*Math.sin(a),.728,.535*Math.cos(a),.78,1.29,.78);
      }
      bow(body,0,.909,-.50,.23,0x8f1740);
    }else{
      rim(collar,evergreen,1.321,.434,.116,.99);
      rim(collar,0x38a78b,1.262,.502,.033,.973);
      oval(collar,evergreen,-.221,1.142,.454,.113,.218,.074,-.263);
      oval(collar,evergreen,-.145,1.238,.491,.132,.114,.093);
      star(collar,-.153,1.248,.58,.071);
      for(const y of [1.138,1.001]){
        oval(body,leather,0,y,.446,.054);
        oval(body,honey,0,y+.006,.467,.044);
      }
      for(const s of sides){
        sweep(body,0x9e1b31,[[s*.216,.727,.441],[s*.326,.73,.387],[s*.39,.764,.33]],[.021,.027,.02],1,6);
      }
    }
    lathe(body,girl?0x8e1436:leather,[[.49,.808],[.531,.808],[.518,.88],[.51,.941],[.482,.945]],.91);
    for(const y of [.811,.938])rim(body,girl?0xff8783:0x7d4037,y,y<.85?.526:.51,.012,.91);
    if(girl)star(body,0,.881,.477,.111);
    else{
      part(body,cube,honey,0,.874,.479,.231,.173,.065);
      part(body,cube,leather,0,.873,.516,.148,.092,.024);
      part(body,cube,light,.054,.876,.539,.115,.026,.019);
    }
    for(const s of sides){
      const arm=joint(body,'arm'+s,s*.452,1.212,0);
      oval(arm,wool,s*.073,-.171,0,.159,.28,.164,s*.32);
      oval(arm,cream,s*.138,-.348,.01,.17,.094,.167,s*.23);
      mitten(arm,girl?0x981d45:evergreen,s*.159,-.478,.04,s);
    }
    boots(body,girl);
  }

  function fawn(body,head){
    const fur=0xbd683b,soft=0xf4af68,hoof=0x492538;
    oval(body,fur,0,.998,-.04,.503,.605,.439);
    oval(body,0xffdc9d,0,.982,.214,.357,.451,.252);
    const tail=joint(body,'tail',0,.784,-.36);
    oval(tail,fur,0,.084,-.147,.148,.141,.249,.0,.57);
    oval(tail,cream,0,.146,-.242,.112,.118,.163,0,.57);
    const horns=joint(head,'antlers');
    for(const s of sides){
      const leg=joint(body,'leg'+s,s*.226,.526,0);
      oval(leg,fur,s*.014,-.122,-.039,.168,.249,.169);
      oval(leg,chestnut,s*.024,-.31,.01,.124,.155,.118);
      oval(leg,hoof,s*.026,-.422,.079,.152,.103,.185);
      oval(leg,0x241c2c,s*.026,-.433,.249,.012,.061,.013);
      const arm=joint(body,'arm'+s,s*.407,1.283,0);
      oval(arm,fur,s*.098,-.228,.01,.137,.308,.148,s*.36);
      oval(arm,chestnut,s*.176,-.396,.021,.124,.134,.145);
      oval(arm,hoof,s*.207,-.492,.048,.121,.126,.152);
      oval(arm,0x241c2c,s*.206,-.531,.193,.012,.064,.013);
      const ear=joint(head,'ear'+s,s*.515,.164,-.128);
      ear.rotation.z=-s*.988;
      oval(ear,fur,0,.205,0,.184,.345,.131);
      oval(ear,0xffd697,0,.24,.066,.149,.265,.098);
      oval(ear,0xfb8e79,0,.24,.117,.11,.197,.061);
      const twig=(a,r)=>{
        const points=a.map(([x,y,z])=>[s*x,y,z]);
        sweep(horns,cocoa,points,r);
        oval(horns,cocoa,...points.at(-1),r.at(-1));
      };
      twig([[.231,.42,-.169],[.29,.675,-.211],[.442,.867,-.273],[.46,1.11,-.229]],[.1,.085,.079,.065]);
      twig([[.38,.79,-.241],[.266,.896,-.256],[.239,1.006,-.221]],[.073,.064,.05]);
      twig([[.448,.912,-.243],[.596,.979,-.267],[.653,1.086,-.24]],[.073,.062,.049]);
      for(let j=0;j<3;j++)oval(body,soft,s*.236,.955-j*.142,-.424+j*.033,.039,.038,.025);
    }
    for(const s of [-1,0,1])sweep(head,fur,[[s*.12,.498,.098],[s*.13,.584,.201],[s*.159+.121,.621+(s===0?.107:.02),.176]],[.105,.094,.003],.75);
    rim(horns,honey,.709,.093,.028,1,.312,-.213);
    sweep(horns,honey,[[.37,.70,-.119],[.536,.60,.162],[.621,.514,.165]],[.014,.011,.012],1,8);
    star(horns,.629,.474,.175,.109);
    sprig(horns,-.344,.585,.075);
    const scarf=joint(body,'scarf');
    rim(scarf,berry,1.41,.431,.118,.97);
    rim(scarf,red,1.346,.447,.092,.98);
    rim(scarf,honey,1.329,.526,.014,.98);
    const end=joint(scarf,'fringe',.245,1.38,.379);
    oval(end,berry,.084,-.249,.055,.113,.274,.066,.37);
    oval(end,honey,.14,-.39,.101,.105,.021,.023,.37);
    oval(end,red,.041,-.052,.033,.147,.131,.114);
    const bell=joint(scarf,'bell',-.031,1.336,.541);
    lathe(bell,honey,[[.001,-.294],[.128,-.28],[.125,-.224],[.095,-.202],[.084,-.10],[.028,-.064],[.001,-.046]]);
    rim(bell,light,-.254,.124,.018);
    oval(bell,cocoa,0,-.303,0,.042);
    oval(bell,honey,0,-.034,0,.042);
  }

  function snowfolk(body,head){
    const blue=0x225194,mint=0x40c7c4,navy=0x18254b;
    oval(body,snow,0,.769,0,.913,.77,.827);
    oval(body,snow,0,1.497,.009,.752,.681,.714);
    for(const [y,z] of [[1.656,.706],[1.367,.706],[1.097,.749]]){
      oval(body,navy,0,y,z,.078,.079,.049);
      oval(body,cream,-.021,y+.023,z+.044,.017);
    }
    const cap=joint(head,'cap',0,.489,-.046);
    cap.rotation.z=-.133;
    lathe(cap,navy,[[.001,-.091],[.747,-.091],[.807,-.052],[.808,-.011],[.776,.016],[.506,.041],
      [.5,.219],[.544,.569],[.531,.608],[.001,.608]],.983);
    rim(cap,honey,-.034,.804,.016,.98);
    lathe(cap,blue,[[.474,.001],[.515,.022],[.518,.186],[.479,.193]]);
    rim(cap,mint,.181,.51,.024);rim(cap,honey,.048,.51,.018);
    oval(cap,snow,0,.602,0,.557,.091,.546);
    oval(cap,snow,-.31,.552,.338,.187,.109,.113);
    sprig(cap,.245,.165,.51);
    star(cap,-.151,.116,.515,.078);
    const scarf=joint(body,'scarf');
    rim(scarf,blue,1.948,.611,.158,.94);
    rim(scarf,mint,2.008,.634,.137,.94);
    rim(scarf,snow,1.922,.761,.017,.94);
    const ends=joint(scarf,'fringe',.319,1.919,.627);
    for(const s of sides){
      const strip=joint(ends,'strip'+s,.045*s,-.014,0);
      strip.rotation.set(-.23,0,s*.247);
      const len=s<0?.57:.755;
      oval(strip,blue,0,-len*.5,0,.128,len*.63,.077);
      for(const [at,m] of [[.16,mint],[.092,cream],[.031,mint]])oval(strip,m,0,at-len,.01,.125,.041,.081);
      for(let i=-2;i<=2;i++)oval(strip,blue,i*.038,-len-.068,.022,.018,.075,.018);
    }
    oval(ends,blue,0,.013,.018,.205,.157,.131);
    star(ends,0,.01,.153,.102);
    for(const s of sides){
      const arm=joint(body,'arm'+s,s*.624,1.507,.013);
      sweep(arm,cocoa,[[0,0,0],[s*.28,.074,0],[s*.525,.26,.048],[s*.777,.32,.084]],[.083,.071,.062,.056]);
      sweep(arm,cocoa,[[s*.31,.09,.012],[s*.392,.18,0],[s*.413,.322,.021]],[.048,.046,.023],1,7);
      oval(arm,cocoa,s*.413,.322,.021,.024);
      oval(arm,cream,s*.606,.274,.06,.116,.195,.181,s*.29);
      oval(arm,red,s*.79,.341,.077,.22,.169,.161,s*.405);
      oval(arm,red,s*.723,.462,.153,.092,.114,.094,s*.32);
      oval(arm,cream,s*.837,.357,.23,.041);
    }
  }

  function master(kind){
    const root=new T.Group(),body=joint(root,'body');
    const head=joint(body,'head',0,headHeight[kind],kind===FAWN?.087:.009);
    if(kind===0)makeHollyBoy(T,ctex,body,head,joint,faces);
    else if(kind===RIBBON)makeHollyGirl(T,ctex,body,head,joint,faces);
    else face(head,kind);
    if(kind===FAWN)fawn(body,head);
    else if(kind===SNOW)snowfolk(body,head);
    else if(kind!==RIBBON&&kind!==0){
      hair(head,false);santaHat(head,false);jacket(body,false);
    }
    finish();
    for(const [name,w,h] of [['shadow',2.43,2.16],['cast',3.24,1.59]]){
      const plane=new T.Mesh(new T.PlaneGeometry(w,h),ground);
      plane.name=name;plane.rotation.x=-pi/2;plane.visible=false;root.add(plane);
    }
    library.set(kind,root);
    return root;
  }

  function build(kind){
    const g=(library.get(kind)||master(kind)).clone();
    const get=name=>g.getObjectByName(name);
    const pair=name=>sides.map(s=>get(name+s)).filter(Boolean);
    const arms=pair('arm'),legs=pair('leg'),head=get('head'),body=get('body');
    const moods=[0,1,2,3].map(i=>get('mood'+i));
    const parts={head,arms,moods,kind,braids:pair('braid'),ears:pair('ear'),
      bell:get('bell'),fringe:get('fringe'),tail:get('tail'),pom:get('pom'),
      skin:faces.get(kind),phase:Math.random()*tau};
    g.userData={
      b:body,arm:arms[0],
      outfit:{kind,cap:get('cap'),scarf:get('scarf'),antlers:get('antlers'),head,hand:arms[1],grip:grips[kind],headHeight:headHeight[kind],fit:fits[kind]},
      story:{legs,arms,moods,sh:get('shadow'),cast:get('cast'),
        stepHeight:stride=>stepHeight(legs,kind,stride),
        pose:(t,stride,mood,riding,calm)=>pose(parts,t,stride,mood,riding,calm)}
    };
    return g;
  }

  // Only the cabin residents wear these pieces. Each outfit is attached to
  // the resident's own joints, leaving the shared player models untouched.
  function dressHost(g,room){
    const {b,outfit}=g.userData;
    const head=outfit.head;
    if(outfit.cap)outfit.cap.visible=false;
    const hat=joint(head,'workHat',0,.421,-.055);
    switch(room){
      case 0: { // Pastry chef
        lathe(hat,cream,[[.001,0],[.804,0],[.765,.335],[.001,.335]],.97);
        rim(hat,0x3cc5af,.047,.8,.054,.97);
        for(let i=0;i<8;i++){
          const a=tau*i/8;
          oval(hat,snow,.55*Math.sin(a),.389,.55*Math.cos(a),.324,.285,.317);
        }
        oval(hat,snow,0,.408,0,.616,.333,.616);
        star(hat,0,.148,.795,.119);
        oval(b,cream,0,.844,.534,.333,.362,.139);
        bow(b,0,.926,.698,.111,0x1a997e);
        break;
      }
      case 1: { // Postal satchel and sealed letter
        const navy=0x233958;
        outfit.scarf.visible=false;
        oval(hat,navy,0,.078,.189,.526,.181,.474);
        oval(hat,navy,0,-.012,.494,.495,.064,.292);
        rim(hat,honey,.011,.493,.021,.88,0,.176);
        star(hat,0,.107,.665,.068);
        sweep(b,cocoa,[[-.333,1.397,.286],[-.17,1.253,.426],[.16,1.028,.477],[.321,.838,.375]],[.064,.06,.06,.065]);
        part(b,cube,0x923d36,.274,.875,.392,.513,.385,.193,-.136);
        part(b,cube,cream,.268,.917,.507,.404,.241,.043,-.136);
        for(const s of sides)sweep(b,0xcd9466,[[.27+s*.19,1.02-s*.025,.533],[.276,.892,.533]],[.012,.012],1,2);
        oval(b,berry,.274,.891,.542,.047,.047,.018);
        break;
      }
      case 2: { // Librarian
        const indigo=0x38316c;
        oval(hat,indigo,0,.094,0,.719,.211,.715,-.112);
        oval(hat,indigo,-.069,.235,0,.676,.223,.63,-.11);
        oval(hat,honey,-.173,.463,0,.079,.057,.078);
        star(hat,.324,.153,.593,.099);
        for(const s of sides){
          part(head,new T.TorusGeometry(.193,.023,8,24),leather,s*.283,0,.667,1,1,1,0,0,s*.372);
          sweep(head,leather,[[s*.478,.015,.602],[s*.658,.034,.395],[s*.758,.023,.052]],[.02,.024,.019],1,7);
        }
        part(head,cube,honey,0,.02,.736,.19,.022,.027);
        break;
      }
      case 3: { // Gardener
        outfit.scarf.visible=false;
        oval(hat,0xf5ae4a,0,.008,0,.975,.083,.976);
        oval(hat,0xedaa4e,0,.095,0,.775,.441,.769);
        rim(hat,evergreen,.163,.755,.065);
        for(let i=0;i<6;i++){
          const a=i*tau/6;
          oval(hat,snow,.431+Math.sin(a)*.117,.175+Math.cos(a)*.117,.75,.068);
        }
        oval(hat,honey,.43,.175,.789,.094);
        lathe(b,evergreen,[[.001,.502],[.589,.527],[.532,.917],[.514,1.18],[.378,1.32],[.001,1.326]],1.034);
        rim(b,0x3d977b,1.304,.431,.071);
        part(b,cube,0x62ae84,0,.873,.558,.43,.268,.053);
        for(const s of sides)oval(b,0xbaea74,s*.059,.903,.599,.042,.101,.022,s*.79);
        break;
      }
      case 4: { // Game room host
        hat.rotation.z=-.1;
        const violet=0x6b379c;
        oval(hat,violet,0,.125,0,.819,.375,.807);
        rim(hat,0x402262,.033,.774,.072);
        rim(hat,honey,.094,.807,.021);
        for(let i=0;i<10;i++){
          const a=tau*i/10;
          part(hat,new T.OctahedronGeometry(.085),light,.75*Math.sin(a),.246,.75*Math.cos(a),.74,1.13,.74);
        }
        part(hat,cube,cream,0,.589,.022,.307,.307,.307,-.24,.1,-.32);
        for(const s of [-1,0,1])oval(hat,violet,s*.052,.576+s*.077,.194+s*.017,.026);
        bow(b,0,1.131,.614,.201,violet);
        break;
      }
    }
    finish();
  }
  const wardrobe=makeWardrobe(T,{joint,part,oval,rim,lathe,sweep,star,bow,fluff,finish});
  return {build,dressHost,wardrobe};
}

// Compensate for the rounded sole as each foot rolls. Keep the lower
// contact point on the snow in the village and on the preview pedestal.
function stepHeight(legs,kind,stride){
  if(kind===SNOW)return .065*Math.abs(stride);
  const deer=kind===FAWN;
  let floor=Infinity;
  for(const leg of legs){
    const c=Math.cos(leg.rotation.x),s=Math.sin(leg.rotation.x);
    const y=deer
      ? leg.position.y-.422*c-.079*s-Math.hypot(.103*c,.185*s)
      : leg.position.y-.418*c-.068*s-Math.hypot(.053*c,.218*s);
    floor=Math.min(floor,y);
  }
  return .006-floor;
}

// The game owns the root transform, footsteps, emotes and equipment. Secondary
// motion is evaluated from time, so a pose never drifts when the frame rate drops.
function pose(p,t,stride,mood,riding,calm){
  const {kind,head,arms}=p;
  const wave=calm?0:Math.sin(t*2.37+p.phase),step=calm?0:stride;
  const beat=calm?0:Math.sin(t*5.2+p.phase);
  const blink=!calm&&(t+p.phase)%4.24<.13;
  p.moods[0].material=p.skin[blink?4:0];
  const base=headHeight[kind];
  head.position.y=base+.018*wave+.022*Math.abs(step);
  head.rotation.x=(riding?-.085:0)+.019*wave+(mood===2?.084:mood===1?-.071:0);
  head.rotation.z=.024*wave-.045*step+(mood===3?.118:mood===2?-.073:0);
  head.rotation.y=.036*wave+.046*step;
  const lift=mood===1?.76+.075*beat:mood===3?.36:mood===2?-.112:0;
  for(let i=0;i<2;i++){
    const s=sides[i],arm=arms[i];
    if(!riding){
      arm.rotation.z+=s*(kind===SNOW?.057*wave+.191*step+.45*lift:lift+.027*wave);
      if(mood===3&&kind!==SNOW)arm.rotation.x-=.75;
    }
    if(p.braids[i])p.braids[i].rotation.set(-.15*step,.085*wave,s*(.075+.036*wave+.088*Math.abs(step)));
    if(p.ears[i])p.ears[i].rotation.z=s*(-.988+.065*wave+.084*step+(mood===2?-.45:mood===1?.256:0));
  }
  if(p.pom)p.pom.rotation.z=.21*step+.132*wave;
  if(p.fringe)p.fringe.rotation.z=.095*step+.047*wave;
  if(p.bell)p.bell.rotation.z=.25*step+.087*wave;
  if(p.tail)p.tail.rotation.y=.39*step+.191*beat;
}
