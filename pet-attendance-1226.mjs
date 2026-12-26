export const PETS=['fox','penguin','reindeer','rabbit'];
export const kstDay=ms=>Math.floor((ms+9*3600000)/86400000);
export function normalizeAttendance(raw){
 const a=raw&&typeof raw==='object'?raw:{};
 return {last:Number.isSafeInteger(a.last)?a.last:null,streak:Number.isInteger(a.streak)?Math.max(0,Math.min(2,a.streak)):0,owned:PETS.filter(p=>Array.isArray(a.owned)&&a.owned.includes(p)),awarded:PETS.includes(a.awarded)?a.awarded:null};
}
export function visitAttendance(raw,day,rand=Math.random){
 const a=normalizeAttendance(raw);
 if(!Number.isSafeInteger(day)||a.last!==null&&day<=a.last)return {...a,changed:false};
 a.streak=a.last===day-1?a.streak+1:1;a.last=day;a.awarded=null;
 if(a.streak===3){const pool=PETS.filter(p=>!a.owned.includes(p));if(pool.length){a.awarded=pool[Math.max(0,Math.min(pool.length-1,Math.floor(rand()*pool.length)))];a.owned.push(a.awarded);}a.streak=0;}
 if(a.owned.length===PETS.length)a.streak=0;
 return {...a,changed:true};
}
