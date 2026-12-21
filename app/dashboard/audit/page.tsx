import {requireAdmin} from '@/lib/authz';
import {apiRequest} from '@/lib/api';
import {fmtDateTime} from '@/lib/format';
import Topbar from '@/components/Topbar';
export default async function Audit({searchParams}:{searchParams:Promise<{page?:string}>}){
 await requireAdmin();const params=await searchParams;const page=Math.max(0,Number(params.page)||0);
 const {data}=await apiRequest(`admin/audit?page=${page}`);
 return <div><Topbar title="Audit trail" subtitle="Who changed what, when, and why"/><div className="p-6 space-y-4">{data.map((row:Record<string,any>)=><details key={row.id} className="card p-4"><summary>{fmtDateTime(row.created_at)} (Myanmar) · {row.actor} · {row.action} {row.entity} #{row.record_id} — {row.reason}</summary><div className="grid md:grid-cols-2 gap-4 mt-4"><pre className="overflow-auto text-xs">{JSON.stringify(row.before_data?.value?JSON.parse(row.before_data.value):row.before_data,null,2)}</pre><pre className="overflow-auto text-xs">{JSON.stringify(row.after_data?.value?JSON.parse(row.after_data.value):row.after_data,null,2)}</pre></div></details>)}{!data.length&&<p>No changes recorded.</p>}<div className="flex gap-4">{page>0&&<a href={`?page=${page-1}`}>Previous</a>}{data.length===50&&<a href={`?page=${page+1}`}>Next</a>}</div></div></div>;
}
