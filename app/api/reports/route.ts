import {requireSessionUser} from '@/lib/authz';
import {prisma} from '@/lib/prisma';
import {reportFilters,csvCell} from '@/lib/report-filters';
export async function GET(request:Request){
 const user=await requireSessionUser();const params=Object.fromEntries(new URL(request.url).searchParams);
 try {
  const {tenantId,date}=reportFilters(params,user);
  const redemption=params.type==='redeem';
  const rows=redemption?await prisma.giftRedeemHistory.findMany({where:{tenantId,redeemDatetime:date},orderBy:{id:'desc'},take:5001}):await prisma.stamp.findMany({where:{tenantId,stampAt:date},orderBy:{id:'desc'},take:5001});
  if(rows.length>5000)return new Response('More than 5,000 rows. Narrow the date range.',{status:400});
  const columns=redemption?['tenantId','userId','giftId','giftName','redeemCard','slipId','redeemDatetime']:['tenantId','userId','stampCount','slipId','stampAt'];
  const csv=[columns.join(','),...rows.map(row=>columns.map(key=>{const value=(row as unknown as Record<string,unknown>)[key];return csvCell(value instanceof Date?value.toISOString().replace('T',' ').replace('Z',''):value);}).join(','))].join('\r\n');
  return new Response('\ufeff'+csv,{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':`attachment; filename="dcolar-${redemption?'redemptions':'stamps'}.csv"`,'Cache-Control':'no-store'}});
 }catch{return new Response('Invalid report filters or report unavailable.',{status:400});}
}
