export const splits=[-85,-32,24];
export function fmt(ms){return (ms/1000).toFixed(2)+'s'}
export function createSkiRace({post,notify,enabled=true,clock=()=>performance.now()}){
 let race=null;
 return {
 start(gear,name,t0=clock()){
  if(!enabled)return;
  const run={t0,step:0,valid:true,gear,chain:Promise.resolve().then(()=>post({action:'start',gear,name})).then(r=>r.id)};
  run.chain.catch(()=>{run.valid=false});race=run;
 },
 cancel(){if(race)race.valid=false;race=null},
 progress(z,now=clock()){
  const run=race;if(!run||!run.valid)return;
  while(run.step<splits.length&&z>=splits[run.step]){
   const step=++run.step,ms=Math.round(now-run.t0);
   run.chain=run.chain.then(async id=>{const r=await post({action:'split',id,step,ms});if(!r.ok)throw Error('split');return id;});run.chain.catch(()=>{run.valid=false});
  }
 },
 async finish(z,now=clock()){
  const run=race;race=null;if(!run)return false;const ms=Math.round(now-run.t0);if(!run.valid||run.step!==3){notify(false,ms);return false;}
  try{const id=await run.chain;const r=await post({action:'finish',id,ms,z});if(!r.ok)throw Error('finish');notify(true,ms);return true;}catch{notify(false,ms);return false;}
 }
 };
}
export function mountSkiRank({T,scene,SL,groundY,cvEl,cam,me,allowed,toast,chooseGear,enabled=true,endpoint='/api/ski-rank'}){
 const lang=()=>window.SVLanguage?.language||'ko';
 const L=(k,e,j)=>({ko:k,en:e,ja:j})[lang()]||k;
 const gearNames=()=>[L('썰매','Sled','そり'),L('스키','Ski','スキー'),L('스노보드','Snowboard','スノーボード')];
 let token='';try{token=localStorage.getItem('sv-ski-token-v1')||''}catch{}
 if(!/^[a-f0-9]{48}$/.test(token)){token=Array.from(crypto.getRandomValues(new Uint8Array(24)),v=>v.toString(16).padStart(2,'0')).join('');try{localStorage.setItem('sv-ski-token-v1',token)}catch{}}
 async function post(d){const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...d,token}),cache:'no-store',signal:AbortSignal.timeout?.(8500)});if(!res.ok)throw Error('rank');return res.json();}
 const race=createSkiRace({post,enabled,notify(ok,ms){toast(ok?L('🏁 완주 '+fmt(ms)+' · 랭킹 저장','🏁 '+fmt(ms)+' · ranked','🏁 '+fmt(ms)+'・記録保存'):L('완주했지만 서버 기록 저장에 실패했어요','Finished, but ranking save failed','完走しましたが記録保存に失敗しました'));if(ok)refresh();}});
 if(!enabled)return {race,update(){},open(){}};
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=512;const c=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas);texture.encoding=T.sRGBEncoding;
 let gear=1,scope='today',rows=[],status='loading',serial=0,refreshAt=0,tap=null;
 const boards=[];
 // Both boards are outside the physical lane, with double-sided display faces.
 for(const [x,z,yaw] of [[SL.x-17,SL.plat+16,0],[SL.x-18,SL.bot+12,Math.PI]]){
  const group=new T.Group(), y=groundY(x,z);group.position.set(x,y,z);group.rotation.y=yaw;scene.add(group);
  const mat=new T.MeshStandardMaterial({color:0x6b4432,roughness:.76});
  const box=(w,h,d,m,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);group.add(o);return o};
  for(const dx of [-4.1,4.1])box(.42,4.5,.48,mat,dx,2.25,0);
  box(9.5,5.7,.48,mat,0,5.9,0);box(10.1,.43,1.2,new T.MeshStandardMaterial({color:0xe6ebf8}),0,8.9,0);
  const face=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,toneMapped:false});
  const plane=new T.Mesh(new T.PlaneGeometry(8.9,5.18),face);plane.position.set(0,5.9,.26);group.add(plane);
  const rear=new T.Mesh(new T.PlaneGeometry(8.9,5.18),face);rear.position.set(0,5.9,-.26);rear.rotation.y=Math.PI;group.add(rear);boards.push({group,x,z,y});
 }
 const dialog=document.createElement('dialog');dialog.id='skiRankDialog';dialog.className='ski-rank-dialog';
 dialog.setAttribute('data-user-text','');dialog.innerHTML='<div class="sr-head"><b></b><button type="button" data-close>×</button></div><div class="sr-gears"></div><div class="sr-scope"></div><div class="sr-list" aria-live="polite"></div><small></small><button type="button" class="sr-race"></button>';
 document.body.append(dialog);dialog.addEventListener('keydown',e=>{if(!['Escape','Tab','Enter',' '].includes(e.key))e.stopPropagation()});
 const head=dialog.querySelector('b'),gears=dialog.querySelector('.sr-gears'),scopes=dialog.querySelector('.sr-scope'),list=dialog.querySelector('.sr-list'),hint=dialog.querySelector('small');
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();const challenge=dialog.querySelector('.sr-race');challenge.onclick=()=>{dialog.close();chooseGear();};
 function draw(){
  c.fillStyle='#0b2038';c.fillRect(0,0,768,512);c.strokeStyle='#efc987';c.lineWidth=10;c.strokeRect(10,10,748,492);
  c.textAlign='center';c.fillStyle='#ffe0a2';c.font='bold 54px sans-serif';c.fillText(L('🏆 설산 랭킹','SLOPE RANKING','🏆 スロープランキング'),384,82,700);
  c.font='bold 29px sans-serif';c.fillStyle='#b7e9ed';c.fillText(gearNames()[gear]+' · '+(scope==='today'?L('오늘','Today','今日'):L('누적','All time','歴代')),384,132,700);
  if(!rows.length){c.font='bold 33px sans-serif';c.fillStyle='#e1eafa';c.fillText(status==='loading'?L('기록 불러오는 중','Loading…','読み込み中'):status==='error'?L('연결 확인 중','Connection unavailable','接続を確認中'):L('첫 기록에 도전하세요!','Set the first record!','最初の記録に挑戦！'),384,276,690);}
  rows.slice(0,3).forEach((r,i)=>{const y=211+i*74;c.fillStyle=i===0?'#ffd37a':'#eaf1ff';c.font='bold 38px sans-serif';c.textAlign='left';c.fillText('#'+r.rank,59,y,100);c.fillText(r.name,154,y,395);c.textAlign='right';c.fillText(fmt(r.ms),709,y,176);});
  c.textAlign='center';c.font='bold 28px sans-serif';c.fillStyle='#b8dae8';c.fillText(L('전광판을 터치해 전체 순위 보기','Tap to see standings','タップして順位を表示'),384,464,730);texture.needsUpdate=true;
 }
 function button(label,active,on){const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',String(active));b.onclick=on;return b;}
 function render(){
  challenge.textContent=L('활강 도전','Start a run','滑走に挑戦');head.textContent=L('🏆 설산 랭킹','🏆 Slope rankings','🏆 スロープランキング');gears.replaceChildren(...gearNames().map((n,i)=>button(n,gear===i,()=>{gear=i;refresh()})));
  scopes.replaceChildren(button(L('오늘','Today','今日'),scope==='today',()=>{scope='today';refresh()}),button(L('전체 기록','All time','歴代'),scope==='all',()=>{scope='all';refresh()}));
  list.replaceChildren();if(!rows.length){const p=document.createElement('p');p.textContent=status==='loading'?L('기록 불러오는 중…','Loading…','読み込み中…'):status==='error'?L('연결에 실패했어요. 다시 시도해 주세요.','Could not connect. Retry.','接続できません。再試行してください。'):L('아직 기록이 없어요. 첫 완주에 도전하세요!','No records yet. Set the first!','まだ記録がありません。最初の完走に挑戦！');list.append(p);if(status==='error')list.append(button(L('다시 시도','Retry','再試行'),false,refresh));}
  rows.forEach(r=>{const div=document.createElement('div');div.className='sr-row';for(const s of ['#'+r.rank,r.name,fmt(r.ms)]){const span=document.createElement('span');span.textContent=s;div.append(span);}list.append(div)});
  hint.textContent=L('장비별 최단 기록 · 한국시간 자정 기준','Best time per equipment · KST midnight','装備別最速記録・韓国時間0時基準');draw();
 }
 async function refresh(){const n=++serial;rows=[];status='loading';render();refreshAt=performance.now()+20000;try{const res=await fetch(endpoint+'?gear='+gear+'&scope='+scope,{cache:'no-store',signal:AbortSignal.timeout?.(7000)});if(!res.ok)throw Error();const data=await res.json();if(n!==serial)return;rows=Array.isArray(data.rows)?data.rows:[];status='ok';}catch{if(n!==serial)return;status='error';}render();}
 function nearby(){return boards.some(b=>Math.hypot(me.x-b.x,me.z-b.z)<22&&Math.abs(me.y-b.y)<8)}
 function open(){if(!nearby()||!allowed())return;if(!dialog.open)dialog.showModal();refresh()}
 const ray=new T.Raycaster(),p=new T.Vector2();
 cvEl.addEventListener('pointerdown',e=>{tap={id:e.pointerId,x:e.clientX,y:e.clientY}});
 cvEl.addEventListener('pointercancel',()=>{tap=null});
 cvEl.addEventListener('pointerup',e=>{const t=tap;tap=null;if(!t||t.id!==e.pointerId||Math.hypot(e.clientX-t.x,e.clientY-t.y)>8||!allowed()||!nearby())return;const b=cvEl.getBoundingClientRect();p.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(p,cam);if(ray.intersectObjects(boards.map(b=>b.group),true).length)open()});
 document.addEventListener('sv:language-change',render);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)race.cancel()});
 render();
 return {race,open,update(now){if(nearby()&&now>=refreshAt)refresh();},spots:boards.map(b=>({x:b.x,z:b.z,r:7,rankBoard:true,l:'🏆 설산 랭킹',f:open}))};
}
