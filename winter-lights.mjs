// The diorama uses the game's world units. All new props are decorative.
export function makeTwilight(T, scene, ctex, seed, grain, ground, sl, ringLayout) {
  const tau = 2 * Math.PI;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = {value: 0}, glowLevel={value:1};
  const snow = new T.Color(0xebeaff);
  const lights = [], trees = [], cabins = [], parcels = [];
  const decor = new T.Group();
  decor.name = 'Winter market';
  scene.add(decor);

  // One texture for the whole snow field. Bake skylight, occlusion and warm
  // light in world space so the shadows don't slide as the camera rotates.
  function lightMap(lamps) {
    const size = 2048, span = 840;
    const map = ctex(size, size, (c, w, h) => {
      c.fillStyle = '#99a9db';
      c.fillRect(0, 0, w, h);
      c.translate(w / 2, h / 2);
      c.scale(w / span, h / span);
      function wash(x, z, a, b, tone, angle = 0) {
        c.save();
        c.translate(x, z);
        c.rotate(angle);
        c.scale(a, b);
        const grad = c.createRadialGradient(0, 0, 0, 0, 0, 1);
        grad.addColorStop(0, tone);
        const alpha = parseInt(tone.slice(7), 16);
        grad.addColorStop(.42, tone.slice(0, 7) + Math.floor(alpha*.62).toString(16).padStart(2, '0'));
        grad.addColorStop(1, tone.slice(0, 7) + '00');
        c.fillStyle = grad;
        c.fillRect(-1, -1, 2, 2);
        c.restore();
      }
      for (let i = 0; i < 1000; i++) {
        const scale = 5 + seed(i) * 42;
        wash((seed(i + 991) - .5) * span, (seed(i + 333) - .5) * span,
          scale, scale * .52, i % 3 ? '#dbd9ff3a' : '#4856993c', -.4);
      }
      wash(0, 0, 64, 62, '#dbc8facc');
      wash(2, -3, 30, 26, '#343779bf');
      wash(52, 44, 14, 14, '#413977da');
      for (const [x,z,s] of trees) {
        wash(x + s * 3, z - s * 2, s * 9, s * 3.7, '#344789ad', -.56);
        wash(x, z, s * 5.8, s * 5.8, '#283975da');
      }
      for (const house of cabins) {
        const {x, z} = house.position;
        wash(x + 4, z - 3, 17, 10, '#343872cc', -.48);
        wash(x, z, 14, 11, '#252b68f0', -house.rotation.y);
      }
      for (const [x, z, s] of parcels) wash(x, z, s, s, '#422951e0');
      for (const {x,z,r,s} of lamps) {
        if (Math.abs(x - sl.x) <= sl.hw && z >= sl.plat && z <= sl.bot) continue;
        wash(x, z, 1.42*r, 1.27*r, '#ff99785a');
        wash(x, z, r*.91, r*.86, s>.27 ? '#ffdaadbd' : '#ffd09e83');
        wash(x+.76, z-.55, 2.8, .42, '#53335975', -.62);
      }
      for (let j=0;j<12;j++){
        const a = j*tau/12;
        for(const r of [ringLayout.candy,ringLayout.lamps]){
          const x = Math.cos(a)*r, z = Math.sin(a)*r;
          if(r===ringLayout.lamps && ringLayout.omit.includes(j))continue;
          wash(x,z,1.15,.79,'#36224ec8');
          wash(x+1.22,z-.9,3.1,.49,'#49235d91',-.62);
        }
      }
      wash(-23.65, 1.65, 5.5, 4.7, '#45305de0');
      wash(-27.8, 10.7, 7, 6, '#ffe6da73');
      for (const house of cabins) {
        c.save();
        c.translate(house.position.x, house.position.z);
        c.rotate(-house.rotation.y);
        for (const x of [-4,4]) {
          wash(x, 8.4, 3.3, 6.1, '#ffc270ab', -x*.04);
          // Soft elongated bars of light through the mullions.
          for (const dx of [-.81, .81]) wash(x+dx, 9.3, 1.12, 4.3, '#ffedb392', -.025*x);
        }
        wash(0, 8.42, 4.3, 1.04, '#4b345bd6');
        c.restore();
      }
    });
    const material = new T.MeshBasicMaterial({map: grain});
    material.onBeforeCompile = shader => {
      shader.uniforms.winterLight = {value: map};
      shader.vertexShader = 'varying vec2 snowUV;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\nsnowUV = position.xy / '+span+'.0 + 0.5;');
      shader.fragmentShader = 'varying vec2 snowUV; uniform sampler2D winterLight;\n' +
        shader.fragmentShader.replace('#include <map_fragment>', `
          #include <map_fragment>
          vec3 soft = texture2D(winterLight, clamp(snowUV, 0.0, 1.0)).rgb;
          vec3 frost = texture2D(map, vUv * .21 + .37).rgb;
          diffuseColor.rgb *= soft * (1.0 + (frost - .94) * .87);
        `);
    };
    ground.material = material;
  }

  // Draw one batch for each repeating shape, keeping the group local to
  // the building. Do not flatten articulated models or signs into a batch.
  function batchStatic(group) {
    const buckets = new Map();
    group.updateWorldMatrix(true, true);
    const inv = group.matrixWorld.clone().invert();
    group.traverse(o => {
      if (!o.isMesh || o.isInstancedMesh) return;
      const m = o.material;
      if (!Array.isArray(m) && (!m.isMeshLambertMaterial && !m.isMeshBasicMaterial ||
          m.transparent || m.vertexColors || m.emissive?.getHex())) return;
      const key = o.geometry.id + '/' + (Array.isArray(m) ? m.map(v=>v.id).join(',') : m.type+'/'+(m.map?.id ?? '-'));
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(o);
    });
    for (const parts of buckets.values()) {
      if (parts.length < 2) continue;
      const {geometry, material} = parts[0], tinted = !Array.isArray(material);
      const m = tinted ? material.clone() : material;
      if (tinted) m.color.setHex(0xffffff);
      const inst = new T.InstancedMesh(geometry, m, parts.length);
      parts.forEach((o,i) => {
        inst.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
        if (tinted) inst.setColorAt(i, o.material.color);
        o.parent.remove(o);
      });
      inst.frustumCulled = false;
      group.add(inst);
    }
  }

  // Draw small light sources together. The hot core and the surrounding
  // amber falloff share one point and are attenuated in view space.
  function sparkle(x, y, z, radius, color = 0xffab46) {
    lights.push({x,y,z,radius,color});
  }
  function glowPoints() {
    const pos = [], colors = [], sizes = [];
    lights.forEach(({x,y,z,radius,color},i) => {
      pos.push(x,y,z);
      colors.push(...new T.Color(color).toArray());
      sizes.push(radius, seed(i)*tau);
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('tint',new T.Float32BufferAttribute(colors,3));
    geo.setAttribute('pulse',new T.Float32BufferAttribute(sizes,2));
    const mat = new T.ShaderMaterial({
      uniforms: {time: clock, screen: {value: 1}, glowLevel},
      vertexShader: `
        uniform float time, screen;
        attribute vec3 tint;
        attribute vec2 pulse;
        varying vec3 col;
        void main(){
          vec4 p = modelViewMatrix * vec4(position,1.);
          float d = max(1.,-p.z), wave = .87 + .13 * sin(time*1.75+pulse.y);
          col = tint * wave * smoothstep(1.1,3.5,d) * (1.-smoothstep(92.,205.,d));
          gl_PointSize = clamp(screen*projectionMatrix[1][1]*pulse.x*wave/d,2.,138.);
          gl_Position = projectionMatrix * p;
        }`,
      fragmentShader: `
        uniform float glowLevel;
        varying vec3 col;
        void main(){
          vec2 uv = 2.*gl_PointCoord - 1.;
          float r2 = dot(uv,uv);
          float ray = exp(-min(abs(uv.x),abs(uv.y))*28.)*exp(-r2*6.);
          gl_FragColor = vec4((col*(.39*exp(-4.3*r2)+.53*exp(-36.*r2)+.47*ray)
            + vec3(1.,.85,.50)*exp(-175.*r2))*glowLevel,1.);
        }`,
      transparent:true, depthWrite:false, blending:T.AdditiveBlending
    });
    const batch = new T.Points(geo,mat);
    batch.renderOrder = 3;
    batch.onBeforeRender = renderer => {mat.uniforms.screen.value=renderer.domElement.height*.5;};
    decor.add(batch);
  }

  const solid = new T.MeshLambertMaterial({color:0xffffff});
  const lit = new T.MeshBasicMaterial({color:0xffffff});
  const sphere = new T.SphereGeometry(1, 10, 7);
  const bulb = new T.OctahedronGeometry(1);
  const box = new T.BoxGeometry(1,1,1);
  const cylinder = new T.CylinderGeometry(1,1,1,10);
  const wire = new T.LineBasicMaterial({color:0x493144});
  const star = new T.Shape();
  for(let i=0;i<10;i++) {
    const a = tau*i/10, r = i%2 ? .48 : 1;
    star[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);
  }
  star.closePath();
  const starG = new T.ExtrudeGeometry(star,{depth:.18,bevelThickness:.07,bevelSize:.06,bevelSegments:1});
  const batches = new Map(), pose = new T.Object3D();
  function piece(geo, mat, tint, x,y,z, w,h,d, rz=0, ry=0, rx=0) {
    // Tiny bright bulbs have an emissive core. Eight faces suffice at this scale.
    if (geo===sphere && mat===lit && w<.18) geo=bulb;
    const region=Math.floor((x+18)/36)+','+Math.floor((z+18)/36)+','+Math.floor(y/24);
    const key = geo.id + '/' + mat.id + '/' + region;
    if (!batches.has(key)) batches.set(key, {geo,mat,data:[]});
    pose.position.set(x,y,z);
    pose.scale.set(w,h,d);
    pose.rotation.set(rx,ry,rz,'YXZ');
    pose.updateMatrix();
    batches.get(key).data.push([pose.matrix.clone(),new T.Color(tint)]);
  }
  function bakeProps() {
    for (const {geo,mat,data} of batches.values()) {
      const o = new T.InstancedMesh(geo,mat,data.length);
      data.forEach(([m,tint],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,tint);});
      o.frustumCulled = false;
      decor.add(o);
      cacheVolume(o);
    }
    batches.clear();
  }
  const cable = [];
  function strand(points) {
    for(let i=1;i<points.length;i++) cable.push(...points[i-1],...points[i]);
  }
  function bow(x,y,z,s,a) {
    for (const k of [-1,1]) {
      piece(sphere,solid,0xf13354,x+Math.cos(a)*k*s*.69,y+s*.09,z-Math.sin(a)*k*s*.69,s*.78,s*.55,s*.34,k*.32,a);
      piece(box,solid,0xc72045,x+Math.cos(a)*k*s*.49,y-s*.66,z-Math.sin(a)*k*s*.49,s*.45,s*1.53,s*.14,k*.51,a);
    }
    piece(sphere,solid,0xffb74e,x,y,z,s*.43,s*.45,s*.41);
  }

  function chalet(g,theme) {
    cabins.push(g);
    const a = g.rotation.y, cos = Math.cos(a), sin = Math.sin(a);
    const at = (x,y,z) => [g.position.x+x*cos+z*sin, y, g.position.z+z*cos-x*sin];
    // A round attic light set into a pair of snowy dormer eaves.
    const chestnut = 0x603040, red = theme?.accent ?? 0xbd3b45, gilt = 0xf6ac55;
    piece(box,solid,chestnut,...at(0,9.53,4.92),4.12,2.36,2.7,0,a);
    for(let i=-8;i<=8;i++){
      const h = 2.12 - Math.abs(i)*.222;
      piece(box,solid,red,...at(i*.24,10.65+h/2,5.04),.232,h,2.39,0,a);
    }
    for(const k of [-1,1]){
      piece(box,solid,chestnut,...at(1.17*k,11.69,4.81),3.7,.39,3.74,-k*.74,a);
      piece(sphere,solid,snow,...at(1.18*k,11.99,4.81),2.1,.36,2.44,-k*.74,a);
      for(let i=0;i<7;i++){
        const p=at(k*(.17+i*.35),12.68-.323*i,6.73);
        piece(sphere,lit,0xffe695,...p,.083,.083,.083);
        sparkle(...p,1.23);
      }
    }
    const disc = (r,z,m,c)=>piece(cylinder,m,c,...at(0,10.55,z),r,.135,r,0,a,Math.PI/2);
    disc(1.20,6.34,solid,chestnut);
    disc(1.08,6.45,solid,gilt);
    disc(.97,6.53,lit,0xffbc58);
    if(!theme) piece(starG,lit,0xfff7c5,...at(0,10.55,6.61),.86,.86,.38,0,a);
    sparkle(...at(0,10.55,6.86),theme?3.0:6.7);
    // Snow pillows along the leading edge of each roof.
    for (let j=0;j<2;j++) {
      const n = j ? 15 : 35;
      for(let i=0;i<n;i++){
        const x=(i-(n-1)*.5)*.46;
        const y=(j?6.7:8.62)+.065*Math.sin(x*2);
        piece(sphere,solid,snow,...at(x,y,j?8.52:6.01),.61,.19+seed(i)*.16,.45);
      }
    }
    for(const x of [-3.88,3.88]){
      sparkle(...at(x,4.38,6.05),8.3,0xff8332);
      for(let n=0;n<9;n++) {
        const off=(n-4)*.375;
        piece(sphere,solid,0x267262,...at(x+off,2.74+.09*Math.sin(n),6),.37,.25,.27,.4*Math.cos(n),a);
        piece(sphere,lit,n%3 ? 0xf45143 : 0xffdc69,...at(x+off,2.71,6.27),.088,.107,.092);
      }
      piece(sphere,solid,snow,...at(x,2.98,6.02),1.63,.17,.25,0,a);
    }
    const line = [];
    for(let i=0;i<=40;i++){
      const x=(i-20)*.39,y=8.38-.68*Math.abs(Math.sin(i*tau/20));
      line.push(at(x,y,6.74));
      piece(sphere,solid,i%3?0x19544b:0x347267,...at(x,y,6.74),.37,.23,.27,Math.sin(i*.7)*.45,a);
      if(i%2) {
        const p = at(x,y-.22,6.96);
        piece(sphere,lit,0xffe9ae,...p,.105,.135,.105);
        sparkle(...p,1.85);
      } else if(i%10===0) bow(...at(x,y-.035,7.06),.46,a);
    }
    strand(line);
    for (const x of [-2.98,2.98]) {
      const p=at(x,4.95,8.63);
      piece(cylinder,solid,chestnut,...at(x,5.64,8.61),.032,1.15,.032);
      piece(starG,lit,0xffdf8f,...p,.46,.46,.4,0,a);
      sparkle(...at(x,4.95,8.78),3.38,0xff9235);
    }
    bow(...at(0,3,6.24),.27,a);
    batchStatic(g);
  }

  function decorateFir(x,z,s) {
    for(let n=0;n<3;n++){
      const radius = (3.7-.62*n)*s;
      for(let j=0;j<16;j++){
        const a = j*tau/16+n*.4;
        const p = [x+Math.cos(a)*radius, (3.2+n*2.28+.22*Math.cos(4*a))*s, z+Math.sin(a)*radius];
        piece(sphere,lit,j%5 ? 0xffdb85 : 0xff8f8f,...p,.085*s,.105*s,.085*s);
        sparkle(...p,1.46*s,j%5 ? 0xffa033 : 0xff4753);
      }
    }
    piece(starG,lit,0xffde74,x,11.96*s,z,.54*s,.54*s,.54*s);
    sparkle(x,12*s,z+.15*s,4*s);
  }

  function festival(tiers, ring, scale, spiral) {
    // Scalloped snow caps follow the existing tree profile. Lights trace a
    // separate catenary just above each hem, clear of the walkable spiral.
    for (const [i,tier] of tiers.entries()) {
      const n = tier.folds*10, loops = [];
      for(let j=0;j<=n;j++){
        const a = j*tau/n, u = (j%10)/10, sag = 4*u*(1-u);
        const [r,y] = ring(tier,.31-.105*sag,a);
        const X = (r+.24)*scale.x*Math.cos(a), Z = (r+.24)*scale.z*Math.sin(a);
        const Y = y*scale.y;
        loops.push([X,Y,Z]);
        if (j===n) continue;
        piece(sphere,lit, j%4 ? 0xffda7a : 0xff956b,X,Y,Z,.134,.169,.134);
        sparkle(X,Y,Z,3.86,j%4 ? 0xffa528 : 0xff6846);
        if(j%10===5) bow(X,Y,Z,.85,Math.PI/2-a);
        const [rad,h]=ring(tier,.49+.016*Math.sin(a*5+i),a);
        const w = tier.r*.109;
        if (j%2===0) piece(sphere,solid,snow,Math.cos(a)*rad*scale.x,h*scale.y,Math.sin(a)*rad*scale.z,
          w*1.65,w*(.58+.39*seed(j)),w*.72,.16*Math.sin(a*4),Math.PI/2-a);
      }
      strand(loops);
    }
    for (let i=0;i<212;i+=2) {
      const p=spiral.sample(-spiral.apron+i/211*(spiral.end+spiral.apron-.22),spiral.half+.16);
      sparkle(p.x,p.y-.21,p.z,2.62);
    }
    for(let j=0;j<12;j++){
      const a=j*tau/12, cos=Math.cos(a), sin=Math.sin(a);
      for(let k=0;k<3;k++){
        piece(sphere,solid,snow,cos*ringLayout.candy+.32*Math.cos(2*k),.027,sin*ringLayout.candy+.32*Math.sin(2*k),.59,.22,.46);
      }
      if(ringLayout.omit.includes(j))continue;
      lantern(ringLayout.lamps*cos,ringLayout.lamps*sin,4);
    }
    // The outer string has a real cable, brass lamp fittings and pendants.
    for(let i=0;i<8;i++){
      const r=ringLayout.wire, a=tau*i/8, x=r*Math.cos(a), z=r*Math.sin(a);
      const dx=r*Math.cos(a+tau/8)-x, dz=r*Math.sin(a+tau/8)-z;
      const line=[];
      for (let j=0;j<=22;j++){
        const f=j/22, h=7-Math.sin(f*Math.PI)*1.6, X=x+dx*f, Z=z+dz*f;
        line.push([X,h,Z]);
        if(j===22) continue;
        piece(sphere,lit,j%3?0xffdf92:0xffb760,X,h,Z,.083,.105,.083);
        sparkle(X,h,Z,1.7);
        if(j===5||j===11||j===17){
          piece(cylinder,solid,0x71442c,X,h-.26,Z,.018,.54,.018);
          piece(starG,lit,0xffce62,X,h-.61,Z,.27,.27,.25,.16,Math.PI/2-a-tau/16);
          sparkle(X,h-.61,Z,2.4);
        }
      }
      strand(line);
      piece(cylinder,solid,0xad6a41,x,6.82,z,.38,.32,.38);
      piece(cylinder,lit,0xffce6d,x,7.4,z,.36,.84,.36);
      piece(sphere,solid,0x62343e,x,7.87,z,.61,.28,.61);
      piece(sphere,solid,snow,x,8,z,.62,.26,.62);
      bow(x,6.25,z,.48,Math.PI/2-a);
    }
  }

  function lantern(x,z,y) {
    const iron=0x523440;
    piece(cylinder,solid,iron,x,y/2,z,.108,y,.108);
    piece(cylinder,solid,0xb16449,x,.35,z,.22,.65,.22);
    piece(sphere,solid,snow,x,.014,z,.69,.25,.61);
    piece(cylinder,solid,iron,x,y-.53,z,.58,.17,.58);
    piece(cylinder,lit,0xffdb86,x,y,z,.433,.98,.433);
    for(let j=0;j<5;j++){
      const a=j*tau/5;
      piece(cylinder,solid,iron,x+Math.cos(a)*.436,y,z+Math.sin(a)*.436,.038,1.08,.038);
    }
    piece(sphere,solid,iron,x,y+.52,z,.68,.24,.68);
    piece(sphere,solid,snow,x,y+.69,z,.63,.24,.62);
    piece(sphere,solid,0xfcbe4e,x,y+.92,z,.103,.155,.103);
    bow(x,y-.89,z+.16,.32,0);
    sparkle(x,y,z+.51,4.7,0xff9042);
  }

  // Light the woodland arch, lake pier and viewing deck. The switchable
  // lantern in the clearing stays independent of the always-on strands.
  function garland(from, to, count, sag, pendants) {
    const path=[];
    for(let j=0;j<=count;j++){
      const f=j/count;
      const x=from[0]+(to[0]-from[0])*f, z=from[2]+(to[2]-from[2])*f;
      const y=from[1]+(to[1]-from[1])*f - 4*f*(1-f)*sag;
      path.push([x,y,z]);
      if(j===0 || j===count)continue;
      const mint=j%3===0;
      piece(bulb,lit,mint?0xb2fff9:0xffdf88,x,y,z,.125,.16,.125);
      sparkle(x,y,z,pendants?2.1:.81,mint?0x55e4ec:0xffac47);
      if(pendants && j%6===3){
        piece(cylinder,solid,0xbc8855,x,y-.37,z,.022,.74,.022);
        piece(starG,lit,0xffe197,x,y-.96,z,.44,.44,.4,.18);
        sparkle(x,y-.96,z+.13,3.7);
      }
    }
    strand(path);
  }
  function overlooks() {
    const posts=[[-201,10,97],[-191.5,6,106],[-182.5,6,106],[-170,10,106]];
    for(let i=0;i<3;i++)garland(posts[i],posts[i+1],18,1.1,true);
    garland([-201,10,97],[-170,10,106],36,2.24,true);
    for(const z of [-96,-90]){
      for(let j=0;j<4;j++){
        const x=175-1.4-3.05*j;
        garland([x,1,z],[x-3.05,1,z],5,.37,false);
        piece(sphere,solid,snow,x,1.23,z,.18,.13,.18);
      }
    }
    for(let i=0;i<6;i++){
      const x=113+(i-3)*2.33;
      garland([x,1.32,-265],[x+2.33,1.32,-265],5,.43,false);
    }
    for(let i=0;i<8;i++){
      const a=i*tau/8+.11;
      const x=-187+Math.cos(a)*6.9, z=116+Math.sin(a)*6.9;
      if(i!==1 && i!==2)lantern(x,z,1.81);
    }
  }

  function iceSurface(ice) {
    const m = new T.MeshBasicMaterial({map:ice, side:T.DoubleSide});
    m.onBeforeCompile = shader => {
      shader.uniforms.iceTime = clock;
      shader.vertexShader = 'varying vec3 surface;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nsurface=(modelMatrix*vec4(position,1.)).xyz;');
      shader.fragmentShader = 'varying vec3 surface; uniform float iceTime;\n' +
        shader.fragmentShader.replace('#include <map_fragment>', `
          #include <map_fragment>
          vec3 view=normalize(surface-cameraPosition);
          float fresnel=pow(1.-abs(view.y),3.);
          vec2 pos=surface.xz;
          float angle=atan(view.z,view.x);
          float distortion=sin(.76*pos.x+.85*pos.y)+.45*sin(2.8*pos.x-1.6*pos.y);
          float ridge=.19+.06*cos(angle*7.+.24*iceTime)+.029*sin(angle*23.);
          float curtain=exp(-10.*abs(abs(view.y)-ridge+.012*distortion));
          float ribbons=.52+.34*sin(angle*50.+ridge*21.+.25*iceTime)+.14*sin(angle*120.+distortion);
          vec3 light=mix(vec3(.06,.88,.85),vec3(.65,.28,.98),.5+.5*cos(angle*6.));
          diffuseColor.rgb *= vec3(.53,.69,.92);
          float streak=sin(pos.y*3.45+distortion*2.8)+cos(pos.x*1.9);
          diffuseColor.rgb += .11*fresnel*vec3(.24,.5,.96)+light*curtain*ribbons*(.46+.056*streak);
          vec2 pier = pos-vec2(168.,-93.);
          float deck=1.-smoothstep(.8,1.3,max(abs(pier.x*.134),abs(pier.y*.30)));
          diffuseColor.rgb *= 1.-.45*deck;
          for(int i=0;i<2;i++){
            vec2 lantern=pos-(i==0?vec2(172.,-95.9):vec2(163.,-90.15));
            float g=exp(-.22*dot(lantern,lantern));
            diffuseColor.rgb+=g*vec3(.68,.32,.08);
          }
          float shore = smoothstep(.355,.518,length(vUv-.5));
          diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.74,.88,1.),shore*.68);
        `);
    };
    return m;
  }

  // Nearby, slowly tumbling flakes. Wrap in camera space and fade at the
  // boundaries, especially when the user zooms in for a portrait.
  function flurries() {
    const geo = new T.BufferGeometry(), pos = [], data = [];
    for (let i=0;i<1050;i++) {
      pos.push(seed(3*i),seed(3*i+1),seed(3*i+2));
      data.push(seed(i+891),seed(i+777));
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('drift',new T.Float32BufferAttribute(data,2));
    const m = new T.ShaderMaterial({
      uniforms:{time:clock,screen:{value:1}},
      vertexShader:`
        uniform float time, screen;
        attribute vec2 drift;
        varying float alpha;
        void main(){
          float wave = time*(.62+.41*drift.x)+position.z*75.;
          vec3 p=position*44.+vec3(.51*time+.56*sin(wave),-time*(.78+drift.x),.48*cos(wave));
          vec3 rel=mod(p-cameraPosition+22.,44.)-22.;
          float d=length(rel);
          alpha=(.55+.38*sin(wave*.67)*sin(wave*.67))*smoothstep(1.5,4.,d)*(1.-smoothstep(15.,22.,d));
          alpha*=smoothstep(.08,1.,rel.y+cameraPosition.y);
          gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+rel,1.);
          gl_PointSize=clamp(screen*(.042+drift.y*.129)/max(1.,d),1.,15.);
        }`,
      fragmentShader:`
        varying float alpha;
        void main(){
          float r = length(gl_PointCoord-.5);
          gl_FragColor=vec4(1.,.965,1.,alpha*(1.-smoothstep(.10,.50,r)));
        }`,
      transparent:true,depthWrite:false
    });
    const flakes = new T.Points(geo,m);
    flakes.onBeforeRender = renderer => { m.uniforms.screen.value = renderer.domElement.height; };
    flakes.frustumCulled=false;
    flakes.renderOrder=4;
    decor.add(flakes);
    return flakes;
  }

  // Three r128 has no per-instance frustum bounds. Compute them once for
  // immobile batches, without changing the bounds on shared geometries.
  const volumes = [], frustum = new T.Frustum(), matrix = new T.Matrix4();
  function cacheVolume(group) {
    group.updateWorldMatrix(true,true);
    const bounds = new T.Box3(), part = new T.Box3(), local = new T.Matrix4();
    group.traverse(o => {
      if(!o.isMesh) return;
      const geo=o.geometry;
      if(!geo.boundingBox) geo.computeBoundingBox();
      if(o.isInstancedMesh){
        for(let i=0;i<o.count;i++){
          o.getMatrixAt(i,local);
          bounds.union(part.copy(geo.boundingBox).applyMatrix4(local.premultiply(o.matrixWorld)));
        }
      } else bounds.union(part.copy(geo.boundingBox).applyMatrix4(o.matrixWorld));
    });
    if(!bounds.isEmpty()) volumes.push({group,bounds:bounds.expandByScalar(3)});
  }
  let flakes;
  function finish(lamps, tiers, ring, scale, spiral) {
    lightMap(lamps);
    for(const g of cabins) cacheVolume(g);
    for(const [x,z,s] of trees) {
      if(Math.hypot(x,z)<56 || Math.hypot(x+187,z-114)<25) decorateFir(x,z,s);
    }
    festival(tiers,ring,scale,spiral);
    overlooks();
    const lines=new T.BufferGeometry();
    lines.setAttribute('position',new T.Float32BufferAttribute(cable,3));
    decor.add(new T.LineSegments(lines,wire));
    glowPoints();
    bakeProps();
    flakes=flurries();
  }
  function step(t,cam,inside,observing,brightness=1) {
    glowLevel.value=brightness;
    clock.value = calm ? 0 : t;
    decor.visible = !inside;
    flakes.visible = !observing;
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    for (const {group,bounds} of volumes) group.visible=!inside && frustum.intersectsBox(bounds);
  }
  return {trees, parcels, chalet, cacheVolume, finish, step, iceSurface, sparkle, bow, lantern, batchStatic};
}
