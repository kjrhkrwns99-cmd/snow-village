import {FESTIVAL_START,FESTIVAL_END,DAILY_START_OFFSET} from './village-holidays-2026.mjs';
import {NEW_YEAR_START,NEW_YEAR_END,DAILY_SHOW_SECONDS} from './new-year-world-show.mjs';
export const CYCLE_MS=30*60_000;
const M=60_000,DAY=24*60*M, KST_ANCHOR=Date.parse('2026-12-19T00:00:00+09:00');
function ease(a,b,x){const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);}
export function cycleAt(wall){
 const daily=((wall-FESTIVAL_START)%DAY+DAY)%DAY-DAILY_START_OFFSET;
 if((wall>=NEW_YEAR_START-32_000&&wall<NEW_YEAR_END+15_000)||
    (wall>=FESTIVAL_START&&wall<FESTIVAL_END&&daily>=-32_000&&daily<DAILY_SHOW_SECONDS*1000+15_000))
  return {phase:'night',day:0,sunset:0,night:1,forced:true};
 const u=((wall-KST_ANCHOR)%CYCLE_MS+CYCLE_MS)%CYCLE_MS/M;
 const phase=u<8?'day':u<12?'sunset':'night';
 const a=ease(7.35,8.65,u),b=ease(11.30,12.65,u),c=ease(29.15,30,u);
 return {phase,day:1-a+c,sunset:a-b,night:b-c,forced:false};
}
