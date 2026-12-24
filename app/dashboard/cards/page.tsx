import ListPager from '@/components/ListPager';
import {parsePageParam} from '@/lib/pagination';
import Link from 'next/link';
import Topbar from '@/components/Topbar';
import { prisma } from '@/lib/prisma';
import { fmtDateTime } from '@/lib/format';
import { requireSessionUser } from '@/lib/authz';

export const dynamic = 'force-dynamic';

const STATUS_MAP: Record<number, { label: string; cls: string }> = {
  1: { label: 'Active', cls: 'badge-ok' },
  2: { label: 'Full', cls: 'badge-warn' },
  3: { label: 'Used', cls: 'badge-muted' },
  4: { label: 'Expired', cls: 'badge-danger' },
};

export default async function CardsPage({ searchParams: searchParamsPromise }: { searchParams: Promise<{ page?:string; tenant?: string }> }) {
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

  const cards = await prisma.card.findMany({
    where,
    orderBy: { id: 'desc' },
    take: 51, skip:(page-1)*50,
  });

  return (
    <div>
      <Topbar title="Stamp Cards" subtitle={`${cards.length} on this page (up to 50)`} />
      <div className="p-6 lg:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {isOwner ? (
            <form action="/dashboard/cards" className="max-w-md flex-1">
              <input name="tenant" defaultValue={tenant} placeholder="Filter by tenant ID…" className="input" />
            </form>
          ) : (
            <div />
          )}
          {isOwner && (
            <Link href="/dashboard/cards/new" className="btn-accent whitespace-nowrap">
              + New card
            </Link>
          )}
        </div>

        <ListPager page={page} hasNext={cards.length>50} params={searchParams}/>
        <div className="card overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>Card</th>
                {isOwner && <th>Tenant</th>}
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
                  <td colSpan={isOwner ? 8 : 7} className="text-center text-ink-400 py-10">
                    No cards found.
                  </td>
                </tr>
              )}
              {cards.slice(0,50).map((c) => {
                const status = STATUS_MAP[c.cardStatusId] ?? { label: `#${c.cardStatusId}`, cls: 'badge-muted' };
                return (
                  <tr key={c.id}>
                    <td className="font-mono text-xs text-ink-500">{c.cardId || `#${c.id}`}</td>
                    {isOwner && <td>{c.tenantId}</td>}
                    <td className="font-mono text-xs">{c.userId}</td>
                    <td>
                      {c.stampCount ?? 0} / {(c.stampCount ?? 0) + c.stampRequire}
                    </td>
                    <td>
                      <span className={status.cls}>{status.label}</span>
                    </td>
                    <td className="text-ink-500">{fmtDateTime(c.createdAt)}</td>
                    <td className="text-ink-500">{fmtDateTime(c.expireDate)}</td>
                    <td>
                      <Link href={`/dashboard/cards/${c.id}`} className="text-stamp-600 text-sm hover:underline">
                        {isOwner ? 'History & manage' : 'History'}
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
