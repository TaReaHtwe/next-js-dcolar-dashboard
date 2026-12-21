import ListPager from '@/components/ListPager';
import {parsePageParam} from '@/lib/pagination';
import Topbar from '@/components/Topbar';
import { prisma } from '@/lib/prisma';
import { fmtDateTime } from '@/lib/format';
import { requireSessionUser } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function RedemptionsPage({ searchParams: searchParamsPromise }: { searchParams: Promise<{ page?:string; tenant?: string }> }) {
  const searchParams=await searchParamsPromise;
  const page=parsePageParam(searchParams.page);
  const sessionUser = await requireSessionUser();
  const isOwner = sessionUser.role === 'owner';
  const tenant = searchParams.tenant?.trim() || '';

  const where = isOwner
    ? tenant
      ? { tenantId: { contains: tenant, mode: 'insensitive' as const } }
      : undefined
    : { tenantId: sessionUser.tenantId ?? '__none__' };

  const redemptions = await prisma.giftRedeemHistory.findMany({
    where,
    orderBy: { id: 'desc' },
    take: 51, skip:(page-1)*50,
  });

  return (
    <div>
      <Topbar title="Redemptions" subtitle={`${redemptions.length} on this page (up to 50)`} />
      <div className="p-6 lg:p-8 space-y-5">
        {isOwner && (
          <form action="/dashboard/redemptions" className="max-w-md">
            <input name="tenant" defaultValue={tenant} placeholder="Filter by tenant ID…" className="input" />
          </form>
        )}

        <ListPager page={page} hasNext={redemptions.length>50} params={searchParams}/>
        <div className="card overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>Redeemed</th>
                {isOwner && <th>Tenant</th>}
                <th>User</th>
                <th>Gift</th><th>Cards used</th>
                <th>Slip ID</th>
              </tr>
            </thead>
            <tbody>
              {redemptions.length === 0 && (
                <tr>
                  <td colSpan={isOwner ? 6 : 5} className="text-center text-ink-400 py-10">
                    No redemptions found.
                  </td>
                </tr>
              )}
              {redemptions.slice(0,50).map((r) => (
                <tr key={r.id}>
                  <td className="text-ink-500 font-mono text-xs">{fmtDateTime(r.redeemDatetime)}</td>
                  {isOwner && <td>{r.tenantId}</td>}
                  <td className="font-mono text-xs">{r.userId}</td>
                  <td>{r.giftName || r.giftId}</td><td>{r.redeemCard ?? 'Legacy receipt'}</td>
                  <td className="font-mono text-xs text-ink-400">{r.slipId || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
