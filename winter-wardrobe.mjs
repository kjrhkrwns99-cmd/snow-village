// Geometry is built lazily once per character and item. Only the joints and
// their transforms are personal. Item numbers match the saved reward catalog.
const gold=0xffbd42, gleam=0xffec96, pearl=0xfff8eb, silver=0xcadffd;
const ice=0x91ebff, blue=0x3673c7, navy=0x213969, pine=0x16605a, sea=0x16c1bc;
const wine=0xa51941, red=0xe43846, rose=0xff788a, plum=0x5e2662;
const sides=[-1,1], pi=Math.PI, tau=2*pi;

export function makeWardrobe(T,kit){
  const {joint,part,oval,rim,lathe,sweep,star,bow,fluff,finish}=kit;
  const items=new Map();
  const crystal=new T.OctahedronGeometry(), diamond=new T.OctahedronGeometry(1,1);
  function gem(g,c,x,y,z,w,h=w,d=w,angle=0){
    part(g,crystal,c,x,y,z,w,h,d,angle);
  }
  function cord(g,c,points,r=.015){
    sweep(g,c,points,[r,r],1,Math.max(3,points.length*3));
  }
  function flower(g,x,y,z,r,c=pearl){
    for(let j=0;j<6;j++){
      const a=j*pi/3;
      gem(g,c,x+Math.sin(a)*r*.54,y+Math.cos(a)*r*.54,z,r*.17,r*.55,.023,-a);
    }
    oval(g,gold,x,y,z,.29*r,.29*r,.034);
  }
  function fish(g,x,y,z,c,s=1,angle=0){
    // A pair of fins, forked tail, silver belly and glass eye.
    const point=(u,v)=>[x+s*(u*Math.cos(angle)-v*Math.sin(angle)),y+s*(v*Math.cos(angle)+u*Math.sin(angle))];
    oval(g,c,x,y,z,.144*s,.083*s,.049*s,angle);
    for(const side of sides){
      gem(g,c,...point(-.148,.035*side),z,.081*s,.043*s,.032*s,angle-side*.52);
    }
    oval(g,pearl,...point(.025,-.036),z+.021*s,.105*s,.042*s,.021*s,angle);
    gem(g,ice,...point(-.016,.008),z+.054*s,.055*s,.028*s,.014*s,angle+.32);
    oval(g,navy,...point(.087,.021),z+.041*s,.016*s);
  }

  function cap(g,f,kind,fishHat){
    const h=f.h, r=f.hr*(kind===3?1.095:1.066), d=f.hz;
    const hat=joint(g,'knit',0,h-.051,-.054);
    hat.rotation.z=fishHat?.09:-.087;
    if(fishHat){
      lathe(hat,blue,[[.001,.0],[r,.0],[r,.19],[r*.89,.346],[r*.68,.491],[r*.39,.57],[.001,.602]],d);
      rim(hat,navy,.014,r,.086,d);
      rim(hat,ice,.098,r,.062,d);
      rim(hat,silver,.225,r*.97,.023,d);
      oval(hat,pearl,.012,.658,.012,.16);
      for(const side of sides){
        oval(hat,blue,side*r*.973,-.08,0,.113,.233,.181);
        oval(hat,ice,side*(r+.06),-.163,0,.092,.138,.136);
      }
      fish(hat,0,.101,r*d+.081,0x82dcff,1.34,.08);
    }else{
      const profile=[[.001,.013],[r,.015],[r*1.01,.165],[r*.9,.332],[r*.73,.493],
        [r*.53,.614],[r*.35,.698],[r*.17,.753],[.002,.772]];
      const geo=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),36);
      const a=geo.attributes.position;
      for(let i=0;i<a.count;i++){
        const u=a.getY(i)/.772;
        a.setXYZ(i,a.getX(i)-.52*u*u,a.getY(i)-.11*u*u,a.getZ(i)*d+.12*u);
      }
      geo.computeVertexNormals();part(hat,geo,red);
      oval(hat,pearl,-.557,.671,.141,.178);
      fluff(hat,.018,r,.116,d);
      rim(hat,wine,.176,r,.034,d);
      rim(hat,gleam,.204,r*.984,.016,d);
      bow(hat,.34,.092,r*d+.022,.155,pine);
      star(hat,.34,.086,r*d+.111,.075);
    }
    for(let j=0;j<20;j++){
      const a=tau*j/20;
      const radius=r*(fishHat?.935:.951),tall=j%2===0;
      gem(hat,tall?pearl:fishHat?ice:gold,radius*Math.sin(a)-(fishHat?0:.063),.27,
        radius*d*Math.cos(a)+(fishHat?0:.043),.039,tall?.072:.039,.036);
    }
  }

  function scarf(g,f,kind,fishScarf){
    const band=fishScarf?navy:wine, stripe=fishScarf?sea:red, trim=fishScarf?ice:gleam;
    const x=kind===2?.31:.186, z=f.rz+.099;
    rim(g,band,f.ny-.048,f.rx,.12,f.rz/f.rx);
    rim(g,stripe,f.ny+.033,f.rx+.011,.113,f.rz/f.rx);
    rim(g,trim,f.ny-.061,f.rx+.118,.014,f.rz/f.rx);
    for(const s of sides){
      const len=f.drop*(s===1?1.18:.896);
      const end=joint(g,'tassel'+s,x+.026*s,f.ny-.059,z+(s===1?.034:0));
      end.rotation.set(kind===2?-.315:-.161,0,s*(kind===1?.31:.35));
      const w=kind===2?.127:.095;
      lathe(end,band,[[.001,-len],[w,-len],[w,.017],[.001,.028]],.46);
      for(const [l,m] of [[.27,stripe],[.48,stripe],[.72,trim],[.85,stripe]]){
        lathe(end,m,[[w+.003,-len*l],[w+.003,-len*(l-.064)]],.48);
      }
      for(let j=-2;j<=2;j++)oval(end,j%2?stripe:trim,j*w*.335,-len-.032,0,.016,.065,.018);
    }
    oval(g,stripe,x,f.ny-.068,z+.029,.167,.137,.111);
    if(fishScarf)fish(g,x,f.ny-.051,z+.148,ice,.813,.23);
    else flower(g,x,f.ny-.055,z+.148,.105);
  }

  function crown(g,f,id){
    const frost=id===2, sun=id===10, dragon=id===18, fishing=id===14||id===16;
    const cool=frost||dragon||id===14, frame=cool?silver:gold;
    const jewel=frost?ice:dragon?0x39cbfc:id===14?ice:id===16?gleam:sun?red:0x41ddbb;
    const velour=dragon?navy:frost?blue:id===14?0x3a83b7:id===16?0xd96a31:sun?wine:plum;
    const r=f.hr*1.013,h=f.h+.055,d=f.hz;
    const band=joint(g,'diadem',0,h,-.041);
    lathe(band,velour,[[r-.1,-.068],[r,-.062],[r+.012,.028],[r,.132],[r-.051,.136]],d);
    rim(band,frame,-.058,r,.047,d);rim(band,frame,.131,r,.026,d);
    const n=sun?14:10;
    for(let i=0;i<n;i++){
      const a=i*tau/n,x=Math.sin(a)*r,z=Math.cos(a)*r*d;
      const high=i%2===0;
      const size=(high?.215:.142)*(sun?1.38:fishing?.73:1);
      gem(band,frame,x,.142+size*.41,z,.116,size,.108,-.14*Math.sin(a));
      oval(band,high?jewel:pearl,x,.142+size*1.38,z,.046);
      const b=a+pi/n;
      oval(band,high?pearl:jewel,(r+.008)*Math.sin(b),.039,(r+.008)*d*Math.cos(b),.037);
    }
    const z=r*d;
    if(dragon){
      for(const s of sides){
        sweep(band,ice,[[s*r*.78,.002,z*.61],[s*(r+.011),.231,z*.52],[s*(r+.18),.47,.106],
          [s*(r+.135),.727,.03]],[.12,.102,.071,.002]);
        for(let j=0;j<3;j++)gem(band,j%2?ice:blue,s*(.31+j*.125),.217+j*.058,z+.018-j*.054,.093,.209,.09,-s*.57);
      }
      gem(band,navy,0,.237,z+.124,.183,.32,.093);
      gem(band,ice,0,.281,z+.197,.111,.226,.046);
    }else if(fishing){
      oval(band,frame,0,.156,z+.142,.251,.189,.058);
      oval(band,velour,0,.156,z+.179,.224,.158,.051);
      fish(band,.016,.156,z+.237,jewel,1.07,.16);
      for(const s of sides){
        for(let j=0;j<3;j++)gem(band,j===1?jewel:frame,s*(.285+j*.077),.171+j*.027,z+.054-j*.039,.063,.18,.048,-s*.64);
      }
    }else if(frost){
      flower(band,0,.27,z+.136,.227);
      for(const s of sides)gem(band,ice,s*.24,.174,z+.116,.06,.132,.039,-s*.38);
    }else if(sun){
      for(let j=0;j<12;j++){
        const a=j*pi/6;
        gem(band,gleam,.211*Math.sin(a),.302+.211*Math.cos(a),z+.114,.05,j%2?.102:.15,.034,-a);
      }
      oval(band,gold,0,.30,z+.152,.17,.17,.065);
      part(band,diamond,red,0,.30,z+.21,.13,.137,.054);
      star(band,0,.303,z+.268,.081);
    }else{
      gem(band,gold,0,.167,z+.129,.202,.239,.082);
      gem(band,jewel,0,.168,z+.195,.131,.159,.053);
      for(const s of sides)star(band,s*.277,.14,z+.093,.079);
    }
  }

  function antlers(g,f){
    const h=f.h+.009;
    rim(g,pine,h,f.hr,.075,f.hz,0,-.038);
    for(const s of sides){
      const x=f.hr*.69;
      const stem=(path,r)=>{
        const coords=path.map(([u,v,z])=>[s*(x+u),h+v,z]);
        sweep(g,0x854335,coords,r);
        oval(g,0xffcf80,...coords.at(-1),r.at(-1)+.009);
      };
      stem([[0,-.058,-.06],[.057,.241,-.126],[.268,.519,-.183],[.299,.8,-.109]],[.108,.086,.071,.049]);
      stem([[.213,.442,-.171],[.087,.576,-.13],[.064,.706,-.095]],[.068,.061,.041]);
      stem([[.279,.604,-.167],[.42,.644,-.11],[.49,.755,-.078]],[.068,.051,.04]);
      for(let j=0;j<3;j++)oval(g,[red,pearl,gold][j],s*(x+.103+j*.055),h+.272+.077*j,-.062,.042);
      bow(g,s*x,h+.034,.445,.114,red);
    }
    star(g,0,h+.023,f.hr*f.hz+.034,.11);
  }

  function halo(g,f,id){
    const supreme=id===11,fishRing=id===15;
    const color=fishRing?ice:gleam,r=supreme?.91:.784;
    const hoop=joint(g,'orbit',0,f.h+1.181,0);
    hoop.rotation.z=fishRing?.086:-.063;
    rim(hoop,color,0,r,.03,.845);rim(hoop,fishRing?silver:gold,.031,r-.097,.012,.845);
    const n=supreme?16:12;
    for(let i=0;i<n;i++){
      const a=tau*i/n,x=r*Math.sin(a),z=r*.845*Math.cos(a);
      if(fishRing&&i%3===0){
        const charm=joint(hoop,'shoal',x,.012,z);charm.rotation.y=a;
        fish(charm,0,0,0,silver,.85,-.15);
      }else if(i%(supreme?2:4)===0){
        star(hoop,x,0,z,supreme?.116:.094,i%4===0?gold:pearl);
      }else gem(hoop,color,x,0,z,.042,.079,.039);
    }
    if(supreme){
      const outer=joint(hoop,'upper');
      outer.rotation.x=.115;
      rim(outer,gold,.136,1.007,.019,.84);
      for(let i=0;i<8;i++){
        const a=tau*i/8;
        gem(outer,i%2?rose:gleam,Math.sin(a),.149,.84*Math.cos(a),.053,.126,.061);
      }
    }
  }

  function wand(g,o){
    const [x,y,z]=o.grip;
    const rod=joint(g,'staff',x,y,z);
    rod.rotation.z=o.kind===2?-.178:-.394;
    const bottom=o.kind===2?-1.064:-.617;
    lathe(rod,0x864232,[[.001,bottom],[.048,bottom+.039],[.033,.599],[.066,.69],[.001,.71]]);
    for(const a of [bottom+.065,-.151,.14,.496,.59])rim(rod,gold,a,.048,.016);
    gem(rod,ice,0,bottom+.012,0,.062,.116,.061);
    part(rod,new T.TorusGeometry(.224,.024,9,32),gold,0,.875,0);
    star(rod,0,.875,.016,.242,gleam);
    gem(rod,rose,0,.874,.083,.074,.093,.035);
    bow(rod,0,.581,.026,.15,red);
    for(const s of sides)gem(rod,gleam,s*.207,1.092,0,.037,.079,.03);
  }

  const palettes={
    5:[0x39cfbe,0x7beffc,0x73b2ff,0x8272db,0xd1a1fb],
    8:[0x417ae1,ice,0x62c2f1,pearl,0x6de0ff],
    9:[0xff597d,0xff9d61,0xffdc6a,0x58dfa5,0x5eccff,0x9083fb,0xd575ec],
    17:[0xdc5328,0xff882e,0xffc63f,0xffec94,0xffb444],
    19:[navy,0x4a81d6,ice,0x94bbff]
  };
  function wings(g,f,id,kind){
    const pal=palettes[id],fiery=id===17;
    const z=f.back-(kind===2?.26:kind===3?.086:.25),h=f.by+.11;
    const mount=f.shoulder*.55;
    for(const s of sides){
      const wing=joint(g,'wing'+s,s*mount,h,z);
      const path=(c,points,r,d)=>sweep(wing,c,points.map(([x,y,z])=>[s*x,y,z]),r,d,12);
      if(id===19){
        // The scalloped membrane spans the raised spars of the ice dragon.
        const rimPoints=[[.01,.07],[.42,.94],[1.038,1.291],[1.52,.869],[1.731,.34],
          [1.398,.459],[1.159,.39],[1.063,-.061],[.83,.054],[.702,.006],[.522,-.342],[.244,-.171]];
        const shape=new T.Shape(rimPoints.map(([x,y])=>new T.Vector2(x,y)));
        const sail=new T.ExtrudeGeometry(shape,{depth:.052,bevelSize:.017,bevelThickness:.014,bevelSegments:2});
        part(wing,sail,0x4564ba,0,0,s<0?.051:0,1,1,1,0,0,s<0?pi:0);
        path(ice,[[0,0,0],[.425,.921,0],[1.037,1.31,0],[1.534,.881,0],[1.742,.315,0]],[.114,.094,.071,.05,.007],1);
        for(const [x,y] of [[.522,-.342],[1.063,-.061],[1.727,.346]]){
          path(pal[2],[[1.04,1.295,.017],[x*.6+.382,.599+y*.25,.018],[x,y,0]],[.057,.044,.016],1);
          gem(wing,ice,x*s,y,0,.053,.112,.054);
        }
        gem(wing,silver,s*1.041,1.328,.017,.11,.222,.117,-s*.422);
      }else if(id===8){
        for(let j=0;j<5;j++){
          const a=.438+j*.385,l=1.70-j*.172;
          const x=s*Math.sin(a),y=Math.cos(a);
          gem(wing,pal[j],x*l*.53,y*l*.53,j*.032,.196,l*.539,.139,-s*a);
          gem(wing,pearl,x*l*.564,y*l*.564,j*.032-.108,.039,l*.295,.034,-s*a);
        }
        for(const face of sides)flower(wing,s*.503,.284,face*.173,.229,pearl);
      }else{
        for(let i=0;i<pal.length;i++){
          const t=i/(pal.length-1),x=1.466-.551*t*t,y=1.173-1.743*t;
          const depth=.044*i;
          path(pal[i],[[0,.016,depth],[x*.406,y*.274+.051,depth],[x*.821,y*.681,depth],[x,y+.097,depth]],
            [.068,.215-.061*t,.122,.003],.484);
          if(fiery||i%2===0)path(fiery?gleam:pearl,[[x*.348,y*.245,depth-.092],[x*.783,y*.654,depth-.069],[x*.962,y+.009,depth-.019]],
            [.008,.023,.002],1);
        }
        if(fiery){
          for(const v of [.08,.31])path(gold,[[.21,.168,0],[.667,.946,.038],[.826+v,1.245,.038],[.977+v,1.523,.074]],[.062,.151,.092,.005],.5);
        }
        for(const face of sides){
          star(wing,s*.392,.201,.118+face*.204,.148,fiery?red:gleam);
          gem(wing,pearl,s*.646,.399,.118+face*.14,.047,.113,.062);
        }
      }
      oval(wing,pal[0],0,0,.041,.129,.166,.108);
      cord(g,gold,[[0,h-.116,f.back+.053],[s*mount*.8,h-.045,z+.051],[s*mount,h,z]],.054);
    }
    gem(g,gleam,0,h-.084,z,.131,.175,.093);
  }

  function cape(g,f,kind){
    const big=kind===2;
    const width=big?.967:kind===1?.756:.827,depth=big?.941:kind===1?.63:.708;
    const length=big?1.15:.808, opening=.493;
    function at(a,l){
      const r=.698+.384*l+.039*l*Math.cos(7*a);
      return [width*r*Math.sin(a),f.ny-.045-length*l*(.84-.119*Math.cos(a))-.031*l*Math.cos(7*a),
        depth*r*Math.cos(a)];
    }
    function panel(start,end,m){
      const points=[],idx=[],n=48;
      for(let i=0;i<=6;i++)for(let j=0;j<=n;j++){
        const a=opening+(tau-2*opening)*j/n;
        points.push(...at(a,start+(end-start)*i/6));
        if(i===6||j===n)continue;
        const v=i*(n+1)+j;
        idx.push(v,v+n+1,v+1,v+1,v+n+1,v+n+2);
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
      geo.setIndex(idx);geo.computeVertexNormals();part(g,geo,m);
    }
    panel(0,.792,pine);panel(.792,.83,gold);panel(.83,.941,sea);panel(.941,1,pearl);
    for(const s of sides){
      const a=s*opening;
      cord(g,ice,[at(a,0),at(a,.4),at(a,.75),at(a,1)],.029);
      const [x,y,z]=at(a,.29);
      oval(g,gold,x,y,z,.052);
      flower(g,...at(s*.79,.615),.083);
    }
    const [x,y,z]=at(opening,.29);
    cord(g,gleam,[[-x,y,z],[0,y-.072,depth*.902],[x,y,z]],.015);
    if(kind===1)flower(g,0,f.ny-length*.314,-depth*.835,.128);
    else flower(g,0,f.ny-length*.555,-depth*.953,big?.264:.191);
    for(const a of [pi-.48,pi+.48])gem(g,ice,...at(a,.625),.052,.085,.052);
  }

  function build(id,o){
    const g=new T.Group(),f=o.fit;
    switch(id){
      case 0: case 12: cap(g,f,o.kind,id===12); break;
      case 1: case 13: scarf(g,f,o.kind,id===13); break;
      case 2: case 4: case 10: case 14: case 16: case 18: crown(g,f,id); break;
      case 3: case 11: case 15: halo(g,f,id); break;
      case 5: case 8: case 9: case 17: case 19: wings(g,f,id,o.kind); break;
      case 6: antlers(g,f); break;
      case 7: wand(g,o); break;
      case 20: cape(g,f,o.kind); break;
      default: throw new RangeError('Unknown wardrobe item '+id);
    }
    finish();
    return g;
  }

  function make(parent,id,o){
    const key=o.kind+'-'+id;
    if(!items.has(key))items.set(key,build(id,o));
    for(const piece of items.get(key).children)parent.add(piece.clone());
  }
  function animate(parts,t,glide){
    if(parts.halo){
      parts.halo.position.y=Math.sin(t*2)*.064;
      parts.halo.rotation.y=t*.44;
    }
    if(parts.back){
      const flap=.264+Math.sin(t*(glide?7:2.53))*(glide?.374:.093);
      for(const s of sides)parts.back.getObjectByName('wing'+s).rotation.y=s*flap;
    }
    if(parts.neck){
      for(const s of sides)parts.neck.getObjectByName('tassel'+s).rotation.y=.1*Math.sin(t*3+s);
    }
  }
  return {make,animate};
}
