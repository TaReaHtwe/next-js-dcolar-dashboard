export type Point={x:number;y:number};
export function parseCoordinates(value:string):Point[]{
 const points=JSON.parse(value.replace(/([{,]\s*)([xy])\s*:/g,'$1"$2":'));
 if(!Array.isArray(points)||points.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.y)))throw new Error('Use numeric X/Y coordinates');
 return points;
}
export function validateCoordinates(points:Point[],count:number,width:number,height:number):string|null{
 if(points.length!==count)return `Place exactly ${count} stamps (${points.length} placed)`;
 if(!width||!height)return 'Load the template image first';
 if(points.some(p=>p.x<22.5||p.y<22.5||p.x>width-22.5||p.y>height-22.5))return 'Keep each 45-pixel stamp inside the card';
 if(points.some((p,i)=>points.slice(i+1).some(q=>Math.abs(p.x-q.x)<45&&Math.abs(p.y-q.y)<45)))return 'Stamp positions must not overlap';
 return null;
}
