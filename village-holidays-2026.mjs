// Public, local-only display. Visitors share the KST clock and one physical plaza launch site.
import {createWorldShow,showPhase,NEW_YEAR_START,NEW_YEAR_END,SHELLS,shellPositions} from './new-year-world-show.mjs?v=public20261217';
import {createChristmasDownpour,christmasPhase} from './christmas-outdoor.mjs?v=public20261217';
const LEAD=10000;
const GREETING_MS=4500;
export function holidayStatus(wall,started,outdoors,visible){
 const christmas=christmasPhase({wallNow:wall,monoNow:0});
 const newYear=showPhase({wallNow:wall,monoNow:0,visible});
 const until=NEW_YEAR_START-wall;
 let label='',number='';
 if(started&&visible&&until>0&&until<=LEAD){
  label='새해 카운트다운';number=String(Math.ceil(until/1000));
 }else if(started&&visible&&newYear&&wall-NEW_YEAR_START<GREETING_MS){label='2027 새해 복 많이 받으세요!';}
 const hint=!label?'':outdoors?'광장에서 시점을 위로 올려 보세요':'밖으로 나가면 불꽃을 볼 수 있어요';
 return {christmas:started&&outdoors&&visible?christmas:null,newYear:started&&outdoors&&visible?newYear:null,label,number,hint,banner:wall<NEW_YEAR_END,showChristmasNotice:wall<CHRISTMAS_NOTICE_END};
}
const CHRISTMAS_NOTICE_END=Date.parse('2026-12-26T00:00:00+09:00');
export function plazaLaunch(groundY){
 const x=-44,z=-109,forward=[0,-1],right=[1,0],v=groundY(x,z);
 const launch={origin:[x,(Number.isFinite(v)?v:0)+.48,z],apex:[x,36,z],forward,right};
 const grounds=[[],[],[],[]],from=[0,0,0],to=[0,0,0];
 for(const shell of SHELLS){
  if(shell.bank!==0||shell.link)continue;
  shellPositions(shell,launch,from,to);
  const y=groundY(from[0],from[2]);grounds[shell.row+1.5][Math.round(shell.side)+2]=Number.isFinite(y)?y+.48:launch.origin[1];
 }
 launch.grounds=grounds;return launch;
}
export function createVillageHoliday(T,scene,renderer,camera,groundY,motion,options={}){
 const downpour=createChristmasDownpour(T,scene,renderer,camera,options);
 const show=createWorldShow(T,scene,renderer,camera,options);
 const {notice,christmasLine,panel,label,number,hint}=options;
 let launch=null,last='',lastNotice;
 function updateDOM(view){
  // Hide the notice once the event has ended, including for a tab kept open.
  const nkey=String(view.banner)+String(view.showChristmasNotice);
  if(nkey!==lastNotice){
   lastNotice=nkey;
   if(notice)notice.hidden=!view.banner;
   if(christmasLine)christmasLine.hidden=!view.showChristmasNotice;
  }
  const key=view.label+'|'+view.number+'|'+view.hint;
  if(key===last)return;
  last=key;
  if(panel)panel.hidden=!view.label;
  if(label)label.textContent=view.label;
  if(number)number.textContent=view.number;
  if(hint)hint.textContent=view.hint;
 }
 return {step({wall=Date.now(),started=false,outdoors=false,visible=true}={}){
  const view=holidayStatus(wall,started,outdoors,visible);
  updateDOM(view);
  const reduced=motion();
  if(view.christmas)downpour.draw(view.christmas.seconds,reduced);else downpour.hide();
  if(view.newYear){
   launch||=plazaLaunch(groundY);
   show.drawFalling(view.newYear.seconds,reduced);
   show.draw(view.newYear.seconds,launch,reduced,true);
  }else show.hide();
 }};
}
