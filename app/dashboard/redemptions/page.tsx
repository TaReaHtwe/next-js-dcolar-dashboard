import Topbar from '@/components/Topbar';
import PaginationControls from '@/components/PaginationControls';
import { prisma } from '@/lib/prisma';
import { fmtDateTime } from '@/lib/format';
import { parsePageParam, parsePerPageParam, getPageMeta } from '@/lib/pagination';
import { requireSessionUser } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function RedemptionsPage({ searchParams }: { searchParams: { tenant?: string; page?: string; perPage?: string } }) {
  const sessionUser = await requireSessionUser();
  const isOwner = sessionUser.role === 'owner';
  const tenant = searchParams.tenant?.trim() || '';

  const where = isOwner
    ? tenant
      ? { tenantId: { contains: tenant, mode: 'insensitive' as const } }
      : undefined
    : { tenantId: sessionUser.tenantId ?? '__none__' };

  const page = parsePageParam(searchParams.page);
  const perPage = parsePerPageParam(searchParams.perPage);
  const total = await prisma.giftRedeemHistory.count({ where });
  const pageMeta = getPageMeta(total, page, perPage);

  const redemptions = await prisma.giftRedeemHistory.findMany({
    where,
    orderBy: { id: 'desc' },
    skip: (pageMeta.currentPage - 1) * perPage,
    take: perPage,
  });

  return (
    <div>
      <Topbar title="Redemptions" subtitle={`Showing ${pageMeta.start}-${pageMeta.end} of ${total}`} />
      <div className="p-6 lg:p-8 space-y-5">
        <div className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            {isOwner ? (
              <form action="/dashboard/redemptions" className="flex flex-1 flex-wrap gap-3 items-end" method="get">
                <input
                  name="tenant"
                  defaultValue={tenant}
                  placeholder="Filter by tenant ID…"
                  className="input min-w-[220px] flex-1"
                />
                <button type="submit" className="btn-ghost border border-ink-200">
                  Filter
                </button>
              </form>
            ) : (
              <div />
            )}
          </div>

          <div className="flex justify-center">
            <PaginationControls
              basePath="/dashboard/redemptions"
              params={{ tenant: tenant || undefined }}
              page={pageMeta.currentPage}
              perPage={perPage}
              totalPages={pageMeta.totalPages}
              total={total}
            />
          </div>
        </div>

      
        <div className="card overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>Redeemed</th>
                {isOwner && <th>Tenant</th>}
                <th>User</th>
                <th>Gift</th>
                <th>Slip ID</th>
              </tr>
            </thead>
            <tbody>
              {redemptions.length === 0 && (
                <tr>
                  <td colSpan={isOwner ? 5 : 4} className="text-center text-ink-400 py-10">
                    No redemptions found.
                  </td>
                </tr>
              )}
              {redemptions.map((r) => (
                <tr key={r.id}>
                  <td className="text-ink-500 font-mono text-xs">{fmtDateTime(r.redeemDatetime)}</td>
                  {isOwner && <td>{r.tenantId}</td>}
                  <td className="font-mono text-xs">{r.userId}</td>
                  <td>{r.giftId}</td>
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
