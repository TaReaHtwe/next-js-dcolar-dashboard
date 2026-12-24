import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Prisma } from '@prisma/client';
import Topbar from '@/components/Topbar';
import ListPager from '@/components/ListPager';
import { requireAdmin } from '@/lib/authz';
import { prisma } from '@/lib/prisma';
import { parsePageParam } from '@/lib/pagination';
import { noticeTime } from '@/lib/notification-audience';

type Recipient = {username:string; suffix:string; role:string; total:number};
export default async function Audience({params,searchParams}:{
  params:Promise<{kind:string;id:string}>;searchParams:Promise<{page?:string}>
}) {
  await requireAdmin();
  const {kind,id}=await params;
  if(!['template','history'].includes(kind) || !/^[1-9][0-9]{0,18}$/.test(id)) notFound();
  const template=kind==='template';
  if(BigInt(id)>BigInt(template?'2147483647':'9223372036854775807')) notFound();
  const page=Math.max(1,Math.min(100000,parsePageParam((await searchParams).page)));
  const [item]=await prisma.$queryRaw<{title:string;everyone:boolean;sent:Date|null}[]>(template
    ? Prisma.sql`SELECT template_name AS title,is_everyone AS everyone,NULL::timestamptz AS sent FROM noti_template WHERE id=${Number(id)} AND delete_flag=0`
    : Prisma.sql`SELECT title,is_broadcast AS everyone,notified_date AS sent FROM notice_history WHERE id=${BigInt(id)}`);
  if(!item)notFound();
  const source=template
    ? Prisma.sql`template_recipient WHERE template_row_id=${Number(id)}`
    : Prisma.sql`notice_recipient WHERE notice_id=${BigInt(id)}`;
  const rows=item.everyone?[]:await prisma.$queryRaw<Recipient[]>`
    SELECT u.username, right(u.user_id,4) AS suffix,u.role,count(*) over()::integer AS total
    FROM (SELECT user_id FROM ${source}) a JOIN "user" u ON u.user_id=a.user_id
    ORDER BY u.username,u.id LIMIT 51 OFFSET ${(page-1)*50}`;
  if(!rows.length && page>1)notFound();
  return <div>
    <Topbar title={template?'Template audience':'Notification recipients'} subtitle={template?'Current configuration':noticeTime(item.sent)+' · Myanmar time'}/>
    <div className="p-5 lg:p-8 max-w-4xl space-y-5">
      <Link className="text-stamp-600 hover:underline" href="/dashboard/notifications">← Notifications</Link>
      <section className="card overflow-hidden">
        <div className="p-5 space-y-2">
          <h2 className="text-lg font-semibold break-words">{item.title || 'Untitled'} · #{id}</h2>
          <strong>{item.everyone?'Everyone':(rows[0]?.total??0)+' named recipients'}</strong>
          <p className="text-sm text-ink-600">{template?'Saved audience only. Each send can use different recipients.':
            item.everyone?'This inbox broadcast has no saved list of individual accounts.':
            'Accounts targeted by this inbox entry. Names and masked IDs reflect current account details.'}</p>
          <p className="text-sm text-ink-500">Audience membership does not confirm push delivery or opens.</p>
        </div>
        {rows.length>0 && <><table className="table-shell">
          <thead><tr><th>Account</th><th>Role</th></tr></thead>
          <tbody>{rows.slice(0,50).map((r,i)=><tr key={i}><td className="break-all">{r.username}
            <div className="text-xs text-ink-500">•••• {r.suffix}</div></td><td>{r.role}</td></tr>)}</tbody>
        </table><div className="px-5"><ListPager page={page} hasNext={rows.length>50} params={{}}/></div></>}
      </section>
    </div>
  </div>;
}
