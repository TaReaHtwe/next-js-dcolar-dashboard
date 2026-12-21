export function reportFilters(params:Record<string,string|undefined>,scope:{role:string;tenantId:string|null}){
 const today=new Date(Date.now()+6.5*3600000).toISOString().slice(0,10);
 const from=params.from??today.slice(0,8)+'01',to=params.to??today;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(from)||!/^\d{4}-\d{2}-\d{2}$/.test(to))throw new Error('Use valid dates');
 const start=new Date(from+'T00:00:00Z'),end=new Date(to+'T00:00:00Z');
 if(!Number.isFinite(start.getTime())||!Number.isFinite(end.getTime())||start.toISOString().slice(0,10)!==from||end.toISOString().slice(0,10)!==to||start>end||end.getTime()-start.getTime()>366*86400000)throw new Error('Choose a date range of up to one year');
 end.setUTCDate(end.getUTCDate()+1);
 const tenantId=scope.role==='owner'?(params.tenant?.trim()||undefined):(scope.tenantId??'__none__');
 return {from,to,tenantId,date:{gte:start,lt:end}};
}
export function csvCell(value:unknown){let text=value==null?'':String(value);if(/^[=+@\-\t\r]/.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"';}
