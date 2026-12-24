import ListPager from '@/components/ListPager';
import {parsePageParam} from '@/lib/pagination';
import Topbar from '@/components/Topbar';
import { prisma } from '@/lib/prisma';
import { fmtDateTime } from '@/lib/format';
import { requireSessionUser } from '@/lib/authz';
import ListFilters, { allShops, shopOptions, type FilterField } from '@/components/ListFilters';
import { normalizeListParams, redemptionFilters, type ListParams } from '@/lib/list-filters';

export const dynamic = 'force-dynamic';

export default async function RedemptionsPage({ searchParams: searchParamsPromise }: { searchParams: Promise<ListParams> }) {
  const searchParams=normalizeListParams(await searchParamsPromise);
  const page=parsePageParam(searchParams.page);
  const sessionUser = await requireSessionUser();
  const isOwner = sessionUser.role === 'owner';
  const shops = isOwner ? await shopOptions() : [];
  const filters: FilterField[] = [
    { name: 'q', label: 'Search redemptions', placeholder: 'User, gift, or slip ID' },
    { name: 'user', label: 'User ID', placeholder: 'Filter by user ID' },
    { name: 'gift', label: 'Gift', placeholder: 'Gift name or ID' },
    ...(isOwner ? [{ name: 'tenant', label: 'Shop', options: allShops(shops) }] : []),
    { name: 'from', label: 'From (UTC)', type: 'date' },
    { name: 'to', label: 'To (UTC)', type: 'date' },
  ];

  const redemptions = await prisma.giftRedeemHistory.findMany({
    where: redemptionFilters(searchParams, sessionUser),
    orderBy: { id: 'desc' },
    take: 51, skip:(page-1)*50,
  });

  return (
    <div>
      <Topbar title="Redemptions" subtitle={`${Math.min(50, redemptions.length)} on this page (up to 50)`} />
      <div className="p-6 lg:p-8 space-y-5">
        <ListFilters action="/dashboard/redemptions" params={searchParams} fields={filters} />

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
