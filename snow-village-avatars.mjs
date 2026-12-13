export function makeSdCast(T,ctex,PI,makeFaceMoods=null) {
  const matCache = new Map();
  function mat(hex, opt = {}) {
    const key = hex + '|' + JSON.stringify(opt);
    if (matCache.has(key)) return matCache.get(key);
    const m = new T.MeshPhongMaterial(Object.assign({ color: hex, shininess: 14, specular: 0x221818 }, opt));
    matCache.set(key, m);
    return m;
  }
  function addMesh(parent, geo, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
    const o = new T.Mesh(geo, m);
    o.position.set(x, y, z);
    o.scale.set(sx, sy, sz);
    o.rotation.set(rx, ry, rz);
    parent.add(o);
    return o;
  }
  // Rounded coats replace perfectly straight cylinders, while retaining the supplied SD silhouette.
  function softCoat(top,bottom,height) {
    const P=[new T.Vector2(.001,-height*.5),new T.Vector2(bottom*.91,-height*.5),new T.Vector2(bottom,-height*.43),new T.Vector2(bottom*.99,-height*.32),new T.Vector2((top+bottom)*.51,0),new T.Vector2(top*1.05,height*.31),new T.Vector2(top,height*.44),new T.Vector2(top*.82,height*.5),new T.Vector2(.001,height*.5)];
    const curve=new T.SplineCurve(P);
    return new T.LatheGeometry(curve.getPoints(35).map(q=>new T.Vector2(Math.max(.001,q.x),q.y)),36);
  }
  function addPuffRing(parent, rx, rz, count, puffR, m, y = 0, tiltX = 0, zOff = 0) {
    const g = new T.Group();
    g.position.set(0, y, zOff);
    g.rotation.x = tiltX;
    const band=new T.Mesh(new T.TorusGeometry(rx,puffR*.78,12,Math.max(40,count*2)),m);
    band.rotation.x=PI/2;band.scale.y=rz/rx;g.add(band);
    const geo = new T.SphereGeometry(puffR, 12, 10);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * PI * 2;
      const p = new T.Mesh(geo, m);
      p.position.set(Math.cos(a) * rx, (i % 2) * 0.012, Math.sin(a) * rz);
      p.scale.set(.93,.83,.93);
      g.add(p);
    }
    parent.add(g);
    return g;
  }
  function buildEyes(headGroup, smileMode) {
    const eyes = [];
    const whiteM = mat(0xffffff, { shininess: 60, specular: 0x555555 });
    const irisM = mat(0x4a2315, { shininess: 70, specular: 0x443322 });
    const pupilM = mat(0x160a06, { shininess: 90, specular: 0x888888 });
    const lashM = mat(0x2a140d, { shininess: 15 });
    for (const side of [-1, 1]) {
      const eg = new T.Group();
      eg.position.set(side * 0.235, -0.04, 0.67);
      eg.rotation.y = side * 0.15;
      if (smileMode) {
        const arc = new T.Mesh(new T.TorusGeometry(0.105, 0.025, 10, 20, PI), lashM);
        arc.position.set(0, -0.02, 0.02);
        eg.add(arc);
      } else {
        addMesh(eg, new T.SphereGeometry(0.142, 16, 14), whiteM, 0, 0, -0.01, 0.96, 1.14, 0.55);
        addMesh(eg, new T.SphereGeometry(0.114, 16, 14), irisM, -side * 0.008, -0.006, 0.026, 0.94, 1.10, 0.55);
        addMesh(eg, new T.SphereGeometry(0.072, 14, 12), pupilM, -side * 0.008, -0.006, 0.050, 0.92, 1.05, 0.52);
        addMesh(eg, new T.SphereGeometry(0.038, 10, 8), whiteM, -0.034, 0.044, 0.075, 1, 1, 0.5);
        addMesh(eg, new T.SphereGeometry(0.019, 8, 8), whiteM, 0.030, -0.042, 0.075, 1, 1, 0.5);
        addMesh(eg, new T.TorusGeometry(0.132, 0.019, 8, 18, PI * 0.86), lashM, 0, 0.016, 0.03, 1, 1.05, 0.6, 0, 0, PI * 0.07);
      }
      if(!smileMode) {
        const brow=new T.Mesh(new T.TorusGeometry(.073,.012,7,16,PI*.87),lashM);
        brow.position.set(0,.189,-.036);brow.rotation.z=.16;eg.add(brow);
      }
      headGroup.add(eg);
      eyes.push(eg);
    }
    return eyes;
  }
  function buildFaceDetails(headGroup, kind) {
    const blushM = mat(0xff8c9e, { shininess: 6 });
    const mouthM = mat(0xc95a63, { shininess: 10 });
    for (const side of [-1, 1]) {
      addMesh(headGroup, new T.SphereGeometry(0.105, 12, 10), blushM, side * 0.36, -0.17, 0.56, 1.25, 0.72, 0.45, 0, side * 0.32, 0);
    }
    if (kind === 2) {
      addMesh(headGroup, new T.SphereGeometry(0.082, 16, 14), mat(0xe62929, { shininess: 95, specular: 0xffaaaa }), 0, -0.11, 0.73, 1.05, 0.95, 1.0);
    } else if (kind === 3) {
      addMesh(headGroup, new T.ConeGeometry(0.042, 0.14, 12), mat(0xff7d29, { shininess: 15 }), 0, -0.10, 0.74, 1, 1, 1, PI / 2, 0, 0);
    } else {
      addMesh(headGroup, new T.SphereGeometry(0.032, 10, 8), mat(0xf6bba7, { shininess: 10 }), 0, -0.11, 0.72, 1.1, 0.85, 0.8);
    }
    addMesh(headGroup, new T.TorusGeometry(0.055, 0.014, 8, 14, PI), mouthM, 0, -0.21, 0.675, 1, 0.75, 0.8, 0.1, 0, PI);
  }
  function addSantaHat(headGroup, hatM, furM, roomy=false) {
    const boyFit=roomy==='boy';roomy=roomy===true;
    const cap = new T.Group();
    cap.position.set(0, roomy?.458:boyFit?.455:.42, roomy?-.056:boyFit?-.071:-.04);
    cap.rotation.x = roomy?-.078:boyFit?-.068:-.16;
    // Keep the lower crown full enough to cover the tall hair shell from behind.
    const points=roomy?[[.001,.004],[.787,.008],[.855,.077],[.857,.188],[.817,.295],[.730,.404],[.591,.519],[.408,.603],[.206,.639],[.004,.629]]:
      boyFit?[[.001,.004],[.77,.008],[.823,.074],[.843,.181],[.804,.292],[.729,.395],[.606,.49],[.424,.565],[.209,.60],[.004,.585]]:
      [[.001,.005],[.676,.008],[.721,.086],[.688,.205],[.577,.339],[.449,.435],[.314,.486],[.164,.514],[.004,.497]];
    const profile=new T.SplineCurve(points.map(([r,y])=>new T.Vector2(r,y)));
    const hood=new T.LatheGeometry(profile.getPoints(36).map(v=>new T.Vector2(Math.max(.001,v.x),v.y)),36);
    const verts=hood.attributes.position;
    for(let i=0;i<verts.count;i++){
      const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i),u=Math.max(0,y)/(roomy?.64:boyFit?.60:.52);
      verts.setXYZ(i,x+(roomy?.76:boyFit?.66:.60)*u*u,y-(roomy?.138:.12)*u*u,z*(roomy?1.008:boyFit?1.03:.98)+(roomy?.033:boyFit?.03:.12)*u*u);
    }
    hood.computeVertexNormals();addMesh(cap,hood,hatM);
    if(roomy){
      addMesh(cap,new T.SphereGeometry(.197,24,18),furM,.812,.471,.048);
      addPuffRing(cap,.813,.805,23,.143,furM,.0);
    }else if(boyFit){
      // Keep the shorter boy silhouette; only fill out the crown over the scalp.
      addMesh(cap,new T.SphereGeometry(.174,22,16),furM,.688,.431,.039);
      addPuffRing(cap,.76,.76,22,.13,furM,0);
    }else {
      addMesh(cap,new T.SphereGeometry(.159,20,14),furM,.616,.384,.124,1,1,1);
      addPuffRing(cap,0.69,0.67,20,0.13,furM,0.0);
    }
    const leafM = mat(0x2d7a3e, { shininess: 22 });
    const berryM = mat(0xe62020, { shininess: 80, specular: 0xffaaaa });
    const dec = new T.Group();
    dec.position.set(roomy?.545:.46,roomy?.126:.12,roomy?.698:.48);
    dec.rotation.set(0.1, 0.5, -0.2);
    addMesh(dec, new T.SphereGeometry(0.09, 10, 8), leafM, -0.07, 0.04, 0, 1.4, 0.45, 0.5, 0, 0, 0.4);
    addMesh(dec, new T.SphereGeometry(0.09, 10, 8), leafM, 0.07, 0.02, 0, 1.4, 0.45, 0.5, 0, 0, -0.35);
    addMesh(dec, new T.SphereGeometry(0.048, 10, 8), berryM, 0, 0.02, 0.05);
    addMesh(dec, new T.SphereGeometry(0.042, 10, 8), berryM, -0.05, -0.03, 0.04);
    addMesh(dec, new T.SphereGeometry(0.042, 10, 8), berryM, 0.05, -0.03, 0.04);
    cap.add(dec);
    headGroup.add(cap);
    return cap;
  }

  const shadowTex = ctex(64, 64, (c, w) => {
    const r = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, '#30355766');
    r.addColorStop(0.45, '#30355733');
    r.addColorStop(1, '#30355700');
    c.fillStyle = r;
    c.fillRect(0, 0, w, w);
  });
  const shadeMat = new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });

 function pack(root){
  // Batch immobile details inside each articulation. No batching across a movable pivot.
  for(const group of root.children.filter(o=>o.isGroup))pack(group);
  const bins=new Map(),nrm=new T.Matrix3(),p=new T.Vector3(),n=new T.Vector3();
  for(const o of root.children.filter(o=>o.isMesh)){
   if(!bins.has(o.material))bins.set(o.material,[]);
   bins.get(o.material).push(o);
  }
  for(const [m,v] of bins){
   if(v.length<2)continue;
   const pos=[],nor=[],uv=[],colors=[],indices=[];
   for(const o of v){
    o.updateMatrix();nrm.getNormalMatrix(o.matrix);
    const a=o.geometry.attributes,b=pos.length/3;
    for(let i=0;i<a.position.count;i++){
     p.fromBufferAttribute(a.position,i).applyMatrix4(o.matrix);pos.push(p.x,p.y,p.z);
     n.fromBufferAttribute(a.normal,i).applyNormalMatrix(nrm);nor.push(n.x,n.y,n.z);
     uv.push(a.uv?.getX(i)||0,a.uv?.getY(i)||0);if(m.vertexColors)colors.push(a.color?.getX(i)??1,a.color?.getY(i)??1,a.color?.getZ(i)??1);
    }
    const idx=o.geometry.index;
    if(idx){for(let i=0;i<idx.count;i++)indices.push(b+idx.getX(i));}
    else{for(let i=0;i<a.position.count;i++)indices.push(b+i);}
    root.remove(o);
    o.geometry.dispose();
   }
   const baked=new T.BufferGeometry();
   baked.setAttribute('position',new T.Float32BufferAttribute(pos,3));baked.setAttribute('normal',new T.Float32BufferAttribute(nor,3));baked.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(m.vertexColors)baked.setAttribute('color',new T.Float32BufferAttribute(colors,3));baked.setIndex(indices);addMesh(root,baked,m);
  }
 }
  function realRudolph() {
    const root=new T.Group(), b=new T.Group(), head=new T.Group();
    b.name='rig:body';head.name='rig:head';root.add(b);b.add(head);
    head.position.set(0,2.013,.079);head.scale.setScalar(.93);head.rotation.x=-.13;
    const fur=mat(0xa86f49,{shininess:16}), furLight=mat(0xc08860,{shininess:14}),shade=mat(0x85543c),
      cream=mat(0xffe1b9,{shininess:9}),sole=mat(0x402936,{shininess:24}),ear=mat(0xd98f83),
      ink=mat(0x25161c,{shininess:65}), glint=mat(0xffefd8), amber=mat(0x673927),
      scarfM=mat(0xd12b49,{shininess:18}), red=mat(0xe62a3d,{shininess:95,specular:0xffaba8}),
      brass=mat(0xeeb759,{shininess:60,specular:0xffe5aa}), reed=mat(0x5d3e35,{shininess:19});
    const sph=new T.SphereGeometry(1,24,16);
    const ell=(g,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>addMesh(g,sph,m,x,y,z,sx,sy,sz,rx,ry,rz);
    const tube=(g,m,points,r=.03,n=14)=>addMesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),n,r,8,false),m);
    function foreleg(side){
      const p=new T.Group();p.position.set(side*.363,1.392,.018);b.add(p);p.name='forehoof-'+side;
      ell(p,fur,side*.096,-.207,.014,.136,.294,.154,-.086,0,side*.32);
      ell(p,shade,side*.174,-.399,.026,.114,.172,.131,-.13,0,side*.22);
      ell(p,sole,side*.190,-.483,.049,.111,.103,.143,-.09);
      tube(p,reed,[[side*.190,-.427,.165],[side*.190,-.510,.184]],.009,4);
      return p;
    }
    function hindleg(side){
      const p=new T.Group();p.position.set(side*.226,.526,-.003);b.add(p);p.name='standing-hoof-'+side;
      ell(p,furLight,side*.018,-.116,-.047,.177,.225,.186,-.09);
      ell(p,shade,side*.024,-.288,.012,.116,.160,.109,-.12);
      ell(p,sole,side*.025,-.422,.079,.145,.103,.185);
      tube(p,reed,[[side*.025,-.353,.210],[side*.025,-.447,.262]],.009,4);
      return p;
    }
    // Upright reindeer anatomy: belly and haunches over the two planted rear hooves.
    ell(b,fur,0,1.027,-.027,.478,.616,.419,-.016);
    ell(b,furLight,0,.835,-.181,.431,.419,.368,-.095);
    ell(b,fur,0,1.418,-.009,.350,.418,.326,-.045);
    ell(b,cream,0,1.103,.281,.306,.436,.166,.013);
    ell(b,cream,0,1.478,.224,.225,.235,.137,-.045);
    const tail=new T.Group();tail.position.set(0,.905,-.415);b.add(tail);
    ell(tail,shade,0,.061,-.113,.122,.106,.222,.34);
    ell(tail,cream,0,.093,-.210,.078,.064,.118,.34);
    const arms=[foreleg(-1),foreleg(1)], legs=[hindleg(-1),hindleg(1)];
    ell(head,furLight,0,.040,.018,.467,.458,.544,.09);
    ell(head,fur,0,-.074,.293,.394,.329,.481,-.02);
    ell(head,cream,0,-.167,.469,.361,.236,.298,-.165);
    for(const side of [-1,1]){
      ell(head,cream,side*.119,-.166,.561,.221,.191,.235);
      const q=new T.Group();q.position.set(side*.428,.254,-.146);q.rotation.z=-side*.69;q.rotation.y=-side*.18;head.add(q);
      ell(q,fur,0,.205,0,.154,.296,.111);
      ell(q,cream,0,.215,.069,.110,.218,.059);
      ell(q,ear,0,.224,.101,.073,.158,.028);
    }
    const antlers=new T.Group();head.add(antlers);
    for(const side of [-1,1]){
      const a=(x,y,z)=>[side*x,y,z];
      const horn=([x,y,z])=>[side*x,y,z];
      const branch=(p,r)=>{tube(antlers,reed,p.map(horn),r,18);const last=p.at(-1);ell(antlers,reed,...a(...last),r,r,r);};
      branch([[.214,.319,-.174],[.259,.604,-.243],[.350,.800,-.278],[.493,1.01,-.305],[.503,1.14,-.309]],.062);
      branch([[.337,.795,-.272],[.255,.893,-.270],[.231,1.051,-.242]],.046);
      branch([[.421,.913,-.290],[.594,.976,-.252],[.651,1.099,-.220]],.041);
    }
    const eyes=[];
    for(const side of [-1,1]){
      const e=new T.Group();e.position.set(side*.278,.057,.342);e.rotation.y=side*.67; e.rotation.z=-side*.025;head.add(e);eyes.push(e);
      ell(e,cream,0,0,0,.136,.161,.065);
      ell(e,amber,0,-.003,.043,.121,.148,.062);
      ell(e,ink,0,.007,.083,.088,.119,.042);
      ell(e,glint,-.032,.057,.121,.030,.034,.014);
      ell(e,glint,.035,-.045,.121,.013,.016,.009);
    }
    const nose=ell(head,red,0,-.091,.751,.159,.131,.129);
    ell(head,mat(0xffb8b2,{shininess:35}),-.045,-.050,.853,.048,.024,.012);
    tube(head,shade,[[-.17,-.197,.720],[-.087,-.235,.747],[0,-.246,.761],[.087,-.235,.747],[.17,-.197,.720]],.014);
    const scarf=new T.Group();scarf.position.set(0,1.549,.057);scarf.rotation.x=-.025;b.add(scarf);
    const ring=addMesh(scarf,new T.TorusGeometry(.316,.092,12,44),scarfM,0,0,0,1,.98,1,PI/2);
    ell(scarf,scarfM,.073,-.077,.324,.159,.101,.076,0,0,.32);
    ell(scarf,scarfM,.126,-.197,.315,.097,.204,.059,-.12,0,.28);
    addMesh(scarf,new T.LatheGeometry([[.001,-.084],[.097,-.094],[.114,-.063],[.081,-.042],[.065,.060],[.032,.084],[.001,.093]].map(([r,y])=>new T.Vector2(r,y)),28),brass,-.083,-.193,.392);
    ell(scarf,reed,-.083,-.266,.394,.036,.030,.032);
    pack(b);
    const sh=addMesh(root,new T.PlaneGeometry(2.22,2.8),shadeMat,0,.024,0,1,1,1,-PI/2);
    const cast=addMesh(root,new T.PlaneGeometry(3.2,1.5),shadeMat,1.2,.022,-.7,1,1,1,-PI/2);
    sh.visible=cast.visible=false;
    root.userData={b,arm:arms[0],
      outfit:{kind:1,cap:null,scarf,antlers,head,hand:arms[1],fit:{ny:1.55,rx:.345,rz:.35,drop:.36,h:2.39,hr:.52,hz:.95,back:-.53,by:1.26,shoulder:.40}},
      story:{arms,legs,eyes,sh,cast,uprightDeer:true,tail,head}};
    return root;
  }

  function build(kind) {
    if(kind===2)return realRudolph();
    const root = new T.Group();
    const b = new T.Group();
    b.name = 'rig:body';
    root.add(b);

    const skinM = mat(kind === 3 ? 0xffffff : 0xffe2d0, { shininess: 14, specular: 0x2a1c1c });
    const furM = mat(0xfff1ea, { shininess: 8, specular: 0x181826 });
    const creamFurM = mat(0xf6e6d4, { shininess: 8 });
    const santaRedM = mat(0xd62828, { shininess: 12 });
    const beltM = mat(0x241d1c, { shininess: 25 });
    const goldM = mat(0xf4c430, { shininess: 85, specular: 0xfff0aa });
    const bootM = mat(0x2b1e1a, { shininess: 22 });

    const head = new T.Group();
    head.name = 'rig:head';
    head.position.set(0, 1.92, 0);
    b.add(head);
    addMesh(head, new T.SphereGeometry(0.71, 32, 24), kind===3?mat(0xffeadb,{shininess:15}):skinM, 0, 0, 0, 1.05, 0.96, 0.98);
    const expression=new T.Group();expression.name='mood:smile';head.add(expression);
    const eyes = buildEyes(expression, kind === 3);
    eyes.forEach((e, i) => (e.name = 'rig:eye' + i));
    buildFaceDetails(expression, kind);
    const moods=makeFaceMoods?Object.values(makeFaceMoods(head,expression)):[];
    for(const m of moods) {
      m.visible=m===expression;
      if(m!==expression){m.scale.set(.78,.82,1);m.position.y=.10;}
    }

    let cap = null, scarf = null, antlers = null;
    if (kind === 0) {
      const hairM = mat(0x623d30, { shininess: 20, specular: 0x331f14 });
      addMesh(head, new T.SphereGeometry(0.75, 24, 20), hairM, 0, 0.06, -0.09, 1.06, 0.98, 1.02);
      for (let i = -2; i <= 2; i++) addMesh(head, new T.SphereGeometry(0.18, 12, 10), hairM, i * 0.18, 0.36 - Math.abs(i) * 0.03, 0.56 - Math.abs(i) * 0.07, 1.15, 1.25, 0.75, 0.25, i * 0.15, 0);
      for (const side of [-1, 1]) {
        addMesh(head, new T.SphereGeometry(0.24, 14, 12), hairM, side * 0.62, -0.10, 0.16, 0.85, 1.45, 0.9);
        addMesh(head, new T.SphereGeometry(0.25, 14, 12), hairM, side * 0.65, -0.48, 0.02, 0.95, 1.45, 0.95);
        addMesh(head, new T.SphereGeometry(0.22, 12, 10), hairM, side * 0.62, -0.82, -0.05, 0.95, 1.1, 0.95);
      }
      addMesh(head, new T.SphereGeometry(0.56, 18, 16), hairM, 0, -0.45, -0.35, 1.18, 1.45, 0.82);
      addMesh(head, new T.SphereGeometry(0.52, 16, 14), hairM, 0, -0.82, -0.36, 1.25, 1.05, 0.75);
      cap = addSantaHat(head, santaRedM, furM, true);
    } else if (kind === 1) {
      const hairM = mat(0x623d30, { shininess: 20, specular: 0x331f14 });
      addMesh(head, new T.SphereGeometry(0.75, 24, 20), hairM, 0, 0.07, -0.08, 1.05, 0.98, 1.01);
      for (let i=-2;i<=2;i++) {
        addMesh(head,new T.SphereGeometry(.18,18,12),hairM,i*.17,.34-Math.abs(i)*.016,.576-Math.abs(i)*.062,.90,1.30,.67,.22,i*.12,-.28+i*.16);
      }
      for (const side of [-1, 1]) addMesh(head, new T.SphereGeometry(0.19, 12, 10), hairM, side * 0.66, -0.08, 0.10, 0.75, 1.25, 0.9);
      cap = addSantaHat(head, santaRedM, furM, 'boy');
    } else if (kind === 2) {
      const hairM = mat(0x623d30, { shininess: 18 });
      const hoodM = mat(0x9c6b43, { shininess: 10 });
      for (let i = -2; i <= 2; i++) addMesh(head, new T.SphereGeometry(0.15, 10, 8), hairM, i * 0.15, 0.34, 0.56 - Math.abs(i) * 0.06, 1.0, 1.15, 0.65);
      cap = new T.Group();
      addMesh(cap, new T.SphereGeometry(0.84, 24, 20), hoodM, 0, 0.10, -0.26, 1.08, 1.05, 0.96);
      const hr = addPuffRing(cap, 0.66, 0.67, 20, 0.135, creamFurM, 0.03, PI / 2, 0.26);
      hr.rotation.x = PI / 2 - 0.10;
      for (const side of [-1, 1]) {
        addMesh(cap, new T.SphereGeometry(0.18, 12, 10), hoodM, side * 0.75, 0.52, -0.10, 1.35, 0.75, 0.65, 0, 0, side * 0.55);
        addMesh(cap, new T.SphereGeometry(0.11, 10, 8), creamFurM, side * 0.75, 0.50, -0.04, 1.15, 0.55, 0.45, 0, 0, side * 0.55);
      }
      addMesh(cap, new T.SphereGeometry(0.085, 12, 10), mat(0xe62929, { shininess: 85 }), 0, 0.70, 0.46);
      for (const side of [-1, 1]) addMesh(cap, new T.SphereGeometry(0.048, 10, 8), mat(0x201510), side * 0.16, 0.77, 0.40);
      antlers = new T.Group();
      const hornM = mat(0x6b442a, { shininess: 18 });
      for (const side of [-1, 1]) {
        const h = new T.Group();
        h.position.set(side * 0.36, 0.85, -0.04);
        h.rotation.z = -side * 0.28;
        addMesh(h, new T.CylinderGeometry(0.048, 0.068, 0.56, 10), hornM, 0, 0.25, 0);
        addMesh(h, new T.SphereGeometry(0.048, 8, 8), hornM, 0, 0.53, 0);
        addMesh(h, new T.CylinderGeometry(0.032, 0.042, 0.26, 8), hornM, side * 0.11, 0.32, 0.04, 1, 1, 1, 0, 0, -side * 0.65);
        addMesh(h, new T.SphereGeometry(0.034, 8, 8), hornM, side * 0.20, 0.40, 0.04);
        antlers.add(h);
      }
      cap.add(antlers);
      head.add(cap);
    } else {
      const snowHairM = mat(0xf3f5f9, { shininess: 12 });
      addMesh(head, new T.SphereGeometry(0.75, 22, 18), snowHairM, 0, 0.06, -0.09, 1.05, 0.98, 1.01);
      for (let i = -2; i <= 2; i++) addMesh(head, new T.SphereGeometry(0.16, 10, 8), snowHairM, i * 0.16, 0.35, 0.56 - Math.abs(i) * 0.06, 1.05, 1.2, 0.7);
      cap = new T.Group();
      cap.position.set(0, 0.56, -0.02);
      const hatM = mat(0x282b36, { shininess: 20 });
      addMesh(cap, new T.CylinderGeometry(0.68, 0.72, 0.10, 24), hatM, 0, 0.04, 0);
      addMesh(cap, new T.CylinderGeometry(0.48, 0.52, 0.58, 24), hatM, 0, 0.36, 0);
      addMesh(cap, new T.CylinderGeometry(0.515, 0.525, 0.11, 24), santaRedM, 0, 0.16, 0);
      addPuffRing(cap, 0.50, 0.48, 16, 0.10, furM, 0.64);
      addMesh(cap,new T.SphereGeometry(.35,20,14),furM,0,.03,.56,1,.48,.51);
      for(const side of [-1,1])addMesh(cap,new T.SphereGeometry(.033,10,8),hatM,side*.102,.088,.724);
      addMesh(cap,new T.ConeGeometry(.049,.18,14),mat(0xff7d29,{shininess:15}),0,.023,.755,1,1,1,PI/2-.15,0,0);
      addMesh(cap, new T.OctahedronGeometry(0.085, 0), furM, 0.24, 0.42, 0.48);
      head.add(cap);
    }

    const torsoY = 0.88;
    if (kind === 0) {
      addMesh(b, softCoat(.36,.66,.88), santaRedM, 0, torsoY, 0);
      addMesh(b, new T.CylinderGeometry(0.49, 0.51, 0.12, 22), beltM, 0, 0.90, 0);
      addMesh(b, new T.BoxGeometry(0.18, 0.15, 0.06), goldM, 0, 0.90, 0.50);
      addPuffRing(b, 0.36, 0.35, 14, 0.09, furM, 1.28);
      addPuffRing(b, 0.64, 0.62, 18, 0.11, furM, 0.44);
      addMesh(b, new T.SphereGeometry(0.06, 8, 8), santaRedM, 0, 1.18, 0.40);
      addMesh(b, new T.ConeGeometry(0.07, 0.13, 8), santaRedM, -0.07, 1.18, 0.39, 1, 1, 0.6, 0, 0, -PI / 2);
      addMesh(b, new T.ConeGeometry(0.07, 0.13, 8), santaRedM, 0.07, 1.18, 0.39, 1, 1, 0.6, 0, 0, PI / 2);
    } else if (kind === 1) {
      addMesh(b, softCoat(.38,.55,.84), santaRedM, 0, torsoY, 0);
      addMesh(b, new T.CylinderGeometry(0.47, 0.49, 0.12, 22), beltM, 0, 0.88, 0);
      addMesh(b, new T.BoxGeometry(0.18, 0.15, 0.06), goldM, 0, 0.88, 0.48);
      addPuffRing(b, 0.37, 0.36, 14, 0.09, furM, 1.26);
      addPuffRing(b, 0.54, 0.52, 16, 0.10, furM, 0.46);
    } else if (kind === 2) {
      addMesh(b, softCoat(.38,.60,.86), mat(0x9c6b43, { shininess: 10 }), 0, torsoY, 0);
      addPuffRing(b, 0.58, 0.56, 18, 0.105, creamFurM, 0.45);
      scarf = new T.Group();
      addMesh(scarf, new T.TorusGeometry(0.40, 0.115, 12, 24), santaRedM, 0, 1.26, 0.02, 1, 1, 1, PI / 2, 0, 0);
      addMesh(scarf, new T.SphereGeometry(0.15, 16, 14), goldM, 0, 1.12, 0.46);
      b.add(scarf);
    } else {
      addMesh(b, new T.SphereGeometry(0.56, 22, 18), skinM, 0, 0.78, 0, 1.06, 0.94, 1.02);
      const btnM = mat(0x282b36, { shininess: 28 });
      addMesh(b, new T.SphereGeometry(0.065, 10, 8), btnM, 0, 0.94, 0.54);
      addMesh(b, new T.SphereGeometry(0.065, 10, 8), btnM, 0, 0.71, 0.57);
      scarf = new T.Group();
      addMesh(scarf, new T.TorusGeometry(0.39, 0.11, 12, 24), santaRedM, 0, 1.25, 0, 1, 1, 1, PI / 2, 0, 0);
      addMesh(scarf, new T.BoxGeometry(0.17, 0.34, 0.08), santaRedM, 0.18, 1.02, 0.44, 1, 1, 1, -0.15, 0, -0.18);
      b.add(scarf);
    }

    const arms = [];
    const sleeveM = kind === 0 || kind === 1 ? santaRedM : kind === 2 ? mat(0x9c6b43, { shininess: 10 }) : skinM;
    const cuffM = kind === 2 ? creamFurM : kind === 3 ? santaRedM : furM;
    const handM = kind === 3 ? santaRedM : skinM;
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      const ag = new T.Group();
      ag.name = 'rig:arm' + i;
      ag.position.set(side * 0.48, 1.18, 0);
      addMesh(ag, new T.CylinderGeometry(0.11, 0.13, 0.38, 12), sleeveM, side * 0.05, -0.18, 0, 1, 1, 1, 0, 0, side * 0.25);
      addMesh(ag, new T.SphereGeometry(0.145, 12, 10), cuffM, side * 0.09, -0.34, 0, 1.05, 0.72, 1.05);
      addMesh(ag, new T.SphereGeometry(0.12, 12, 10), handM, side * 0.10, -0.43, 0.02);
      b.add(ag);
      arms.push(ag);
    }

    const legs = [];
    const legM = kind === 1 ? santaRedM : kind === 2 ? mat(0x825532, { shininess: 10 }) : skinM;
    const shoeM = kind === 0 || kind === 1 ? bootM : kind === 2 ? mat(0x6b442a, { shininess: 14 }) : skinM;
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      const lg = new T.Group();
      lg.name = 'rig:leg' + i;
      lg.position.set(side * 0.21, 0.46, 0);
      addMesh(lg, new T.CylinderGeometry(0.115, 0.11, 0.24, 12), legM, 0, -0.12, 0);
      addMesh(lg, new T.CylinderGeometry(0.13, 0.14, 0.22, 12), shoeM, 0, -0.30, 0.02);
      addMesh(lg, new T.SphereGeometry(0.155, 12, 10), shoeM, 0, -0.38, 0.06, 1.0, 0.65, 1.35);
      b.add(lg);
      legs.push(lg);
    }

    const sh = addMesh(root, new T.PlaneGeometry(2.3, 2.0), shadeMat, 0, 0.024, 0, 1, 1, 1, -PI / 2, 0, 0);
    const cast = addMesh(root, new T.PlaneGeometry(3.2, 1.5), shadeMat, 1.2, 0.022, -0.7, 1, 1, 1, -PI / 2, 0, 0);
    cast.visible = sh.visible = false;

    root.userData = {
      b,
      arm: arms[0],
      outfit: {
        kind:[3,0,1,2][kind],
        cap,
        head,
        scarf,
        antlers,
        hand: arms[1],
        fit: { ny: 1.29, rx: .41, rz: .44, drop: .46, h: 2.57, hr: .74, hz: .93, back: -.57, by: 1.02, shoulder: .48 }
      },
      story: { legs, arms, eyes, sh, cast, moods }
    };
    pack(b); // Do not merge the two independently animated shadows.
    return root;
  }
  return { build };
}
