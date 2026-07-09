import Topbar from '@/components/Topbar';
import { prisma } from '@/lib/prisma';
import { fmtDateTime } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function RedemptionsPage({ searchParams }: { searchParams: { tenant?: string } }) {
  const tenant = searchParams.tenant?.trim() || '';

  const redemptions = await prisma.giftRedeemHistory.findMany({
    where: tenant ? { tenantId: { contains: tenant, mode: 'insensitive' } } : undefined,
    orderBy: { id: 'desc' },
    take: 200,
  });

  return (
    <div>
      <Topbar title="Redemptions" subtitle={`${redemptions.length} shown (max 200)`} />
      <div className="p-6 lg:p-8 space-y-5">
        <form action="/dashboard/redemptions" className="max-w-md">
          <input name="tenant" defaultValue={tenant} placeholder="Filter by tenant ID…" className="input" />
        </form>

        <div className="card overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>Redeemed</th>
                <th>Tenant</th>
                <th>User</th>
                <th>Gift</th>
                <th>Slip ID</th>
              </tr>
            </thead>
            <tbody>
              {redemptions.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center text-ink-400 py-10">
                    No redemptions found.
                  </td>
                </tr>
              )}
              {redemptions.map((r) => (
                <tr key={r.id}>
                  <td className="text-ink-500 font-mono text-xs">{fmtDateTime(r.redeemDatetime)}</td>
                  <td>{r.tenantId}</td>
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
