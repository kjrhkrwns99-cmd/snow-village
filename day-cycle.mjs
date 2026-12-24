import {FESTIVAL_START,FESTIVAL_END,FIREWORK_INTERVAL_MS} from './village-holidays-2026.mjs?v=halfhour1224';
import {NEW_YEAR_START,NEW_YEAR_END,DAILY_SHOW_SECONDS} from './new-year-world-show.mjs';
export const CYCLE_MS=30*60_000;
const M=60_000,DAY=24*60*M, KST_ANCHOR=Date.parse('2026-12-19T00:00:00+09:00');
function ease(a,b,x){const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);}
export function cycleAt(wall){
 const slot=((wall-FESTIVAL_START)%FIREWORK_INTERVAL_MS+FIREWORK_INTERVAL_MS)%FIREWORK_INTERVAL_MS;
 const regular=wall>=FESTIVAL_START&&wall<FESTIVAL_END&&(slot<DAILY_SHOW_SECONDS*1000+15_000||(slot>=FIREWORK_INTERVAL_MS-32_000&&wall-slot+FIREWORK_INTERVAL_MS<FESTIVAL_END));
 if((wall>=NEW_YEAR_START-32_000&&wall<NEW_YEAR_END+15_000)||
    regular)
  return {phase:'night',day:0,sunset:0,night:1,forced:true};
 const u=((wall-KST_ANCHOR)%CYCLE_MS+CYCLE_MS)%CYCLE_MS/M;
 const phase=u<8?'day':u<12?'sunset':'night';
 const a=ease(7.35,8.65,u),b=ease(11.30,12.65,u),c=ease(29.15,30,u);
 return {phase,day:1-a+c,sunset:a-b,night:b-c,forced:false};
}
