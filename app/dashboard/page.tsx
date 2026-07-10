import Topbar from '@/components/Topbar';
import StatCard from '@/components/StatCard';
import { prisma } from '@/lib/prisma';
import { fmtDateTime } from '@/lib/format';
import { requireSessionUser } from '@/lib/authz';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function OverviewPage() {
  const sessionUser = await requireSessionUser();

  if (sessionUser.role === 'owner') {
    return <AdminOverview />;
  }
  return <TenantOverview tenantId={sessionUser.tenantId} />;
}

async function AdminOverview() {
  const [
    tenantCount,
    branchCount,
    userCount,
    activeCardCount,
    giftCount,
    redemptionCount,
    recentTenants,
    recentRedemptions,
  ] = await Promise.all([
    prisma.tenant.count({ where: { deleteFlag: { not: 1 } } }),
    prisma.tenantAddress.count({ where: { deleteFlag: { not: 1 } } }),
    prisma.user.count({ where: { deleteFlag: { not: 1 } } }),
    prisma.card.count({ where: { cardStatusId: { in: [1, 2] } } }), // ACTIVE, FULL
    prisma.gift.count(),
    prisma.giftRedeemHistory.count(),
    prisma.tenant.findMany({
      take: 5,
      orderBy: { id: 'desc' },
      include: { businessCategory: true },
    }),
    prisma.giftRedeemHistory.findMany({
      take: 6,
      orderBy: { id: 'desc' },
    }),
  ]);

  return (
    <div>
      <Topbar title="Overview" subtitle="Network health across all merchants" />

      <div className="p-6 lg:p-8 space-y-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Merchants" value={tenantCount} hint="active tenants" accent />
          <StatCard label="Branches" value={branchCount} hint="registered addresses" />
          <StatCard label="Customers" value={userCount} hint="registered users" />
          <StatCard label="Active cards" value={activeCardCount} hint="in progress or full" />
          <StatCard label="Gifts in catalog" value={giftCount} />
          <StatCard label="Total redemptions" value={redemptionCount} />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card">
            <div className="px-5 py-4 border-b border-ink-100 flex items-center justify-between">
              <h2 className="font-semibold text-ink-900">Newest merchants</h2>
              <Link href="/dashboard/tenants" className="text-sm text-stamp-600 hover:underline">
                View all
              </Link>
            </div>
            <ul className="divide-y divide-ink-50">
              {recentTenants.length === 0 && (
                <li className="px-5 py-6 text-sm text-ink-400">No tenants yet.</li>
              )}
              {recentTenants.map((t) => (
                <li key={t.id} className="px-5 py-3.5 flex items-center justify-between">
                  <div>
                    <Link
                      href={`/dashboard/tenants/${t.id}`}
                      className="text-sm font-medium text-ink-800 hover:text-stamp-600"
                    >
                      {t.tenantName}
                    </Link>
                    <div className="text-xs text-ink-400">{t.businessCategory.name}</div>
                  </div>
                  <span className={`badge-${t.deleteFlag === 1 ? 'danger' : 'ok'}`}>
                    {t.deleteFlag === 1 ? 'Disabled' : 'Active'}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card">
            <div className="px-5 py-4 border-b border-ink-100 flex items-center justify-between">
              <h2 className="font-semibold text-ink-900">Recent redemptions</h2>
              <Link href="/dashboard/redemptions" className="text-sm text-stamp-600 hover:underline">
                View all
              </Link>
            </div>
            <ul className="divide-y divide-ink-50">
              {recentRedemptions.length === 0 && (
                <li className="px-5 py-6 text-sm text-ink-400">No redemptions yet.</li>
              )}
              {recentRedemptions.map((r) => (
                <li key={r.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-ink-800">Gift #{r.giftId}</span>
                    <span className="text-xs text-ink-400 font-mono">{fmtDateTime(r.redeemDatetime)}</span>
                  </div>
                  <div className="text-xs text-ink-400 mt-0.5">
                    user {r.userId} · tenant {r.tenantId}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

async function TenantOverview({ tenantId }: { tenantId: string | null }) {
  if (!tenantId) {
    return (
      <div>
        <Topbar title="Overview" subtitle="No shop linked to this account" />
        <div className="p-6 lg:p-8">
          <div className="card p-8 text-center text-ink-500">
            This account isn&apos;t linked to a merchant yet (no row in{' '}
            <code className="font-mono">user_tenant</code>). Ask an admin to add one.
          </div>
        </div>
      </div>
    );
  }

  const tenant = await prisma.tenant.findFirst({ where: { tenantId } });

  const [branchCount, memberCount, activeCardCount, giftCount, redemptionCount, branches, recentRedemptions] =
    await Promise.all([
      prisma.tenantAddress.count({ where: { tenantId, deleteFlag: { not: 1 } } }),
      (async () => {
        const stampUsers = await prisma.stamp.findMany({
          where: { tenantId },
          select: { userId: true },
          distinct: ['userId'],
        });

        return prisma.user.count({
          where: {
            userId: { in: stampUsers.map((entry) => entry.userId) },
            role: { not: 'tenant' },
            deleteFlag: { not: 1 },
          },
        });
      })(),
      prisma.card.count({ where: { tenantId, cardStatusId: { in: [1, 2] } } }),
      prisma.gift.count({ where: { tenantId } }),
      prisma.giftRedeemHistory.count({ where: { tenantId } }),
      prisma.tenantAddress.findMany({ where: { tenantId, deleteFlag: { not: 1 } }, orderBy: { id: 'asc' } }),
      prisma.giftRedeemHistory.findMany({ where: { tenantId }, take: 6, orderBy: { id: 'desc' } }),
    ]);

  return (
    <div>
      <Topbar title={tenant?.tenantName ?? 'Overview'} subtitle="Your shop's performance" />

      <div className="p-6 lg:p-8 space-y-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Branches" value={branchCount} accent />
          <StatCard label="Members" value={memberCount} hint="customers who joined your shop" />
          <StatCard label="Active cards" value={activeCardCount} />
          <StatCard label="Gifts listed" value={giftCount} />
          <StatCard label="Total redemptions" value={redemptionCount} />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="card">
            <div className="px-5 py-4 border-b border-ink-100 flex items-center justify-between">
              <h2 className="font-semibold text-ink-900">Your branches</h2>
              <Link href="/dashboard/my-shop" className="text-sm text-stamp-600 hover:underline">
                View all
              </Link>
            </div>
            <ul className="divide-y divide-ink-50">
              {branches.length === 0 && <li className="px-5 py-6 text-sm text-ink-400">No branches yet.</li>}
              {branches.map((b) => (
                <li key={b.id} className="px-5 py-3.5">
                  <div className="text-sm font-medium text-ink-800">{b.branchName}</div>
                  <div className="text-xs text-ink-400 mt-0.5">{b.branchAddress || 'No address on file'}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className="card">
            <div className="px-5 py-4 border-b border-ink-100 flex items-center justify-between">
              <h2 className="font-semibold text-ink-900">Recent redemptions</h2>
              <Link href="/dashboard/redemptions" className="text-sm text-stamp-600 hover:underline">
                View all
              </Link>
            </div>
            <ul className="divide-y divide-ink-50">
              {recentRedemptions.length === 0 && (
                <li className="px-5 py-6 text-sm text-ink-400">No redemptions yet.</li>
              )}
              {recentRedemptions.map((r) => (
                <li key={r.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-ink-800">Gift #{r.giftId}</span>
                    <span className="text-xs text-ink-400 font-mono">{fmtDateTime(r.redeemDatetime)}</span>
                  </div>
                  <div className="text-xs text-ink-400 mt-0.5">user {r.userId}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
