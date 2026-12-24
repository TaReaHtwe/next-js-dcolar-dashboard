import ListPager from '@/components/ListPager';
import {parsePageParam} from '@/lib/pagination';
import Link from 'next/link';
import Topbar from '@/components/Topbar';
import { prisma } from '@/lib/prisma';
import { fmtDateTime } from '@/lib/format';
import { requireSessionUser } from '@/lib/authz';
import ListFilters, { allShops, shopOptions, type FilterField } from '@/components/ListFilters';
import { normalizeListParams, cardFilters, type ListParams } from '@/lib/list-filters';

export const dynamic = 'force-dynamic';

const STATUS_MAP: Record<number, { label: string; cls: string }> = {
  1: { label: 'Active', cls: 'badge-ok' },
  2: { label: 'Full', cls: 'badge-warn' },
  3: { label: 'Used', cls: 'badge-muted' },
  4: { label: 'Expired', cls: 'badge-danger' },
};

export default async function CardsPage({ searchParams: searchParamsPromise }: { searchParams: Promise<ListParams> }) {
  const searchParams=normalizeListParams(await searchParamsPromise);
  const page=parsePageParam(searchParams.page);
  const sessionUser = await requireSessionUser();
  const isOwner = sessionUser.role === 'owner';
  const shops = isOwner ? await shopOptions() : [];
  const filters: FilterField[] = [
    { name: 'q', label: 'Search cards', placeholder: 'Card ID, user ID, or tenant ID' },
    { name: 'user', label: 'User ID', placeholder: 'Filter by user ID' },
    ...(isOwner ? [{ name: 'tenant', label: 'Shop', options: allShops(shops) }] : []),
    { name: 'status', label: 'Card status', options: [{ value: '', label: 'All statuses' }, ...Object.entries(STATUS_MAP).map(([value, status]) => ({ value, label: status.label }))] },
  ];

  const cards = await prisma.card.findMany({
    where: cardFilters(searchParams, sessionUser),
    orderBy: { id: 'desc' },
    take: 51, skip:(page-1)*50,
  });

  return (
    <div>
      <Topbar title="Stamp Cards" subtitle={`${Math.min(50, cards.length)} on this page (up to 50)`} />
      <div className="p-6 lg:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div />
          {isOwner && (
            <Link href="/dashboard/cards/new" className="btn-accent whitespace-nowrap">
              + New card
            </Link>
          )}
        </div>
        <ListFilters action="/dashboard/cards" params={searchParams} fields={filters} />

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
