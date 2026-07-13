import Link from 'next/link';
import { Prisma } from '@prisma/client';
import Topbar from '@/components/Topbar';
import PaginationControls from '@/components/PaginationControls';
import { prisma } from '@/lib/prisma';
import { fmtDateTime } from '@/lib/format';
import { parsePageParam, parsePerPageParam, getPageMeta } from '@/lib/pagination';
import { requireSessionUser } from '@/lib/authz';

export const dynamic = 'force-dynamic';

const STATUS_MAP: Record<number, { label: string; cls: string }> = {
  1: { label: 'Active', cls: 'badge-ok' },
  2: { label: 'Full', cls: 'badge-warn' },
  3: { label: 'Used', cls: 'badge-muted' },
  4: { label: 'Expired', cls: 'badge-danger' },
};

export default async function CardsPage({ searchParams }: { searchParams: { tenant?: string; user?: string; username?: string; status?: string; page?: string; perPage?: string } }) {
  const sessionUser = await requireSessionUser();
  const isOwner = sessionUser.role === 'owner';
  const tenant = searchParams.tenant?.trim() || '';
  const user = searchParams.user?.trim() || '';
  const username = searchParams.username?.trim() || '';
  const status = searchParams.status?.trim() || '';
  const statusFilterValue = status ? Number(status) : undefined;

  const cardFilters: Prisma.CardWhereInput[] = [];

  if (isOwner && tenant) {
    cardFilters.push({ tenantId: { contains: tenant, mode: 'insensitive' } });
  }

  if (user) {
    cardFilters.push({ userId: { contains: user, mode: 'insensitive' } });
  }

  if (statusFilterValue) {
    cardFilters.push({ cardStatusId: statusFilterValue });
  }

  let usernameFilter: Prisma.CardWhereInput | undefined;
  if (username) {
    const matchingUsers = await prisma.user.findMany({
      where: { username: { contains: username, mode: 'insensitive' } },
      select: { userId: true },
    });

    const matchingUserIds = matchingUsers.map((userRecord) => userRecord.userId);
    usernameFilter = matchingUserIds.length ? { userId: { in: matchingUserIds } } : { userId: '__none__' };
    cardFilters.push(usernameFilter);
  }

  const where: Prisma.CardWhereInput | undefined = isOwner
    ? cardFilters.length
      ? { AND: cardFilters }
      : undefined
    : {
        tenantId: sessionUser.tenantId ?? '__none__',
        ...(cardFilters.length ? { AND: cardFilters } : {}),
      };

  const page = parsePageParam(searchParams.page);
  const perPage = parsePerPageParam(searchParams.perPage);

  const total = await prisma.card.count({ where });
  const pageMeta = getPageMeta(total, page, perPage);

  const cards = await prisma.card.findMany({
    where,
    orderBy: { id: 'desc' },
    skip: (pageMeta.currentPage - 1) * perPage,
    take: perPage,
  });

  const userIds = cards.map((card) => card.userId);
  const users = userIds.length
    ? await prisma.user.findMany({
        where: { userId: { in: userIds } },
        select: { userId: true, username: true },
      })
    : [];

  const usernameByUserId = new Map(users.map((user) => [user.userId, user.username]));

  return (
    <div>
      <Topbar title="Stamp Cards" subtitle={`Showing ${pageMeta.start}-${pageMeta.end} of ${total}`} />
      <div className="p-6 lg:p-8 space-y-5">
        <div className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            {isOwner ? (
              <form action="/dashboard/cards" className="flex flex-1 flex-wrap gap-3 items-end" method="get">
                <input
                  name="tenant"
                  defaultValue={tenant}
                  placeholder="Tenant ID"
                  className="input min-w-[180px] flex-1"
                />
                <input
                  name="user"
                  defaultValue={user}
                  placeholder="User"
                  className="input min-w-[180px] flex-1"
                />
                <input
                  name="username"
                  defaultValue={username}
                  placeholder="User name"
                  className="input min-w-[180px] flex-1"
                />
                <select name="status" defaultValue={status} className="input min-w-[150px] flex-1">
                  <option value="">All status</option>
                  <option value="1">Active</option>
                  <option value="2">Full</option>
                  <option value="3">Used</option>
                  <option value="4">Expired</option>
                </select>
                <button type="submit" className="btn-ghost border border-ink-200">
                  Filter
                </button>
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

          <div className="flex justify-center">
            <PaginationControls
              basePath="/dashboard/cards"
              params={{ tenant: tenant || undefined, user: user || undefined, username: username || undefined, status: status || undefined }}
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
                <th>Card</th>
                {isOwner && <th>Tenant</th>}
                <th>User</th>
                <th>User name</th>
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
                  <td colSpan={isOwner ? 9 : 8} className="text-center text-ink-400 py-10">
                    No cards found.
                  </td>
                </tr>
              )}
              {cards.map((c) => {
                const status = STATUS_MAP[c.cardStatusId] ?? { label: `#${c.cardStatusId}`, cls: 'badge-muted' };
                return (
                  <tr key={c.id}>
                    <td className="font-mono text-xs text-ink-500">{c.cardId || `#${c.id}`}</td>
                    {isOwner && <td>{c.tenantId}</td>}
                    <td className="font-mono text-xs">{c.userId}</td>
                    <td>{usernameByUserId.get(c.userId) || '—'}</td>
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
                        {isOwner ? 'Manage' : 'View'}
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
