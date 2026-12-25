// Snow Village distant pines: single vertex-colored mesh and one instanced draw.
// Normalized positions preserve the old backdrop ring's width, height and seed.
export function snowyHorizonGeometry(T){
 const pos=[],rgb=[],idx=[];const n=12,tau=2*Math.PI;
 const color=(hex,shade)=>{const c=new T.Color(hex).multiplyScalar(shade);rgb.push(c.r,c.g,c.b);};
 function ringSet(segments,rows){const offset=pos.length/3;
  for(let j=0;j<rows.length;j++)for(let i=0;i<=segments;i++){
   const a=i/segments*tau,[x,y,z,hex,shade]=rows[j](a);pos.push(x,y,z);color(hex,shade);
   if(j&&i){const k=offset+j*(segments+1)+i;idx.push(k,k-segments-1,k-1,k-1,k-segments-1,k-segments-2);}
  }
 }
 const bark=(a,r,y)=>[r*Math.cos(a),y,r*Math.sin(a),0x6a575b,.82+.18*Math.cos(a-.6)];
 ringSet(8,[a=>bark(a,.044,0),a=>bark(a,.030,.40)]);
 const tiers=[[.070,.32,.60],[.324,.249,.556],[.578,.178,.512]];
 // Rounded bough hems, irregular snow line and soft shaded tips, all closed radial surfaces.
 tiers.forEach(([base,w,h],tier)=>{
  const green=[0x416d65,0x46786c,0x55867b][tier],snow=[0xc1cee5,0xcddcf0,0xe1e9f6][tier];
  const make=(v,r,c,f=0)=>(a)=>{
   const waves=Math.cos(6*(a+tier*.51)),irregular=Math.sin(3*a+tier*.7)*.045+Math.sin(5*a+.8)*.025;
   const vv=v+f*irregular-.022*(1-v)**2*waves;
   const rr=w*r*(1+.09*(1-v)*waves);
   const shade=.89+.13*Math.cos(a-.65)+.035*Math.cos(3*a+tier);return [rr*Math.cos(a),base+h*vv,rr*Math.sin(a),c,shade];
  };
  ringSet(n,[make(0,.54,green),make(.10,.95,green),make(.23,1,green),make(.36,.86,green,1),make(.42,.81,snow,1),make(.70,.49,snow),make(.91,.15,snow),make(1,0,snow)]);
 });
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
export function createSnowyHorizon(T,pines){
 const geo=snowyHorizonGeometry(T),mat=new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide});
 const result=new T.InstancedMesh(geo,mat,pines.length),q=new T.Object3D();result.name='snowy-horizon-firs';
 pines.forEach(([x,z,h],i)=>{q.position.set(x,0,z);q.rotation.y=i*.13;q.scale.set(h,h,h);q.updateMatrix();result.setMatrixAt(i,q.matrix);});
 result.frustumCulled=false;return result;
}
