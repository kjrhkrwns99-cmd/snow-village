// Stable Korean date cycle; identical coordinates across devices and refreshes.
export const originalSpots=Object.freeze([[-22,-32],[26,-38],[-24,48],[60,12],[8,50],[-12,14],[42,22],[-48,48],[76,60],[-43,-54]]);
// Use known plaza corridors, outside houses, rides, and slopes. Static clearance
// tests below remove unsuitable candidates before they enter the daily rotation.
export const candidates=[
 [[-22,-32]],[[26,-38],[20,-40],[26,-46],[33,-42],[18,-49]], [[-24,48]],
 [[60,12],[67,9],[60,5],[72,11],[77,16],[64,19]],[[8,50]],
 [[-12,14],[-15,10],[-8,11]],
 [[42,22],[36,25],[42,29],[35,20],[38,32]],
 [[-48,48],[-52,51],[-46,55],[-39,48],[-54,59],[-38,56],[-53,43]],
 [[76,60],[83,59],[76,67],[85,65],[89,49],[92,58]],
 [[-43,-54],[-43,-62],[-36,-60]]
];
export const allCandidateSpots=candidates.flat();
export function dayNumber(day){return Math.floor(Date.parse(day+'T00:00:00Z')/86400000);}
export function dailyGiftSpots(day,{allowed=()=>true,legacy=false}={}){
 if(legacy)return originalSpots.map(p=>p.slice());
 const d=dayNumber(day);
 return candidates.map((group,i)=>{
  const pool=group.filter(p=>allowed(...p));
  if(!pool.length)return originalSpots[i].slice();
  const index=((d+i*3)%pool.length+pool.length)%pool.length;
  return pool[index].slice();
 });
}
