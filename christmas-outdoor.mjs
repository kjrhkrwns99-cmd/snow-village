// Private test clock. No server records, audio, or Fireworks calls.
import {createFestiveFall} from './festive-fall.mjs?v=christmas10x';
export const CHRISTMAS_START=Date.parse('2026-12-24T00:00:00+09:00');
export const CHRISTMAS_END=Date.parse('2026-12-26T00:00:00+09:00');
export function christmasPhase({wallNow,monoNow,previewStart=null,paused=false,inNewYearPreview=false}){
 if(paused||inNewYearPreview)return null;
 const preview=Number.isFinite(previewStart);
 const elapsed=preview?monoNow-previewStart:wallNow-CHRISTMAS_START;
 if(!Number.isFinite(elapsed)||elapsed<0||elapsed>=CHRISTMAS_END-CHRISTMAS_START)return null;
 return {seconds:elapsed/1000,preview};
}
export function createChristmasDownpour(T,scene,renderer,camera,{lowPower=true}={}){
 return createFestiveFall(T,scene,renderer,camera,{lowPower,christmas:true});
}
