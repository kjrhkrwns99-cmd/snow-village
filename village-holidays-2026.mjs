// Public, local-only display. Visitors share the KST clock and one physical plaza launch site.
import {showPhase,NEW_YEAR_START,NEW_YEAR_END,DAILY_SHOW_SECONDS} from './new-year-world-show.mjs?v=festival1218';
import {createChristmasDownpour,christmasPhase} from './christmas-outdoor.mjs?v=public20261217';
import {createFestiveFall} from './festive-fall.mjs?v=festival1218';
import {createPlazaFireworks} from './plaza-fireworks.mjs?v=1';
const LEAD=10000;
export const TREE_FIREWORK_SKY=Object.freeze([0,97,-23]);
const DAY=86_400_000;
export const FESTIVAL_START=Date.parse('2026-12-24T00:00:00+09:00');
export const FESTIVAL_END=Date.parse('2027-01-04T00:00:00+09:00');
export const DAILY_START_OFFSET=20*60*60*1000;
export function festivalPhase(wall){
 const elapsed=wall-FESTIVAL_START;
 if(!Number.isFinite(elapsed)||elapsed<0||wall>=FESTIVAL_END)return null;
 const withinDay=elapsed%DAY;
 const dailyMs=withinDay-DAILY_START_OFFSET;
 return {seconds:withinDay/1000,daily:dailyMs>=0&&dailyMs<DAILY_SHOW_SECONDS*1000?{seconds:dailyMs/1000}:null};
}
const GREETING_MS=4500;
export function holidayStatus(wall,started,outdoors,visible){
 const christmas=christmasPhase({wallNow:wall,monoNow:0});
 const newYear=showPhase({wallNow:wall,monoNow:0,visible});
 const festival=festivalPhase(wall);
 const daily=festival?.daily??null;
 const allow=started&&outdoors&&visible;
 const until=NEW_YEAR_START-wall;
 let label='',number='';
 if(started&&visible&&until>0&&until<=LEAD){
  label='새해 카운트다운';number=String(Math.ceil(until/1000));
 }else if(started&&visible&&newYear&&wall-NEW_YEAR_START<GREETING_MS){label='2027 새해 복 많이 받으세요!';}
 else if(started&&visible&&daily&&daily.seconds<4.5){label='별빛 점등식 불꽃놀이';}
 const hint=!label?'':outdoors?'광장에서 시점을 위로 올려 보세요':'밖으로 나가면 불꽃을 볼 수 있어요';
 return {christmas:allow?christmas:null,newYear:allow?newYear:null,festival:allow?festival:null,daily:allow?daily:null,label,number,hint,banner:wall<FESTIVAL_END,showChristmasNotice:wall<CHRISTMAS_NOTICE_END,showNewYearNotice:wall<NEW_YEAR_END};
}
const CHRISTMAS_NOTICE_END=Date.parse('2026-12-26T00:00:00+09:00');
export function createVillageHoliday(T,scene,renderer,camera,groundY,motion,options={}){
 const downpour=createChristmasDownpour(T,scene,renderer,camera,options);
 const seasonal=createFestiveFall(T,scene,renderer,camera,{lowPower:options.lowPower,seasonal:true});
 const newYearFall=createFestiveFall(T,scene,renderer,camera,{lowPower:options.lowPower});
 const fireworks=createPlazaFireworks(T,scene,renderer,camera,TREE_FIREWORK_SKY,options);
 const {notice,christmasLine,newYearLine,panel,label,number,hint}=options;
 let last='',lastNotice;
 function updateDOM(view){
  // Hide the notice once the event has ended, including for a tab kept open.
  const nkey=String(view.banner)+String(view.showChristmasNotice)+String(view.showNewYearNotice);
  if(nkey!==lastNotice){
   lastNotice=nkey;
   if(notice)notice.hidden=!view.banner;
   if(christmasLine)christmasLine.hidden=!view.showChristmasNotice;
   if(newYearLine)newYearLine.hidden=!view.showNewYearNotice;
  }
  const key=view.label+'|'+view.number+'|'+view.hint;
  if(key===last)return;
  last=key;
  if(panel){
   panel.hidden=!view.label;
   panel.classList.toggle('watchingFireworks',!!(view.daily||view.newYear));
  }
  if(label)label.textContent=view.label;
  if(number)number.textContent=view.number;
  if(hint)hint.textContent=view.hint;
 }
 return {step({wall=Date.now(),started=false,outdoors=false,visible=true}={}){
  const view=holidayStatus(wall,started,outdoors,visible);
  updateDOM(view);
  const reduced=motion();
  if(view.christmas)downpour.draw(view.christmas.seconds,reduced);else downpour.hide();
  if(view.festival&&!view.christmas&&!view.newYear)seasonal.draw(view.festival.seconds,reduced);else seasonal.hide();
  if(view.newYear)newYearFall.draw(view.newYear.seconds,reduced);else newYearFall.hide();
  const show=view.newYear||view.daily;
  if(show)fireworks.draw(show.seconds,!!view.newYear,reduced);else fireworks.hide();
 }};
}
