import {requireSessionUser} from '@/lib/authz';
import {prisma} from '@/lib/prisma';
import {reportFilters} from '@/lib/report-filters';
import Topbar from '@/components/Topbar';
import StatCard from '@/components/StatCard';
import {fmtDateTime} from '@/lib/format';
export default async function Reports({searchParams}:{searchParams:Promise<Record<string,string|undefined>>}){
 const user=await requireSessionUser(),params=await searchParams;
 let filters;try{filters=reportFilters(params,user);}catch{return <div><Topbar title="Reports"/><p className="p-8">Choose valid dates, no more than one year apart. <a href="/dashboard/reports">Reset filters</a></p></div>;}
 const {date,tenantId,from,to}=filters;
 const [stamps,total,redemptions,rows]=await Promise.all([
  prisma.stamp.aggregate({where:{tenantId,stampAt:date},_sum:{stampCount:true}}),
  prisma.stamp.count({where:{tenantId,stampAt:date}}),
  prisma.giftRedeemHistory.count({where:{tenantId,redeemDatetime:date}}),
  prisma.stamp.findMany({where:{tenantId,stampAt:date},orderBy:{id:'desc'},take:100})
 ]);
 const query=new URLSearchParams({from,to,...(tenantId?{tenant:tenantId}:{})}).toString();
 return <div><Topbar title="Reports" subtitle="Stamp transactions and redemptions · Myanmar business time"/><div className="p-6 space-y-6">
 <form className="card p-4 grid gap-3 sm:flex sm:flex-wrap sm:items-end"><label>From<input className="input" type="date" name="from" defaultValue={from}/></label><label>To<input className="input" type="date" name="to" defaultValue={to}/></label>{user.role==='owner'&&<label>Shop ID<input className="input" name="tenant" defaultValue={tenantId}/></label>}<button className="btn-accent">Apply filters</button><a href="/dashboard/reports" className="btn-ghost">Reset filters</a></form>
 <div className="grid sm:grid-cols-3 gap-4"><StatCard label="Stamps issued" value={stamps._sum.stampCount??0}/><StatCard label="Stamp transactions" value={total}/><StatCard label="Gift redemptions" value={redemptions}/></div>
 <div className="flex flex-col sm:flex-row gap-3"><a className="btn-primary" href={`/api/reports?${query}&type=stamp`}>Export stamps CSV</a><a className="btn-primary" href={`/api/reports?${query}&type=redeem`}>Export redemptions CSV</a></div>
 <p className="text-sm">Showing the latest 100 stamp transactions. Exports include up to 5,000 rows; narrow the date range for larger reports. Administrative corrections are recorded in the audit trail.</p>
 <div className="card overflow-x-auto"><table className="table-shell"><thead><tr><th>Time</th><th>Shop</th><th>Customer</th><th>Stamps</th><th>Receipt</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{fmtDateTime(r.stampAt)}</td><td>{r.tenantId}</td><td>{r.userId}</td><td>{r.stampCount}</td><td>{r.slipId}</td></tr>)}</tbody></table>{!rows.length&&<p className="p-6">No stamps issued. Try a different date range or reset the filters.</p>}</div></div></div>;
}
