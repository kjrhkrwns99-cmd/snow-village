// Independent local-only construction; no production or snowman storage is used.
export const iglooSite=Object.freeze({id:'igloo',name:'이글루 공방',icon:'🧊',x:216,z:161,yaw:0,note:'눈 벽돌 운반 · 나만의 이글루'});
export const center=Object.freeze({x:222,z:148});
export const supply=Object.freeze({x:216,z:158});
export const SAVE='sv-igloo-local-v1';
export const DECOR_SAVE='sv-igloo-decor-v1';
export const STYLE_SAVE='sv-igloo-style-v1';
export const styles=['클래식형 · 둥근 돔','터널형 · 긴 현관','쌍둥이형 · 두 지붕','성채형 · 얼음 첨탑'];
export const PLOT_SAVE='sv-igloo-plot-v1',UNLOCK_SAVE='sv-igloo-unlocks-v1';
export const villageBounds={minX:187,maxX:354,minZ:89,maxZ:208};
export const plots=Object.freeze([center,...Array.from({length:35},(_,i)=>({x:198+(i%7)*24,z:100+Math.floor(i/7)*24})).filter(p=>p.x!==center.x||p.z!==center.z)]);
export const ownedDecor=(storage,preview=false,isDeveloper=()=>false)=>{
 const old=createDecorState(storage),list=new Set(Object.keys(decorChoices).map(k=>k+':0'));
 try{for(const id of JSON.parse(storage.getItem(UNLOCK_SAVE)||'[]'))list.add(id)}catch{}
 for(const [k,i] of Object.entries(old.value))list.add(k+':'+i);
 if(preview)for(const [k,v] of Object.entries(decorChoices))v.forEach((_,i)=>list.add(k+':'+i));
 const options=Object.entries(decorChoices).flatMap(([k,a])=>a.slice(1).map((v,j)=>({key:k+':'+(j+1),name:v.name,tier:decorTier[k][j+1]})));
 const persist=()=>{try{storage.setItem(UNLOCK_SAVE,JSON.stringify([...list]))}catch{}};
 return {has:(k,i)=>list.has(k+':'+i)||(isDeveloper()&&Number.isInteger(i)&&i>=0&&i<(decorChoices[k]?.length??0)),get available(){return options.filter(v=>!list.has(v.key))},
  draw(random=Math.random){const remaining=this.available;if(!remaining.length)return null;const ranks=[0,1,2,3].filter(r=>remaining.some(v=>v.tier===r)),weights=[50,30,15,5];let n=random()*ranks.reduce((a,r)=>a+weights[r],0);const tier=ranks.find(r=>(n-=weights[r])<0)??ranks.at(-1),pool=remaining.filter(v=>v.tier===tier),pick=pool[Math.min(pool.length-1,Math.floor(random()*pool.length))];list.add(pick.key);persist();return ['일반','희귀','영웅','전설'][tier]+' · '+pick.name;}}
};
export const decorTier={snow:[0,1,2,3],light:[0,1,2,3],rug:[0,0,1,2],furniture:[0,0,2,3]};
export const decorChoices=Object.freeze({
 snow:[{name:'하얀 눈',colors:[0xddeafa,0xe8f2ff,0xd2e2f2,0xf1f7ff,0xcbdff4]},{name:'빙하 블루',colors:[0xb6daee,0xcce8f9,0x94cce5,0xd8f2ff,0xadd7e9]},{name:'노을 라벤더',colors:[0xe1d8ef,0xf1e6f7,0xd7c9ea,0xf9eefb,0xdbd0ec]},{name:'황금 눈벽',colors:[0xe8c67e,0xffe6af,0xc7a563,0xffe8b8,0xe5c078]}],
 light:[{name:'따뜻한 금빛',color:0xffba62,bulb:0xffcb77},{name:'오로라 민트',color:0x75dfce,bulb:0xb7ffe4},{name:'별빛 보라',color:0xc59dff,bulb:0xe1caff},{name:'오로라 별빛',color:0x96ffd9,bulb:0xe0b9ff}],
 rug:[{name:'겨울 레드',color:0xb25c4b,trim:0xffe0ba},{name:'트리 그린',color:0x3f7868,trim:0xccecdf},{name:'크림 베이지',color:0xd6c5ac,trim:0x8b6a50},{name:'별빛 네이비',color:0x283e69,trim:0xffda87}],
 furniture:[{name:'나무 벤치'},{name:'포근한 쿠션'},{name:'크리스마스 라운지'},{name:'황금 벨벳 라운지'}]
});
export function createDecorState(storage,key=DECOR_SAVE){
 const data={snow:0,light:0,rug:0,furniture:0};
 try{const saved=JSON.parse(storage.getItem(key)||'null');for(const k of Object.keys(data)){const i=saved?.[k];if(Number.isInteger(i)&&i>=0&&i<decorChoices[k].length)data[k]=i}}catch{}
 return {get value(){return {...data}},choose(k,i){if(!Object.hasOwnProperty.call(decorChoices,k)||!Number.isInteger(i)||i<0||i>=decorChoices[k].length)return false;data[k]=i;try{storage.setItem(key,JSON.stringify(data))}catch{}return true},cycle(k){return this.choose(k,(data[k]+1)%decorChoices[k].length)}};
}
export const levels=[{n:14,r0:6.1,r1:5.91,y0:0,y1:1.2,door:1},{n:13,r0:5.91,r1:5.39,y0:1.2,y1:2.4,door:1},{n:12,r0:5.39,r1:4.52,y0:2.4,y1:3.6,door:1},{n:10,r0:4.52,r1:3.14,y0:3.6,y1:4.8},{n:7,r0:3.14,r1:1.25,y0:4.8,y1:5.7},{n:1,r0:1.25,r1:0,y0:5.7,y1:6.0}];
export function makeSlots(){
 const out=[];
 levels.forEach((l,row)=>{
  const a=2*Math.PI/l.n;
  for(let i=0;i<l.n;i++){
   const angle=(i+.5*(row%2))*a;
   if(l.door&&Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)))<.36)continue;
   out.push({...l,row,angle,span:l.n===1?Math.PI*2:a,cap:l.n===1,id:out.length,
      x:center.x+Math.sin(angle)*((l.r0+l.r1)/2),z:center.z+Math.cos(angle)*((l.r0+l.r1)/2)});
  }
 });
 return out;
}
export const SLOTS=makeSlots();
// Keep tangent motion and resolve penetration instead of restoring a stuck
// previous position. Choose the side from which the player approached.
export function slideIglooWall(p,oldX,oldZ,origin,count){
 const dx=p.x-origin.x,dz=p.z-origin.z,d=Math.hypot(dx,dz);
 if(!count||d<=4.4||d>=6.8||!Number.isFinite(d)||d===0)return false;
 if(dz>0&&Math.abs(dx)<1.55)return false;
 const angle=Math.atan2(dx,dz);
 const hit=SLOTS.slice(0,count).some(s=>s.row===0&&Math.abs(Math.atan2(Math.sin(angle-s.angle),Math.cos(angle-s.angle)))<s.span/2+.10);
 if(!hit)return false;
 const previous=Math.hypot(oldX-origin.x,oldZ-origin.z);
 const radius=previous>=6.8?6.91:previous<=4.4?4.29:previous>=5.6?6.91:4.29;
 p.x=origin.x+dx/d*radius;p.z=origin.z+dz/d*radius;return true;
}
export function createState(storage, key=SAVE,origin=center){
 const stock=()=>({x:origin.x-6,z:origin.z+10});
 let data={count:0,carrying:false};
 try{const s=JSON.parse(storage.getItem(key)||'null');if(s&&Number.isInteger(s.count)&&s.count>=0&&s.count<=SLOTS.length)data={count:s.count,carrying:s.count<SLOTS.length&&s.carrying===true};}catch{}
 const write=()=>{try{storage.setItem(key,JSON.stringify(data));}catch{}};
 function target(){
  const s=SLOTS[data.count];if(!s)return null;
  // Same outward radius on every course: player never needs to climb the roof.
  return {x:origin.x+Math.sin(s.angle)*7.1,z:origin.z+Math.cos(s.angle)*7.1};
 }
 const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
 return {
  get count(){return data.count},get carrying(){return data.carrying},get complete(){return data.count===SLOTS.length},
  get goal(){return data.count===SLOTS.length?null:data.carrying?target():stock()},
  pick(p){if(data.carrying||data.count===SLOTS.length||distance(p,stock())>3.25)return false;data.carrying=true;write();return true;},
  place(p){if(!data.carrying||!target()||distance(p,target())>3.15)return false;data.count++;data.carrying=false;write();return true;},
  syncShared(count,consume=false){if(!Number.isInteger(count)||count<=data.count||count>SLOTS.length)return false;data={count,carrying:data.carrying&&count<SLOTS.length&&!consume};write();return true;},
  reset(){data={count:0,carrying:false};write()}
 };
}
// Tapered curved snow blocks, each with a mortar gap (not a dome texture).
export function brickGeometry(T,s){
 const p=[],ix=[],segments=s.cap?20:4;
 const a0=s.cap?-Math.PI:-s.span*.5+.015,a1=s.cap?Math.PI:s.span*.5-.015;
 // Closed shell with concentric inner/outer rings.
 const outer0=s.r0-.018,outer1=Math.max(.07,s.r1-.018);
 const inner0=Math.max(.01,s.r0-.79),inner1=Math.max(.01,s.r1-.79);
 for(let j=0;j<=segments;j++){
  const a=a0+(a1-a0)*j/segments;
  for(const [r,y] of [[outer0,s.y0+.035],[outer1,s.y1-.035],[inner1,s.y1-.035],[inner0,s.y0+.035]])p.push(Math.sin(a)*r,y,Math.cos(a)*r);
  if(j)for(let k=0;k<4;k++){const a=(j-1)*4+k,b=(j-1)*4+(k+1)%4,c=j*4+k,d=j*4+(k+1)%4;ix.push(a,c,b,b,c,d)}
 }
 ix.push(0,1,2,0,2,3);
 const k=segments*4;ix.push(k,k+2,k+1,k,k+3,k+2);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.computeVertexNormals();return geo;
}
// Each design preserves the 53 construction steps and door/floor footprint.
const roofStart=SLOTS.findIndex(s=>s.row===3);
export function styleBrickGeometry(T,slot,style=0){
 let geometry;
 if(style===2&&slot.id>=roofStart){
  const q=slot.id-roofStart,side=q<9?-1:1,n=q%9;
  const defs=n<5?{n:5,k:n,r0:2.3,r1:2.0,y0:3.6,y1:4.55}:n<8?{n:3,k:n-5,r0:2.0,r1:.94,y0:4.55,y1:5.35}:{n:1,k:0,r0:.94,r1:0,y0:5.35,y1:5.68};
  const angle=defs.k*2*Math.PI/defs.n+(defs.n===3?.22:0);
  geometry=brickGeometry(T,{...defs,span:Math.PI*2/defs.n,cap:defs.n===1});geometry.rotateY(angle);geometry.translate(side*2.14,0,0);
 }else{
  geometry=brickGeometry(T,slot);geometry.rotateY(slot.angle);
  if(style===3&&slot.row>=3){geometry.translate(0,-3.6,0);geometry.scale(1,1.42,1);geometry.translate(0,3.6,0);}
  if(style===1&&slot.row>=3){geometry.translate(0,-3.6,0);geometry.scale(1,.82,1);geometry.translate(0,3.6,0);}
 }
 geometry.computeBoundingBox();return geometry;
}
export function styleExtras(T,style,mat){
 const g=new T.Group();g.name='igloo-style-extra';const add=(geo,x,y,z,at,rotation=0)=>{const p=new T.Mesh(geo,mat);p.position.set(x,y,z);p.rotation.z=rotation;p.userData.at=at;g.add(p);return p;};
 if(style===1){
  // Three segmented snow arches form a long covered entrance, all above the walking gap.
  for(let row=0;row<3;row++)for(let i=0;i<7;i++){const a=(i+.5)*Math.PI/7;add(new T.BoxGeometry(.75,.83,1.03),Math.cos(a)*1.96,1.25+Math.sin(a)*1.96,5.95+row*1.0,12+row*12+i,a-Math.PI/2);}
  for(let r=0;r<3;r++)for(const side of [-1,1])add(new T.BoxGeometry(.55,1.18,1.03),side*1.94,.59,5.95+r,10+r*12);
 }else if(style===2){
  add(new T.CylinderGeometry(4.52,4.55,.34,40),0,3.56,0,roofStart+1);
 }else if(style===3){
  for(let k=0;k<4;k++){const a=(k+.5)*Math.PI/2,x=Math.sin(a)*4.62,z=Math.cos(a)*4.62;
   for(let j=0;j<3;j++)add(new T.CylinderGeometry(.72-j*.07,.82-j*.07,.85,8),x,3.6+j*.82,z,17+j*10+k);
   add(new T.ConeGeometry(.82,1.3,8),x,6.35,z,48+k);
  }
  for(let i=0;i<12;i++){const a=i*Math.PI/6;add(new T.BoxGeometry(.8,.55,.68),Math.sin(a)*3.9,4.14,Math.cos(a)*3.9,32+i);}
 }
 return g;
}
export function updateStyleExtras(g,count,cutaway=false){for(const child of g.children)child.visible=!cutaway&&count>=child.userData.at;}
export function mountIgloo({T,scene,me,toast,groundY,storage,signTag,enabled,allow,enterView,exitView,key=SAVE,initialBefore=false,preview=false,resetDesign=false,canBuild=()=>true,onPlotChange=()=>{},onCancelBuild=()=>{},isDeveloper=()=>false}){
 let plotIndex=0;try{const n=Number(storage.getItem(PLOT_SAVE));if(Number.isInteger(n)&&plots[n])plotIndex=n}catch{}
 const center={...plots[plotIndex]},supply={x:center.x-6,z:center.z+10};
 const state=createState(storage,key,center),decor=createDecorState(storage),unlocks=ownedDecor(storage,preview,isDeveloper),group=new T.Group();
 if(resetDesign){state.reset();try{storage.setItem(STYLE_SAVE,'0')}catch{}}
 let style=0;try{const v=Number(storage.getItem(STYLE_SAVE));if(Number.isInteger(v)&&styles[v])style=v}catch{}
 const region=new T.Group();region.name='igloo-village-plots';scene.add(region);
 const plotGeo=new T.RingGeometry(7.12,7.27,40),plotMat=new T.MeshBasicMaterial({color:0x8ed8e4,transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide});
 const disks=new T.InstancedMesh(plotGeo,plotMat,plots.length),dummy=new T.Object3D();region.add(disks);
 function refreshPlots(){plots.forEach((p,i)=>{dummy.position.set(p.x,groundY(p.x,p.z)+.045,p.z);dummy.rotation.set(-Math.PI/2,0,0);dummy.scale.setScalar(i===plotIndex?0:1);dummy.updateMatrix();disks.setMatrixAt(i,dummy.matrix)});disks.instanceMatrix.needsUpdate=true;}refreshPlots();
 const trailMat=new T.MeshBasicMaterial({color:0xc5d3de,transparent:true,opacity:.30,depthWrite:false});
 for(let r=0;r<4;r++){const path=new T.Mesh(new T.PlaneGeometry(163,5),trailMat);path.rotation.x=-Math.PI/2;path.position.set(270,.035,112+24*r);region.add(path)}
 for(let c=0;c<6;c++){const path=new T.Mesh(new T.PlaneGeometry(5,116),trailMat);path.rotation.x=-Math.PI/2;path.position.set(210+24*c,.036,148);region.add(path)}

 group.position.set(center.x,groundY(center.x,center.z),center.z);scene.add(group);group.name='independent-igloo-workshop';
 const wall=new T.Group();group.add(wall);
 const snowMats=[0xddeafa,0xe8f2ff,0xd2e2f2,0xf1f7ff,0xcbdff4].map(color=>new T.MeshLambertMaterial({color,side:T.DoubleSide,emissive:0x192435,emissiveIntensity:.18}));
 const wallMats=snowMats.map(m=>m.clone());
 const bulbMat=new T.MeshBasicMaterial({color:0xffcb77});
 const warm=new T.MeshBasicMaterial({color:0xffcb77}),wood=new T.MeshLambertMaterial({color:0x93674a}),dark=new T.MeshLambertMaterial({color:0x314754}),floorMat=new T.MeshLambertMaterial({color:0xabc3dc}),rugMat=new T.MeshLambertMaterial({color:0xb25c4b});
 const mesh=(parent,g,m,x,y,z)=>{const obj=new T.Mesh(g,m);obj.position.set(x,y,z);parent.add(obj);return obj};
 const box=(parent,m,x,y,z,w,h,d)=>mesh(parent,new T.BoxGeometry(w,h,d),m,x,y,z);
 const ring=(parent,x,z,r,color)=>{const a=mesh(parent,new T.RingGeometry(r-.065,r+.065,64),new T.MeshBasicMaterial({color,transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false}),x,.04,z);a.rotation.x=-Math.PI/2;return a};
 const base=mesh(group,new T.CylinderGeometry(6.9,7.15,.10,48),floorMat,0,.02,0);
 ring(group,0,0,7.18,0x84e3ee);
 const supplyGroup=new T.Group();group.add(supplyGroup);supplyGroup.position.set(supply.x-center.x,0,supply.z-center.z);
 box(supplyGroup,wood,0,.22,0,4.15,.44,2.4);
 for(let k=0;k<9;k++){const x=(k%3-1)*1.17,z=(Math.floor(k/3)%2-.5)*.94,y=.77+Math.floor(k/6)*.65;box(supplyGroup,snowMats[k%5],x,y,z,1.07,.6,.87)}
 const stockSign=signTag?.('눈 벽돌',{h:.85,reach:30,min:23,priority:2});if(stockSign){stockSign.position.set(0,3.6,0);supplyGroup.add(stockSign)}
 const guide=ring(group,0,0,1.2,0xffdc83);
 const podium=mesh(group,new T.CylinderGeometry(.18,.55,.14,12),warm,0,.16,0);podium.material=warm;
 const carry=new T.Mesh(new T.BoxGeometry(1.15,.65,.9),snowMats[1]);scene.add(carry);carry.visible=false;
 const ghostMat=new T.MeshBasicMaterial({color:0x97f4ff,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false});
 const ghost=new T.Mesh(new T.BufferGeometry(),ghostMat);group.add(ghost);
 const pieces=SLOTS.map((s,i)=>{const obj=mesh(wall,styleBrickGeometry(T,s,style),wallMats[(i*7+s.row)%wallMats.length],0,0,0);obj.visible=false;return obj});
 let shellExtras=styleExtras(T,style,wallMats[1]);group.add(shellExtras);
 const planGhost=new T.Group();group.add(planGhost);const planMat=new T.MeshBasicMaterial({color:0x99dcf4,transparent:true,opacity:.15,depthWrite:false,side:T.DoubleSide});const planPieces=pieces.map(p=>mesh(planGhost,p.geometry,planMat,0,0,0));let planExtras=styleExtras(T,style,planMat);planGhost.add(planExtras);updateStyleExtras(planExtras,53);
 function changeStyle(i){if(!styles[i]||state.complete){return false;}if(style===i)return true;style=i;try{storage.setItem(STYLE_SAVE,String(i))}catch{}pieces.forEach((o,j)=>{const old=o.geometry;o.geometry=styleBrickGeometry(T,SLOTS[j],i);planPieces[j].geometry=o.geometry;old.dispose()});for(const g of [shellExtras,planExtras]){g.parent?.remove(g);g.traverse(x=>{if(x.isMesh)x.geometry.dispose()})}shellExtras=styleExtras(T,i,wallMats[1]);group.add(shellExtras);planExtras=styleExtras(T,i,planMat);planGhost.add(planExtras);updateStyleExtras(planExtras,53);lastCount=-1;lastGhost=-1;update();return true;}
 const insideDecor=new T.Group();group.add(insideDecor);
 const rug=mesh(insideDecor,new T.CylinderGeometry(2.6,2.6,.095,32),rugMat,0,.09,0);
 const trimMat=new T.MeshLambertMaterial({color:0xffe0ba,side:T.DoubleSide});
 const border=mesh(insideDecor,new T.RingGeometry(2.35,2.55,48),trimMat,0,.146,0);border.rotation.x=-Math.PI/2;
 const innerRing=mesh(insideDecor,new T.RingGeometry(1.72,1.78,48),trimMat,0,.147,0);innerRing.rotation.x=-Math.PI/2;
 const stools=new T.Group(),pillows=new T.Group(),christmas=new T.Group();insideDecor.add(stools,pillows,christmas);
 const cushionMat=new T.MeshLambertMaterial({color:0xd6a8a1}),blanketMat=new T.MeshLambertMaterial({color:0xb54e4d}),firMat=new T.MeshLambertMaterial({color:0x356a52}),ornMat=new T.MeshBasicMaterial({color:0xffdc95});
 stools.name='igloo-wood-benches';pillows.name='igloo-cushions';christmas.name='igloo-holiday';
 for(const a of [Math.PI*.50,Math.PI,Math.PI*1.50]){
  const b=new T.Group();stools.add(b);b.rotation.y=a;
  box(b,wood,0,.48,-3.38,2.6,.95,.94);box(b,dark,0,1,-3.38,2.6,.23,1.05);
  const p=new T.Group();pillows.add(p);p.rotation.y=a;
  for(const j of [-.67,.67]){const pad=mesh(p,new T.SphereGeometry(1,16,10),cushionMat,j,.39,-3.23);pad.scale.set(.68,.32,.61);const back=mesh(p,new T.SphereGeometry(1,16,10),blanketMat,j,.75,-3.68);back.scale.set(.62,.56,.22);}
  const b2=new T.Group();christmas.add(b2);b2.rotation.y=a;
  box(b2,wood,0,.4,-3.35,2.55,.8,.88);box(b2,blanketMat,0,.9,-3.35,2.55,.24,1.02);
  for(const j of [-.75,.75]){const pillow=mesh(b2,new T.SphereGeometry(1,10,8),cushionMat,j,1.22,-3.6);pillow.scale.set(.46,.44,.24);}

 }
 const miniTree=new T.Group();christmas.add(miniTree);miniTree.position.set(-2.65,0,-2.48);
 mesh(miniTree,new T.CylinderGeometry(.13,.19,.65,8),wood,0,.34,0);
 for(let i=0;i<3;i++)mesh(miniTree,new T.ConeGeometry(.82-i*.17,1.16,10),firMat,0,.85+i*.58,0);
 mesh(miniTree,new T.OctahedronGeometry(.20),ornMat,0,2.59,0);
 for(let i=0;i<6;i++){const a=i*2.399;mesh(miniTree,new T.SphereGeometry(.12,8,6),ornMat,Math.sin(a)*.48,.92+(i%3)*.42,Math.cos(a)*.48)}
 const presentMat=new T.MeshLambertMaterial({color:0x98675f});box(miniTree,presentMat,.73,.21,.33,.54,.41,.54);box(miniTree,ornMat,.73,.44,.33,.60,.05,.10);
 box(insideDecor,wood,0,.28,0,1.05,.55,1.05);
 box(insideDecor,dark,0,.62,0,.78,.11,.78);box(insideDecor,bulbMat,0,1,0,.52,.65,.52);box(insideDecor,dark,0,1.4,0,.84,.16,.84);
 const lantern=new T.PointLight(0xffba62,.85,12,2);lantern.position.set(0,1.5,0);insideDecor.add(lantern);
 const decorNames={snow:'눈벽',light:'조명',rug:'러그',furniture:'가구'};
 function applyDecor(){
  const d=decor.value;
  decorChoices.snow[d.snow].colors.forEach((c,i)=>wallMats[i].color.setHex(c));
  const l=decorChoices.light[d.light];lantern.color.setHex(l.color);bulbMat.color.setHex(l.bulb);
  const r=decorChoices.rug[d.rug];rugMat.color.setHex(r.color);trimMat.color.setHex(r.trim);
  stools.visible=d.furniture===0;pillows.visible=d.furniture===1;christmas.visible=d.furniture>=2;blanketMat.color.setHex(d.furniture===3?0x9e6a2e:0xb54e4d);cushionMat.color.setHex(d.furniture===3?0xf6d48e:0xd6a8a1);
  for(const k of Object.keys(decorNames)){const b=decorButtons[k];if(!b)continue;b.textContent=decorNames[k]+' · '+decorChoices[k][d[k]].name+' ('+decorChoices[k].filter((_,i)=>unlocks.has(k,i)).length+'/'+decorChoices[k].length+')';b.setAttribute('aria-label',decorNames[k]+' 변경, 현재 '+decorChoices[k][d[k]].name);}
 }

 const porch=signTag?.('이글루 공방',{h:1.25,reach:65,min:26,priority:2});if(porch){porch.position.set(0,7.1,0);group.add(porch)}
 const ownerSign=new T.Group();ownerSign.name='igloo-owner-sign';ownerSign.position.set(3.35,0,7.1);group.add(ownerSign);ownerSign.visible=false;
 for(const x of [-1.45,1.45])box(ownerSign,dark,x,1.2,0,.19,2.4,.20);
 box(ownerSign,wood,0,2.16,0,4.25,1.0,.23);box(ownerSign,snowMats[1],0,2.72,0,4.4,.17,.38);
 box(ownerSign,dark,2.06,1.37,.03,.25,.14,.30);box(ownerSign,warm,2.06,1.62,.03,.35,.52,.35);box(ownerSign,dark,2.06,1.94,.03,.46,.12,.46);
 const signCanvas=document.createElement('canvas');signCanvas.width=1024;signCanvas.height=256;
 const ctx=signCanvas.getContext?.('2d');let labelMap=null,lastOwner='';
 if(ctx){labelMap=new T.CanvasTexture(signCanvas);const labelMat=new T.MeshBasicMaterial({map:labelMap,transparent:true});for(const side of [1,-1]){const m=mesh(ownerSign,new T.PlaneGeometry(4.05,.88),labelMat,0,2.16,side*.127);m.rotation.y=side===1?0:Math.PI;}}
 function paintOwner(){const original=String(me.n||'눈송이').slice(0,8)+'의 이글루',name=globalThis.SVLanguage?.t(original)||original;if(name===lastOwner)return;lastOwner=name;ownerSign.userData.ownerName=name;if(!ctx)return;ctx.clearRect(0,0,1024,256);ctx.fillStyle='#fff2d6';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 104px sans-serif';ctx.fillText(name,512,128,960);labelMap.needsUpdate=true;}

 const hud=document.createElement('section');hud.id='iglooHUD';hud.hidden=true;hud.setAttribute('aria-live','polite');hud.innerHTML='<div class="ig-build-info"><div class="ig-title">🧊 이글루 <span id="igCount"></span></div><div class="ig-track"><i></i></div><div class="ig-instruction"></div><button type="button" id="igSetupToggle" aria-expanded="false" aria-controls="igSetup">📐 자리·설계도</button><div id="igSetup" hidden><div class="ig-decor-head"><strong>건축 설정</strong><button type="button" id="igSetupClose" aria-label="건축 설정 닫기">✕</button></div><div id="igPlotLabel" class="ig-choice"><button type="button" id="igPlotPrev" aria-label="이전 건축 자리">‹</button><span id="igPlotValue"></span><button type="button" id="igPlotNext" aria-label="다음 건축 자리">›</button></div><div id="igStyleLabel" class="ig-choice"><button type="button" id="igStylePrev" aria-label="이전 설계도">‹</button><span id="igStyleValue"></span><button type="button" id="igStyleNext" aria-label="다음 설계도">›</button></div><button type="button" id="igCancelBuild" hidden>건축 취소</button><div id="igCancelConfirm" hidden><span>정말 철거할까요?</span><button type="button" id="igCancelYes">철거</button><button type="button" id="igCancelNo">유지</button></div></div><small id="igStyleCurrent"></small></div><button type="button" id="igDecorToggle" hidden aria-expanded="false" aria-controls="igDecor">🎨 꾸미기</button><div id="igDecor" hidden aria-label="이글루 꾸미기"><div class="ig-decor-head"><strong>🎨 내 이글루 꾸미기</strong><button type="button" id="igDecorClose" aria-label="꾸미기 창 닫기">✕</button></div><div class="ig-decor-grid"><button type="button" data-decor="snow"></button><button type="button" data-decor="light"></button><button type="button" data-decor="rug"></button><button type="button" data-decor="furniture"></button></div><small>기본 장식 무료 · 선물 10개 보상에서 장식 획득</small></div>';document.body.append(hud);
 const count=hud.querySelector('#igCount'),instruction=hud.querySelector('.ig-instruction'),bar=hud.querySelector('i');
 const decorPanel=hud.querySelector('#igDecor'),decorButtons={};
 const plotLabel=hud.querySelector('#igPlotLabel'),plotValue=hud.querySelector('#igPlotValue'),styleLabel=hud.querySelector('#igStyleLabel'),styleValue=hud.querySelector('#igStyleValue'),styleCurrent=hud.querySelector('#igStyleCurrent');
 const setupToggle=hud.querySelector('#igSetupToggle'),setupPanel=hud.querySelector('#igSetup'),setupClose=hud.querySelector('#igSetupClose');
 const cancelButton=hud.querySelector('#igCancelBuild'),cancelConfirm=hud.querySelector('#igCancelConfirm'),cancelYes=hud.querySelector('#igCancelYes'),cancelNo=hud.querySelector('#igCancelNo');
 let setupOpen=false,cancelOpen=false;
 function paintSetup(){const eligible=!isInside;setupToggle.hidden=!eligible||setupOpen;setupPanel.hidden=!eligible||!setupOpen;setupToggle.textContent=state.complete?'🏠 관리':state.count||state.carrying?'📐 설계·취소':'📐 자리·설계도';plotLabel.hidden=!!(state.count||state.carrying);styleLabel.hidden=state.complete;cancelButton.hidden=!(state.count||state.carrying)||cancelOpen;cancelConfirm.hidden=!cancelOpen;setupToggle.setAttribute('aria-expanded',String(eligible&&setupOpen));hud.classList.toggle('ig-setup-open',eligible&&setupOpen);}
 cancelButton.onclick=e=>{e?.stopPropagation();cancelOpen=true;paintSetup();};
 cancelNo.onclick=e=>{e?.stopPropagation();cancelOpen=false;paintSetup();};
 cancelYes.onclick=e=>{e?.stopPropagation();if(!cancelOpen||!allow())return;state.reset();lastCount=-1;lastGhost=-1;cancelOpen=false;setupOpen=false;update();paintSetup();onCancelBuild();toast('🧊 내 이글루 건축을 취소했습니다.');};

 function closeSetup(){setupOpen=false;cancelOpen=false;paintSetup();}
 setupToggle.onclick=e=>{e?.stopPropagation();if(isInside||!allow())return;setupOpen=true;paintSetup();};
 setupClose.onclick=e=>{e?.stopPropagation();closeSetup();setupToggle.blur?.();};

 let occupiedPlots=new Set();
 function paintChoices(){plotValue.textContent=(plotIndex+1)+'번 자리';styleValue.textContent=styles[style].split(' · ')[0];}
 function selectPlot(i,remote=false){if(!plots[i]||state.count||state.carrying||(!remote&&(!allow()||occupiedPlots.has(i))))return false;if(i===plotIndex)return true;plotIndex=i;Object.assign(center,plots[i]);Object.assign(supply,{x:center.x-6,z:center.z+10});group.position.set(center.x,groundY(center.x,center.z),center.z);try{storage.setItem(PLOT_SAVE,String(i))}catch{}refreshPlots();lastCount=-1;update();onPlotChange(supply);paintChoices();return true;}
 function stepPlot(delta){for(let j=1;j<=plots.length;j++){const i=(plotIndex+delta*j+plots.length)%plots.length;if(!occupiedPlots.has(i)){selectPlot(i);break;}}}
 function listen(id,cb){const b=hud.querySelector(id);b.onclick=e=>{e?.stopPropagation();if(!setupOpen||!allow()||state.complete)return;cb();paintChoices();b.blur?.();};}
 listen('#igPlotPrev',()=>stepPlot(-1));listen('#igPlotNext',()=>stepPlot(1));
 listen('#igStylePrev',()=>changeStyle((style+styles.length-1)%styles.length));listen('#igStyleNext',()=>changeStyle((style+1)%styles.length));
 function markOccupied(occupied){occupiedPlots=new Set(occupied);}
 paintChoices();

 const decorToggle=hud.querySelector('#igDecorToggle'),decorClose=hud.querySelector('#igDecorClose'),buildInfo=hud.querySelector('.ig-build-info');
 let decorOpen=false;
 function paintPanel(){
  const inside=isInside&&state.complete;
  buildInfo.hidden=inside;decorToggle.hidden=!inside||decorOpen;decorPanel.hidden=!inside||!decorOpen;
  hud.classList.toggle('ig-interior',inside);hud.classList.toggle('ig-expanded',inside&&decorOpen);
  decorToggle.setAttribute('aria-expanded',String(inside&&decorOpen));
 }
 decorToggle.onclick=e=>{e?.stopPropagation();if(!isInside||!state.complete||!allow())return;decorOpen=true;applyDecor();paintPanel();};
 decorClose.onclick=e=>{e?.stopPropagation();decorOpen=false;paintPanel();decorToggle.blur?.();};

 for(const k of Object.keys(decorNames)){
  const b=hud.querySelector('[data-decor="'+k+'"]');decorButtons[k]=b;
  b.onclick=e=>{e?.stopPropagation();if(!state.complete||!isInside||!decorOpen||!allow())return;const choices=decorChoices[k].map((_,i)=>i).filter(i=>unlocks.has(k,i));if(choices.length<2){toast('🎁 선물 10개를 모아 꾸미기 아이템을 얻으세요');return;}if(decor.choose(k,choices[(choices.indexOf(decor.value[k])+1)%choices.length])){applyDecor();toast('🎨 '+decorNames[k]+' · '+decorChoices[k][decor.value[k]].name);}b.blur?.();};
 }
 applyDecor();
 let isInside=false,lastCount=-1,lastGhost=-1,lastText='',lastCarry=false,near=false;
 const action={id:'igloo-build',x:supply.x,z:supply.z,r:3.24,l:'🧊 벽돌 집기',f:()=>{
  if(!allow())return;
  if(isInside){isInside=false;decorOpen=false;restoreShell();paintPanel();exitView();toast('이글루 밖으로 나왔어요');return;}
  if(state.complete){if(Math.hypot(me.x-center.x,me.z-(center.z+7))>4)return;isInside=true;decorOpen=false;enterView();paintPanel();toast('🎨 꾸미기 버튼을 눌러 변경하세요');return;}
  if(state.carrying){if(state.place(me)){slideIglooWall(me,me.x,me.z,center,state.count);toast(state.complete?'🎉 이글루 완성! 입구에서 들어갈 수 있어요':'🧊 벽돌 '+state.count+'/'+SLOTS.length+' 설치');update();}else toast('반짝이는 설치 위치까지 이동해 주세요.');}
  else if(!state.carrying&&!canBuild()){toast('◌ 이글루 자리 연결 중이에요. 잠시 뒤 다시 눌러 주세요.');return;}
  else if(state.pick(me)){closeSetup();toast('벽돌을 들었어요. 금빛 표시까지 이동해 주세요.');update();}
 }};
 function update(){
  if(lastCount!==state.count){supplyGroup.visible=!state.complete;pieces.forEach((p,i)=>p.visible=i<state.count);updateStyleExtras(shellExtras,state.count,isInside);insideDecor.visible=state.complete;ownerSign.visible=state.complete;lastCount=state.count;}planGhost.visible=!state.count&&!state.carrying&&!isInside;
  const goal=state.goal||{x:center.x,z:center.z+7};
  action.x=isInside?center.x:goal.x;action.z=isInside?center.z:goal.z;action.r=isInside?5.2:state.complete?4:state.carrying?3.15:3.25;
  action.l=isInside?'🚪 이글루 밖으로':state.complete?'🏠 이글루 입장':state.carrying?'🧊 벽돌 쌓기':'🧊 벽돌 집기';
  guide.position.set(goal.x-center.x,.045,goal.z-center.z);podium.position.set(goal.x-center.x,.16,goal.z-center.z);
  guide.visible=!isInside;podium.visible=!isInside;
  const slot=SLOTS[state.count];ghost.visible=!!slot&&state.carrying;
  if(slot&&lastGhost!==slot.id){ghost.geometry.dispose();ghost.geometry=pieces[slot.id].geometry.clone();ghost.rotation.y=0;lastGhost=slot.id;}
 }
 // The room is seen as a local architectural cutaway. No brick is deleted;
 // outside the room all built geometry and the normal camera return immediately.
 function restoreShell(){pieces.forEach((p,i)=>p.visible=i<state.count);if(porch)porch.visible=true;ownerSign.visible=state.complete;updateStyleExtras(shellExtras,state.count);}
 function cutaway(yaw){
  for(let i=0;i<pieces.length;i++){
   const s=SLOTS[i],delta=Math.atan2(Math.sin(s.angle-yaw),Math.cos(s.angle-yaw));
   pieces[i].visible=i<state.count&&s.row<3&&Math.abs(delta)>1.48;
  }
  if(porch)porch.visible=false;ownerSign.visible=false;updateStyleExtras(shellExtras,state.count,true);
 }
 function clampMovement(p,oldX,oldZ){
  const dx=p.x-center.x,dz=p.z-center.z,d=Math.hypot(dx,dz);
  if(isInside){if(d>4.1){p.x=center.x+dx/d*4.1;p.z=center.z+dz/d*4.1;}return;}
  slideIglooWall(p,oldX,oldZ,center,state.count);
 }
 function step(dt,t){
  const inField=me.x>=villageBounds.minX&&me.x<=villageBounds.maxX&&me.z>=villageBounds.minZ&&me.z<=villageBounds.maxZ;near=enabled()&&(inField||Math.hypot(me.x-center.x,me.z-center.z)<32);group.visible=near||Math.hypot(me.x-center.x,me.z-center.z)<105;region.visible=enabled()&&Math.hypot(me.x-270,me.z-148)<150;paintOwner();if(isInside||!near||me.moving){setupOpen=false;cancelOpen=false;}paintSetup();styleCurrent.textContent=state.count||state.carrying?styles[style].split(' · ')[0]:'';
  if(isInside&&!near){isInside=false;decorOpen=false;restoreShell();exitView();}
  if(!near){hud.hidden=true;carry.visible=false;return;}
  update();hud.hidden=false;paintPanel();
  carry.visible=state.carrying&&!isInside;
  if(carry.visible){
   carry.position.set(me.x+Math.sin(me.ry)*1.0,me.y+1.48+Math.sin(t*5)*.06,me.z+Math.cos(me.ry)*1.0);carry.rotation.y=me.ry;
  }
  const dist=Math.hypot(me.x-action.x,me.z-action.z);
  const text=isInside?'꾸미기':state.complete?'완성 · 입구로':(state.carrying?'설치 위치':'벽돌 더미')+' · '+dist.toFixed(0)+'m';
  if(text!==lastText){instruction.textContent=text;lastText=text;}
  count.textContent=state.count+' / '+SLOTS.length;bar.style.width=(state.count/SLOTS.length*100)+'%';
 }
 update();
 return {action,state,decor,group,step,authChanged:applyDecor,clampMovement,center,supply,get plotIndex(){return plotIndex},get style(){return style},selectPlot,markOccupied,canGetDecor:()=>unlocks.available.length>0,boxGift:()=>{const p=unlocks.draw();if(p)applyDecor();return p},get inside(){return isInside},get carrying(){return state.carrying},leave(){setupOpen=false;if(isInside){isInside=false;decorOpen=false;restoreShell();paintPanel();exitView();}carry.visible=false;hud.hidden=true},camera(cam,cy){
  const aspect=Math.max(.35,cam.aspect||1),radius=Math.max(10.7,8.5/aspect),height=8.5+Math.max(0,radius-10.7)*.40;
  cutaway(cy);cam.position.set(center.x+Math.sin(cy)*radius,height,center.z+Math.cos(cy)*radius);cam.lookAt(center.x,.9,center.z);
 }};
}
