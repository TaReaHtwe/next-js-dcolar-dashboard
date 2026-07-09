import Link from 'next/link';
import Topbar from '@/components/Topbar';
import { prisma } from '@/lib/prisma';
import { fmtDate, truncate } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function GiftsPage({ searchParams }: { searchParams: { tenant?: string } }) {
  const tenant = searchParams.tenant?.trim() || '';

  const gifts = await prisma.gift.findMany({
    where: tenant ? { tenantId: { contains: tenant, mode: 'insensitive' } } : undefined,
    orderBy: { id: 'desc' },
    take: 200,
  });

  return (
    <div>
      <Topbar title="Gifts" subtitle={`${gifts.length} shown (max 200)`} />
      <div className="p-6 lg:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <form action="/dashboard/gifts" className="max-w-md flex-1">
            <input name="tenant" defaultValue={tenant} placeholder="Filter by tenant ID…" className="input" />
          </form>
          <Link href="/dashboard/gifts/new" className="btn-accent whitespace-nowrap">
            + New gift
          </Link>
        </div>

        <div className="card overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>Gift</th>
                <th>Tenant</th>
                <th>Description</th>
                <th>Stamps required</th>
                <th>Status code</th>
                <th>Added</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {gifts.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-ink-400 py-10">
                    No gifts found.
                  </td>
                </tr>
              )}
              {gifts.map((g) => (
                <tr key={g.id}>
                  <td className="font-medium text-ink-900">{g.name}</td>
                  <td>{g.tenantId}</td>
                  <td className="text-ink-500">{truncate(g.description, 60)}</td>
                  <td>{g.requireCard}</td>
                  <td>
                    <span className="badge-muted font-mono">{g.giftStatus}</span>
                  </td>
                  <td className="text-ink-500">{fmtDate(g.createdAt)}</td>
                  <td>
                    <Link href={`/dashboard/gifts/${g.id}`} className="text-stamp-600 text-sm hover:underline">
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
