// The same painted medallion hangs on the gable and over the hearth.
export const themes = [
  {title:'별사탕 빵집', host:'파티시에 모카', actor:3, accent:0xcd4855, wall:0xf7cf9e, inlay:0x61b0a3,
   lines:['어서 와! 별사탕 빵이 막 나왔어.', '반죽이 부풀 때마다 별이 하나씩 더 생겨.', '진열대 맨 위 딸기 케이크는 눈꽃 정령 거야.', '코코아에 빵을 폭 찍어 먹는 게 내 비법이야.']},
  {title:'마음 우체국', host:'우체부 루루', actor:1, accent:0xbb426d, wall:0xffc8ca, inlay:0xec8f98,
   lines:['반가워! 오늘은 누구에게 편지를 쓸래?', '눈송이 우표는 살짝 눌러야 해. 손에 녹거든!', '주소 대신 그리운 사람 이름만 적어도 돼.', '저 빨간 우체통에 넣으면 내가 썰매로 배달할게.']},
  {title:'달빛 서재', host:'사서 소복', actor:2, accent:0x3c68ac, wall:0x708db9, inlay:0x75bfde,
   lines:['달빛 서재에 온 걸 환영해. 발소리도 살살!', '파란 책을 펼치면 파도 소리가 들려.', '책갈피를 잃어버려서 눈송이를 끼웠는데…', '아침에 보니 그 페이지만 촉촉해졌지 뭐야.']},
  {title:'봄빛 온실', host:'정원사 새봄', actor:0, accent:0x298464, wall:0xb6dbac, inlay:0x98c95b,
   lines:['잘 왔어! 오늘 첫 꽃이 피었거든.', '얘들은 목이 마르면 잎을 살짝 오므려.', '밤에는 달빛을 마시고, 낮에는 눈을 녹여 마셔.', '봄이 오면 이 꽃들을 광장에 옮겨 심으려고.']},
  {title:'별밤 놀이방', host:'놀이방지기 노엘', actor:3, accent:0x784483, wall:0xa58ab9, inlay:0xe29a58,
   lines:['어서 와! 오늘도 한 판 놀아 볼까?', '오른쪽 작은 탁자 옆에 서면 섯다를 할 수 있어.', '주사위에 별을 그려 뒀더니 밤마다 반짝여.', '저 트리 밑 선물은 열 때마다 다른 놀이가 나와!']}
];

const badges = new Map();
function medallion(T,i,ctex) {
  if(badges.has(i)) return badges.get(i);
  const tex=ctex(256,256,c=>{
    const disc=(x,y,r,color)=>{
      c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    };
    const shape=(points,fill)=>{
      c.fillStyle=fill;c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill();
    };
    const cream='#fff3cd', honey='#ffcc64', berry='#ef5363';
    const ink='#'+themes[i].accent.toString(16).padStart(6,'0');
    disc(128,128,127,'#693748');disc(128,128,120,honey);disc(128,128,113,ink);
    for(let j=0;j<32;j++)disc(128+102*Math.cos(j*Math.PI/16),128+102*Math.sin(j*Math.PI/16),3,cream);
    if(i===0){
      shape([[66,126],[190,126],[172,196],[84,196]],honey);
      for(let k=-2;k<=2;k++)shape([[124+k*19,136],[132+k*19,136],[132+k*15,189],[124+k*15,189]],'#c76c40');
      for(const [x,y,r] of [[86,116,24],[170,116,24],[110,92,24],[146,92,24],[128,115,31]])disc(x,y,r,cream);
      disc(128,64,17,berry);disc(123,58,5,'#ffe9df');
    }else if(i===1){
      c.fillStyle=cream;c.fillRect(56,84,144,96);
      shape([[56,85],[200,85],[128,151]],'#eb9d7c');
      shape([[56,85],[200,85],[128,137]],'#fffaff');
      disc(116,131,15,berry);disc(140,131,15,berry);
      shape([[102,136],[154,136],[128,161]],berry);
    }else if(i===2){
      disc(122,90,40,honey);disc(141,74,38,ink);
      for(const s of [-1,1])shape([[128+s*4,154],[128+s*29,137],[128+s*70,130],[128+s*70,175],[128+s*28,183],[128+s*4,196]],cream);
      shape([[172,73],[177,95],[195,99],[177,104],[172,123],[167,104],[149,99],[167,95]],cream);
    }else if(i===3){
      c.fillStyle='#bce897';c.fillRect(123,125,10,74);
      shape([[128,193],[86,182],[63,146],[104,154]],'#bce897');
      shape([[128,193],[170,182],[193,146],[152,154]],'#bce897');
      for(let k=0;k<6;k++)disc(128+34*Math.sin(k*Math.PI/3),98+34*Math.cos(k*Math.PI/3),24,cream);
      disc(128,98,24,honey);
    }else{
      c.translate(128,128);c.rotate(-.23);c.fillStyle=cream;c.beginPath();c.roundRect(-61,-61,122,122,20);c.fill();
      for(const n of [-1,1])for(const m of [-1,1])disc(n*35,m*35,11,ink);
      disc(0,0,13,berry);
    }
  });
  const mat=new T.MeshBasicMaterial({map:tex,alphaTest:.5});
  badges.set(i,mat);return mat;
}

export function facade(T,group,i,ctex){
  const th=themes[i], panel=new T.Mesh(new T.PlaneGeometry(2.05,2.05),medallion(T,i,ctex));
  panel.position.set(0,10.55,6.69);group.add(panel);
  const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,7);
  const paint=c=>new T.MeshStandardMaterial({color:c,roughness:.78,metalness:.05});
  const accent=paint(th.accent), trim=paint(th.inlay), ivory=paint(0xffefd0), gold=paint(0xffc358);
  function prop(geo,m,x,y,z,w,h,d){
    const obj=new T.Mesh(geo,m);obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.castShadow=true;obj.receiveShadow=true;group.add(obj);return obj;
  }
  for(const side of [-1,1]){
    const x=side*4.94;
    // Window awnings, postal shutters, reading lamps, flower boxes and game pennants.
    if(i===0){
      for(let k=-3;k<=3;k++){
        const m=k%2?accent:ivory, X=x+k*.57;
        prop(cube,m,X,6.39,6.42,.575,.12,1.56).rotation.x=.32;
        prop(ball,m,X,6.09,7.14,.286,.29,.089);
      }
    }else if(i===1){
      for(let k=0;k<7;k++)prop(cube,k%2?ivory:accent,x+side*1.38,3.06+k*.53,5.9,.53,.52,.27).rotation.z=.22;
      prop(cube,accent,x,1.4,6.86,1.45,2.61,1.14);
      prop(ball,accent,x,2.67,6.86,.76,.56,.60);
      prop(cube,gold,x,2.26,7.47,1.22,.24,.10);
      prop(cube,ivory,x,1.35,7.47,.81,.53,.08);
    }else if(i===2){
      for(const a of [-1,1])prop(cube,accent,x+a*1.14,4.3,6.3,.41,3.44,.2);
      prop(cube,trim,x,6.12,6.42,2.7,.23,.63);
      for(let k=-1;k<=1;k++)prop(ball,gold,x+k*.67,6.52,6.5,.10,.10,.1);
    }else if(i===3){
      prop(cube,accent,x,2.54,6.28,3.2,.57,.89);
      for(let k=0;k<7;k++){
        const X=x-1.32+k*.44;
        prop(ball,trim,X,3.01,6.63,.24,.37,.21).rotation.z=(k%3-1)*.62;
        prop(ball,k%2?ivory:gold,X,3.33+.18*Math.sin(k*3.5),6.64,.21,.19,.19);
      }
    }else{
      for(let k=-2;k<=2;k++){
        const X=x+k*.62;
        prop(cube,k%2?accent:trim,X,6.01+.1*Math.abs(k),6.27,.51,.51,.12).rotation.z=Math.PI/4;
        prop(ball,ivory,X,6.01+.1*Math.abs(k),6.36,.09,.09,.08);
      }
    }
  }
}

// Use the room's existing instance batches for the furnishings and small props.
export function furnish(T,i,ctex,{box,ball,lay,hue,cube,oak,ash,gold,paper,disk,leg,unitPlane,torus,glowAt}){
  const th=themes[i],color=c=>hue(c,0x241417),paint=color(th.accent),trim=color(th.inlay);
  const cherry=color(0xc32d4c),ink=color(0x39243e),cream=color(0xfff2cc);
  const colors=[cherry,trim,gold,color(0x65afb5),color(0x88468b),paper];
  const badge=medallion(T,i,ctex);
  lay(unitPlane,badge,0,5.5,-8.12,2.14,2.14,1);
  // Painted dados and wallpaper, with a brass line at the chair rail.
  for(const side of [-1,1]){
    box(paint,side*10.52,1.19,0,.11,1.97,19);
    box(gold,side*10.44,2.24,0,.16,.09,19);
    for(let j=0;j<18;j++){
      box(trim,side*10.45,1.19,j-8.5,.1,1.78,.09);
      box(trim,side*10.71,4.53,j-8.5,.09,4.3,.12);
    }
    for(let j=0;j<3;j++){
      const z=1.48-j*1.38;
      box(ash,side*10.51,4.53,z,.22,1.95,1.21);
      box(paper,side*10.38,4.53,z,.07,1.73,1.02);
      lay(unitPlane,badge,side*10.33,4.53,z,.88,.88,1,0,-side*Math.PI/2);
    }
  }
  // Reading lamp and stacked books next to the couch.
  const lampX=9.3;
  lay(disk,ash,lampX,.12,-3.65,.59,.24,.59);
  lay(disk,gold,lampX,2,-3.65,.066,4,.066);
  lay(leg,paint,lampX,4.03,-3.65,.81,1.03,.81);
  lay(disk,gold,lampX,3.52,-3.65,.84,.1,.84);
  glowAt(0xffbf79,lampX,3.4,-3.65,2.7,.48);

  const x=-5.5,z=-4.5;
  const shelf=(y,width=5)=>box(oak,x,y,z,width,.17,1.86);
  const counter=()=>{
    box(paint,x,.89,z,4.86,1.74,1.68);
    for(let k=-2;k<=2;k++)box(trim,x+k*.94,.92,z+.86,.84,1.37,.06);
    for(const y of [.21,1.59])box(gold,x,y,z+.91,4.84,.073,.06);
    shelf(1.8,5.26);
  };
  if(i===0){
    // Bakery stall with a scalloped canvas awning, frosted layer cakes and buns.
    counter();
    for(const side of [-1,1])lay(leg,paint,x+side*2.35,3.07,z,.112,3,.112);
    for(let k=-4;k<=4;k++){
      const m=k%2?paint:cream;
      lay(cube,m,x+k*.607,4.75,z,.61,.12,2.55,.24);
      ball(m,x+k*.607,4.38,z+1.21,.308,.33,.105);
    }
    for(let k=-1;k<=1;k++){
      const X=x+1.57*k,base=2.03+(k===0?.25:0);
      lay(disk,gold,X,1.98,z,.16,.2,.16);
      lay(disk,paper,X,base,z,.75,.1,.75);
      for(let q=0;q<(k===0?2:1);q++){
        const r=.636-q*.2,y=base+.24+q*.48;
        lay(disk,k<0?ash:k?trim:cherry,X,y,z,r,.39,r);
        lay(disk,cream,X,y+.22,z,r+.012,.1,r+.012);
        for(let b=0;b<8;b++){
          const a=b*Math.PI/4;
          ball(b%2?cherry:paper,X+Math.sin(a)*r*.76,y+.34,z+Math.cos(a)*r*.76,.108,.145,.108);
        }
      }
    }
    for(let k=-2;k<=2;k++){
      const X=x+k*.79;
      ball(oak,X,2,z+.65,.33,.17,.205);
      for(let j=-1;j<=1;j++)ball(cream,X+j*.119,2.093,z+.74,.037,.074,.091,-.28);
    }
  }
  if(i===1||i===2){
    // Sorting wall with wax-sealed envelopes, or a floor-to-ceiling library.
    const post=i===1;
    box(ash,x,2.82,z-.68,4.96,5.44,.2);
    for(let j=0;j<=4;j++){
      const y=.26+j*1.34;
      shelf(y,j===4?5.46:5.04);
      if(j===4)break;
      if(post){
        for(let k=-2;k<=2;k++){
          const X=x+k*.94;
          box(paint,X,y+.38,z+.55,.917,.59,.32);
          box(gold,X,y+.39,z+.74,.49,.23,.065);
          box(paper,X,y+.39,z+.78,.37,.118,.04);
          if((j+k)%3!==0){
            box(cream,X,y+.82,z+.25,.789,.56,.113,k*.09);
            ball(cherry,X,y+.84,z+.333,.105,.105,.04);
          }
        }
      }else{
        for(let k=0;k<15;k++){
          const h=.67+.435*Math.abs(Math.sin(j*4+k*5.69)),X=x+(k-7)*.296;
          box(colors[(k*7+j)%6],X,y+.086+h/2,z,.27,h,.95);
          for(const offset of [.21,h-.066])box(gold,X,y+offset,z+.485,.252,.046,.027);
        }
      }
    }
    for(let k=0;k<=(post?5:2);k++)box(oak,x-2.37+k*4.74/(post?5:2),2.93,z,.106,5.4,1.64);
    if(post){
      const X=x-1.96,Z=z+1.9;
      lay(disk,cherry,X,1.36,Z,.827,2.5,.827);
      ball(cherry,X,2.58,Z,.88,.58,.88);
      for(const y of [.22,2.55])lay(disk,gold,X,y,Z,.91,.145,.91);
      box(ink,X,2.11,Z+.802,1.03,.24,.15);
      box(cream,X,1.35,Z+.821,.801,.53,.15);
      ball(cherry,X,1.35,Z+.93,.132,.13,.065);
    }else{
      const X=x-1.77,Z=z+2.2;
      lay(disk,ash,X,.13,Z,.83,.253,.83);
      lay(leg,gold,X,.91,Z,.155,1.68,.155);
      lay(torus,gold,X,2.04,Z,1.04,1.04,.36,0,.52,.33);
      ball(paint,X,2.04,Z,.96,.96,.96);
      for(let q=0;q<6;q++){
        const a=q*2.39;
        ball(trim,X+.77*Math.cos(a),2.04+.54*Math.sin(a*2),Z+.77*Math.sin(a),.24,.35,.22,a);
      }
    }
  }
  if(i===3){
    // Two tiers of terracotta pots, individual stems, leaves and daisy heads.
    for(const s of [-1,1])for(const d of [-1,1])box(paint,x+s*2.3,1.9,z+d*.73,.14,3.8,.14);
    for(let j=0;j<2;j++){
      const y=.77+j*2.37;
      shelf(y,5.13);
      for(let k=-2;k<=2;k++){
        const X=x+k*.988,Z=z+.25*Math.cos(k*4);
        lay(leg,j?paper:color(0xc86c4c),X,y+.38,Z,.409,.56,.409,Math.PI);
        lay(disk,gold,X,y+.651,Z,.425,.09,.425);
        const h=.78+.35*Math.sin(k*1.73+j);
        lay(disk,paint,X,y+.65+h*.5,Z,.044,h,.044);
        for(const s of [-1,1])ball(trim,X+s*.18,y+.88,Z,.14,.36,.13,-s*.77);
        for(let q=0;q<6;q++){
          const a=q*Math.PI/3;
          ball(colors[(k+2+j*3)%6],X+.244*Math.cos(a),y+.68+h+.244*Math.sin(a),Z,.18,.183,.11);
        }
        ball(gold,X,y+.68+h,Z+.115,.163,.163,.113);
      }
    }
  }
  if(i===4){
    // Oversized dice and a little wooden train beside the original game table.
    for(const [X,Y] of [[-6.53,.85],[-4.67,.85],[-5.57,2.55]]){
      box(Y>1?trim:paint,X,Y,-3,1.68,1.68,1.68);
      for(const a of [-1,1])for(const b of [-1,1])ball(cream,X+a*.45,Y+b*.45,-2.151,.157,.157,.047);
      if(X<-5)ball(cream,X,Y,-2.151,.157,.157,.047);
    }
    for(let k=0;k<3;k++){
      const X=-7.43+1.86*k;
      box(colors[k],X,.83,-1.25,1.73,.75,1.22);
      if(k===2){
        box(gold,X-.5,1.62,-1.25,.66,.9,1.01);
        lay(leg,ink,X+.43,1.59,-1.25,.23,.87,.23,Math.PI);
      }
      for(const a of [-1,1]){
        lay(disk,ink,X+a*.5,.39,-.6,.36,.16,.36,Math.PI/2);
        lay(disk,gold,X+a*.5,.39,-.49,.196,.12,.196,Math.PI/2);
      }
    }
  }
}
