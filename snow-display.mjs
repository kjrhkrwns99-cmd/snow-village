export const yardArea=Object.freeze({x:-149,z:63,radius:33*Math.SQRT2,margin:5});
export const yardDistance=(x,z)=>Math.hypot(x-yardArea.x,z-yardArea.z);
export const inYardPlacement=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&yardDistance(x,z)<=yardArea.radius-yardArea.margin+.01;
