// All models share their geometry and materials, including the fitting-room miniature.
export function snowModels({T,add,mat,mb,signTag,gl,winterLights}){
 const sphere=new T.SphereGeometry(1,24,16), bead=new T.SphereGeometry(1,10,7);
 const cube=new T.BoxGeometry(), disk=new T.CylinderGeometry(1,1,1,32);
 const cone=new T.ConeGeometry(1,1,16),gem=new T.OctahedronGeometry(1);
 const snow=mat(0xf6fbff,{emissive:0x424359}),ice=mat(0xaddaf6,{emissive:0x293867});
 const coal=mat(0x26213a),pink=mb(0xff9c9f),wood=mat(0x944736),cream=mb(0xfff2c4);
 const gold=mb(0xffc549),red=mat(0xe93e48),fir=mat(0x1f736d),mint=mb(0x8bffdf);
 const blue=mat(0x2362bc),purple=mat(0x903bd7),candy=mat(0xf25798),glass=mb(0x60dcff);
 // Original achievement accessories: reusable textures and low-poly geometry.
 const awardLabel=(w,h,paint)=>{
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d');paint(c,w,h);
  const tex=new T.CanvasTexture(canvas);tex.encoding=T.sRGBEncoding;tex.anisotropy=4;
  return new T.MeshBasicMaterial({map:tex});
 };
 const certArt=awardLabel(512,360,(c,w,h)=>{
  c.fillStyle='#fff4d6';c.fillRect(0,0,w,h);c.strokeStyle='#ae7a28';c.lineWidth=9;c.strokeRect(16,16,w-32,h-32);
  c.strokeStyle='#efcb76';c.lineWidth=3;c.strokeRect(30,30,w-60,h-60);
  c.textAlign='center';c.fillStyle='#66422a';c.font='bold 68px sans-serif';c.fillText('합격증',256,120);
  c.font='bold 24px sans-serif';c.fillText('축하합니다!',256,170);
  c.strokeStyle='#c7a878';c.lineWidth=4;for(let i=0;i<3;i++){c.beginPath();c.moveTo(112,208+i*23);c.lineTo(388,208+i*23);c.stroke()}
  c.fillStyle='#b92d3e';c.beginPath();c.arc(414,277,33,0,Math.PI*2);c.fill();
  c.strokeStyle='#f8d7b0';c.lineWidth=3;c.beginPath();c.arc(414,277,25,0,Math.PI*2);c.stroke();c.fillStyle='#fff2ce';c.font='bold 26px sans-serif';c.fillText('祝',414,286);
 });
 const badgeArt=awardLabel(256,256,(c,w,h)=>{
  const g=c.createRadialGradient(91,64,4,128,128,126);g.addColorStop(0,'#fff6c4');g.addColorStop(.75,'#ffd46b');g.addColorStop(1,'#c18027');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.strokeStyle='#a56b22';c.lineWidth=7;c.beginPath();c.arc(128,128,108,0,Math.PI*2);c.stroke();
  c.fillStyle='#a56b22';c.textAlign='center';c.font='bold 67px sans-serif';c.fillText('수석',128,150);
  c.font='bold 25px sans-serif';c.fillText('★',128,61);c.fillText('★',128,191);
 });
 const certPlane=new T.PlaneGeometry(1,1),badgePlane=new T.CircleGeometry(1,40);
 const halo=new T.TorusGeometry(.86,.205,10,32),hoop=new T.TorusGeometry(1,.035,6,40);
 const path=new T.Shape();
 for(let i=0;i<10;i++){
  const a=Math.PI*i/5,r=i%2?.47:1;
  const x=Math.sin(a)*r,y=Math.cos(a)*r;
  if(i)path.lineTo(x,y);else path.moveTo(x,y);
 }
 path.closePath();
 const star=new T.ExtrudeGeometry(path,{depth:.18,bevelSize:.055,bevelThickness:.06,bevelSegments:1});
 const group=(parent,x=0,y=0,z=0)=>{
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
 };
 function part(parent,geo,m,x,y,z,w,h=w,d=w){
  const o=add(parent,geo,m,x,y,z);o.scale.set(w,h,d);return o;
 }
 function glow(parent,x,y,z,s){
  const o=gl(0xffbb62,s,.58);o.position.set(x,y,z);parent.add(o);
 }
 const radii=[1.65,1.26,1],heights=[1.94,4.26,6.08];
 function sculpture(parent){
  const body=group(parent);
  const layers=radii.map((r,i)=>part(body,sphere,snow,0,heights[i],0,r));
  const face=group(body);
  for(const s of [-1,1]){
   part(face,bead,coal,s*.36,6.22,.92,.106,.128,.084);
   part(face,bead,cream,s*.36-.025,6.26,1,.027);
   part(face,bead,pink,s*.58,5.98,.8,.159,.086,.045).rotation.y=s*.61;
   part(face,disk,wood,s*1.64,4.48,0,.079,1.85,.079).rotation.z=-s*1.03;
   part(face,disk,wood,s*2.02,4.91,0,.054,.58,.054).rotation.z=-s*.25;
  }
  part(face,cone,mb(0xff8636),0,6.04,1.26,.136,.74,.136).rotation.x=1.47;
  for(let i=-2;i<=2;i++)part(face,bead,coal,i*.137,5.76+i*i*.033,.958,.044);
  const hats=[],scarves=[],buttons=[];
  for(let r=0;r<4;r++){
   const hat=group(face),scarf=group(face),button=group(face);
   hats.push(hat);scarves.push(scarf);buttons.push(button);
   const fabric=[fir,blue,candy,gold][r];
   part(scarf,halo,fabric,0,5.24,0,1).rotation.x=Math.PI/2;
   if(r<2){
    const tail=group(scarf,.55,4.65,1.15);tail.rotation.z=.17;tail.rotation.x=-.2;
    part(tail,cube,fabric,0,0,0,.42,1.34,.16);
    for(let j=0;j<(r?3:1);j++)part(tail,cube,r?glass:cream,0,-.51+j*.17,.01,.43,.084,.17);
   }else{
    for(const s of [-1,1]){
     part(scarf,cone,fabric,s*.36,5.19,1.11,.36,.67,.36).rotation.z=s*Math.PI/2;
     part(scarf,cube,fabric,s*.28,4.8,1.28,.2,.76,.085).rotation.z=s*.53;
    }
    part(scarf,r===3?star:bead,r===3?cream:red,0,5.19,1.36,.24);
   }
   for(const y of [3.69,4.2,4.71]){
    const z=Math.sqrt(1.26**2-(y-4.26)**2);
    part(button,[bead,gem,gem,star][r],[coal,glass,purple,gold][r],0,y,z,.158);
    if(r===2)part(button,bead,cream,-.035,y+.035,z+.117,.029);
   }
  }
  part(hats[0],sphere,red,0,6.76,0,.84,.78,.84);
  part(hats[0],halo,snow,0,6.73,0,.9).rotation.x=Math.PI/2;
  part(hats[0],sphere,snow,0,7.59,0,.24);
  part(hats[1],disk,blue,0,7.22,0,.74,1,.74);
  part(hats[1],disk,coal,0,6.76,0,1.12,.17,1.12);
  part(hats[1],disk,glass,0,6.99,0,.76,.21,.76);
  part(hats[2],disk,purple,0,6.77,0,1.22,.14,1.22);
  part(hats[2],cone,purple,-.1,7.53,0,.9,1.68,.9).rotation.z=.16;
  for(const [x,y,z,r] of [[-.24,8.29,0,.24],[.18,7.22,.58,.2],[-.44,7.55,.34,.13]])part(hats[2],star,gold,x,y,z,r);
  part(hats[3],disk,gold,0,6.99,0,.84,.51,.84);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,u=Math.sin(a),v=Math.cos(a);
   part(hats[3],cone,gold,.62*u,7.49,.62*v,.303,.74,.303);
   part(hats[3],bead,cream,.62*u,7.86,.62*v,.089);
   part(hats[3],gem,i%2?glass:red,.84*u,7.01,.84*v,.152);
  }
  part(hats[3],star,cream,0,7.77,.73,.29);
  // Two independent decorations, so the certificate, medal and existing buttons coexist.
  const certificate=group(face,2.35,5.23,.26);certificate.name='award-certificate';
  certificate.rotation.z=.12;certificate.rotation.y=-.12;
  part(certificate,cube,wood,0,-.34,0,.085,.78,.085);
  part(certificate,cube,gold,0,.18,.018,1.72,1.20,.105);
  part(certificate,certPlane,certArt,0,.18,.077,1.63,1.11,1);
  const badge=group(face,-.66,4.40,1.10);badge.name='award-medal';badge.rotation.y=-.35;badge.rotation.x=-.10;
  for(const [side,color] of [[-1,red],[1,blue]]){
   const ribbon=part(badge,cube,color,side*.14,-.36,0,.18,.55,.075);ribbon.rotation.z=side*.20;
  }
  part(badge,disk,wood,0,0,.015,.445,.12,.445).rotation.x=Math.PI/2;
  part(badge,disk,gold,0,0,.081,.418,.135,.418).rotation.x=Math.PI/2;
  part(badge,badgePlane,badgeArt,0,0,.155,.367,.367,1);
  const sparkle=group(face);
  for(const s of [-1,1]){
   part(sparkle,star,gold,s*1.59,6.38+s*.46,.3,.2);
   part(sparkle,star,cream,s*1.93,6.09+s*.46,.3,.11);
  }
  function dress(stage,wear){
   layers.forEach((o,i)=>o.visible=i<stage);
   face.visible=stage===3;
   [hats,scarves,buttons].forEach((row,j)=>row.forEach((g,r)=>g.visible=wear[j]===4*j+r));
   sparkle.visible=wear.slice(0,3).some(id=>id>=0&&id%4===3);
   const awards=Number.isInteger(wear[3])?wear[3]&3:0;
   certificate.visible=!!(awards&1);badge.visible=!!(awards&2);
  }
  return {body,layers,dress,sparkle};
 }
 const blank=new T.Group();
 part(blank,sphere,snow,0,0,0,1);
 for(let i=0;i<11;i++){
  const a=i*2.4,u=(i-5)/6,v=Math.sqrt(1-u*u);
  part(blank,bead,i%3?ice:snow,u*.94,.94*v*Math.sin(a),.94*v*Math.cos(a),.125);
 }
 function workshop(root,radius,offsetX,platform){
  const props=group(root),parcels=[];
  const sign=signTag('눈사람 공방',{reach:76,h:1.54,width:7.65});
  sign.position.set(0,8.94,-9);root.add(sign);
  part(platform,disk,ice,0,.019,0,3.21,.28,3.21);
  part(platform,disk,snow,0,.26,0,3.09,.29,3.09);
  part(platform,hoop,cream,0,.19,0,3.14).rotation.x=Math.PI/2;
  for(let i=0;i<18;i++){
   const a=i*Math.PI/9;
   part(platform,bead,i%2?gold:cream,2.94*Math.sin(a),.426,0+2.94*Math.cos(a),.092);
  }
  const lights=[cream,mint,gold,pink];
  const points=[];
  for(let i=0;i<=36;i++){
   const x=i*.8-14.4,y=8.8-1.8*Math.abs(Math.cos(i*Math.PI/12));
   points.push(new T.Vector3(x,y,-9));
   part(props,bead,lights[i%4],x,y-.19,-9,.146,.2,.146);
   if(i%4===0)glow(root,x,y-.19,-9,1.8);
  }
  add(props,new T.TubeGeometry(new T.CatmullRomCurve3(points),64,.044,5,false),wood);
  for(const side of [-1,1]){
   for(const x of [5.9,14.4]){
    part(props,disk,red,side*x,4.51,-9,.2,9,.2);
    for(let i=0;i<10;i++)part(props,disk,snow,side*x,i*.9+.54,-9,.207,.4,.207);
    part(props,star,gold,side*x,9.34,-9,.64);
    glow(root,side*x,9.4,-9,3.4);
   }
   for(const [u,z,s] of [[9.5,-10,1],[12,-7,.67]]){
    const pine=group(props,u*side,0,z);pine.scale.setScalar(s);
    part(pine,disk,wood,0,1,0,.38,2,.38);
    for(let j=0;j<3;j++){
     const r=2.8-j*.55;
     part(pine,cone,fir,0,3.46+j*1.91,0,r,4.9,r);
     part(pine,cone,snow,0,3.98+j*1.91,0,r*.97,4.33,r*.97);
     for(let i=0;i<7;i++){
      const a=(i-3)*.48;
      part(pine,bead,lights[(i+j)%4],(r-.21)*Math.sin(a),1.45+j*1.91,(r-.21)*Math.cos(a),.129);
     }
    }
    part(pine,star,gold,0,9.94,0,.57);
   }
   const gifts=group(root,side*10.4,0,-5.4);parcels.push(gifts);
   for(const [x,z,w,m] of [[9,-5,1.2,red],[10.4,-5.4,1.65,fir],[11.7,-4.8,.96,blue]]){
    const parcel=group(gifts,side*(x-10.4),0,z+5.4);parcel.rotation.y=side*.31;
    part(parcel,cube,m,0,w*.46,0,w,w*.92,w);
    part(parcel,cube,m,0,w*.92,0,w*1.08,w*.21,w*1.08);
    part(parcel,cube,gold,0,w*.52,0,w*.2,w*1.05,w*1.09);
    part(parcel,cube,gold,0,w*.52,0,w*1.09,w*1.05,w*.2);
    for(const s of [-1,1])part(parcel,bead,gold,s*w*.18,w*1.13,0,w*.24,w*.126,w*.1).rotation.z=s*.45;
   }
  }
  add(props,new T.TorusGeometry(radius,.078,6,96),mb(0x9eeaff),offsetX,.13,0).rotation.x=Math.PI/2;
  for(let i=0;i<28;i++){
   const a=(i+.5)*2*Math.PI/28,x=offsetX+radius*Math.sin(a),z=radius*Math.cos(a);
   part(props,disk,wood,x,.52,z,.16,1,.16);
   part(props,sphere,cream,x,1.14,z,.27);
   part(props,disk,red,x,.84,z,.24,.16,.24);
   glow(root,x,1.18,z,2.28);
  }
  winterLights?.batchStatic(props);
  for(const gifts of parcels)winterLights?.batchStatic(gifts);
  return parcels;
 }
 return {sculpture,workshop,group,radii,heights,ball:()=>blank.clone()};
}
