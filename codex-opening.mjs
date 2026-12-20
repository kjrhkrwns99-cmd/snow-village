// User-supplied six-second footage with its navy background removed in the additive sky mesh.
export function createCodexOpening(T,scene,camera,anchor){
 let maps=null,ready=false,loading=false,disposed=false;
 const mesh=new T.Mesh(new T.PlaneGeometry(94,70.5),new T.ShaderMaterial({
  transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  uniforms:{frames:{value:null},cell:{value:new T.Vector2()},strength:{value:1}},
  vertexShader:`varying vec2 vPoint;
   void main(){vPoint=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 vPoint;uniform sampler2D frames;uniform vec2 cell;uniform float strength;
   void main(){vec2 uv=(cell+vec2(.001)+vPoint*.998)*.2;
    vec3 c=texture2D(frames,uv).rgb;
    float m=max(c.r,max(c.g,c.b));
    float edge=smoothstep(0.,.055,vPoint.x)*smoothstep(0.,.055,1.-vPoint.x);
    if(m<.065)discard;
    gl_FragColor=vec4(c,smoothstep(.065,.25,m)*edge*strength);
   }`
 }));
 mesh.name='codex-opening-at-fixed-plaza-sky-position';
 mesh.position.set(...anchor);mesh.renderOrder=13;mesh.visible=false;scene.add(mesh);
 function preload(){
  if(loading||disposed)return;
  loading=true;
  const loader=new T.TextureLoader();let pending=4,failed=false;
  maps=Array.from({length:4},(_,i)=>loader.load(new URL('./codex-fire-atlas/'+i+'.webp',import.meta.url).href,
   ()=>{if(--pending===0&&!failed)ready=true;},undefined,()=>{failed=true;}));
  for(const t of maps){t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=false;}
 }
 function draw(seconds,reduced){
  if(!ready||seconds<0||seconds>=6){mesh.visible=false;return false;}
  const frame=Math.min(95,Math.floor(seconds*16)),inside=frame%25;
  mesh.rotation.y=Math.atan2(camera.position.x-mesh.position.x,camera.position.z-mesh.position.z);
  mesh.material.uniforms.frames.value=maps[Math.floor(frame/25)];
  mesh.material.uniforms.cell.value.set(inside%5,4-Math.floor(inside/5));
  mesh.material.uniforms.strength.value=Math.min(1,(6-seconds)*4)*(reduced?.60:1);
  mesh.visible=true;return true;
 }
 return {preload,draw,hide(){mesh.visible=false;}};
}
