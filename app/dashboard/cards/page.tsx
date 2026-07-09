import Link from 'next/link';
import Topbar from '@/components/Topbar';
import { prisma } from '@/lib/prisma';
import { fmtDateTime } from '@/lib/format';

export const dynamic = 'force-dynamic';

const STATUS_MAP: Record<number, { label: string; cls: string }> = {
  1: { label: 'Active', cls: 'badge-ok' },
  2: { label: 'Full', cls: 'badge-warn' },
  3: { label: 'Used', cls: 'badge-muted' },
  4: { label: 'Expired', cls: 'badge-danger' },
};

export default async function CardsPage({ searchParams }: { searchParams: { tenant?: string } }) {
  const tenant = searchParams.tenant?.trim() || '';

  const cards = await prisma.card.findMany({
    where: tenant ? { tenantId: { contains: tenant, mode: 'insensitive' } } : undefined,
    orderBy: { id: 'desc' },
    take: 200,
  });

  return (
    <div>
      <Topbar title="Stamp Cards" subtitle={`${cards.length} shown (max 200)`} />
      <div className="p-6 lg:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <form action="/dashboard/cards" className="max-w-md flex-1">
            <input name="tenant" defaultValue={tenant} placeholder="Filter by tenant ID…" className="input" />
          </form>
          <Link href="/dashboard/cards/new" className="btn-accent whitespace-nowrap">
            + New card
          </Link>
        </div>

        <div className="card overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>Card</th>
                <th>Tenant</th>
                <th>User</th>
                <th>Progress</th>
                <th>Status</th>
                <th>Issued</th>
                <th>Expires</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {cards.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center text-ink-400 py-10">
                    No cards found.
                  </td>
                </tr>
              )}
              {cards.map((c) => {
                const status = STATUS_MAP[c.cardStatusId] ?? { label: `#${c.cardStatusId}`, cls: 'badge-muted' };
                return (
                  <tr key={c.id}>
                    <td className="font-mono text-xs text-ink-500">{c.cardId || `#${c.id}`}</td>
                    <td>{c.tenantId}</td>
                    <td className="font-mono text-xs">{c.userId}</td>
                    <td>
                      {c.stampCount ?? 0} / {c.stampRequire}
                    </td>
                    <td>
                      <span className={status.cls}>{status.label}</span>
                    </td>
                    <td className="text-ink-500">{fmtDateTime(c.createdAt)}</td>
                    <td className="text-ink-500">{fmtDateTime(c.expireDate)}</td>
                    <td>
                      <Link href={`/dashboard/cards/${c.id}`} className="text-stamp-600 text-sm hover:underline">
                        Manage
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
