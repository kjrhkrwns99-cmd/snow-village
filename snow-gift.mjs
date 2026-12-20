export const snowGiftChance=.40;
export function planGift({count,claimed,normalPool,canGetSnow},random=Math.random){
 if(count<10||claimed||(!normalPool.length&&!canGetSnow))return null;
 let total=normalPool.reduce((sum,o)=>sum+o.w,0),draw=normalPool.length?random()*total:0;
 const normal=normalPool.find(o=>(draw-=o.w)<0)??normalPool.at(-1)??null;
 return {normal,snow:!!canGetSnow&&random()<snowGiftChance};
}
