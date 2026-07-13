import Link from 'next/link';
import { Prisma } from '@prisma/client';
import Topbar from '@/components/Topbar';
import PaginationControls from '@/components/PaginationControls';
import { prisma } from '@/lib/prisma';
import { fmtDate, truncate } from '@/lib/format';
import { parsePageParam, parsePerPageParam, getPageMeta } from '@/lib/pagination';
import { requireSessionUser } from '@/lib/authz';

export const dynamic = 'force-dynamic';

const STATUS_OPTIONS = [
  { value: '0', label: 'Active' },
  { value: '1', label: 'Inactive' },
];

function getGiftStatusLabel(status: string | null | undefined) {
  const normalized = String(status ?? '').trim().toLowerCase();

  if (normalized === 'active' || normalized === '0') {
    return 'Active';
  }

  if (normalized === 'inactive' || normalized === '1') {
    return 'Inactive';
  }

  return status ? String(status) : 'Unknown';
}

export default async function GiftsPage({ searchParams }: { searchParams: { tenant?: string; description?: string; status?: string; page?: string; perPage?: string } }) {
  const sessionUser = await requireSessionUser();
  const isOwner = sessionUser.role === 'owner';
  const tenant = searchParams.tenant?.trim() || '';
  const description = searchParams.description?.trim() || '';
  const status = searchParams.status?.trim() || '';
  const statusFilterValue = status ? Number(status) : undefined;

  const filters: Prisma.GiftWhereInput[] = [];

  if (isOwner && tenant) {
    filters.push({ tenantId: { contains: tenant, mode: 'insensitive' } });
  }

  if (description) {
    filters.push({ description: { contains: description, mode: 'insensitive' } });
  }

  if (statusFilterValue === 0) {
    filters.push({
      OR: [
        { giftStatus: { equals: 'Active', mode: 'insensitive' } },
        { giftStatus: { equals: '0', mode: 'insensitive' } },
      ],
    });
  } else if (statusFilterValue === 1) {
    filters.push({
      OR: [
        { giftStatus: { equals: 'Inactive', mode: 'insensitive' } },
        { giftStatus: { equals: '1', mode: 'insensitive' } },
      ],
    });
  }

  const where: Prisma.GiftWhereInput | undefined = isOwner
    ? filters.length
      ? { AND: filters }
      : undefined
    : {
        tenantId: sessionUser.tenantId ?? '__none__',
        ...(filters.length ? { AND: filters } : {}),
      };

  const page = parsePageParam(searchParams.page);
  const perPage = parsePerPageParam(searchParams.perPage);
  const total = await prisma.gift.count({ where });
  const pageMeta = getPageMeta(total, page, perPage);

  const gifts = await prisma.gift.findMany({
    where,
    orderBy: { id: 'desc' },
    skip: (pageMeta.currentPage - 1) * perPage,
    take: perPage,
  });

  return (
    <div>
      <Topbar title="Gifts" subtitle={`Showing ${pageMeta.start}-${pageMeta.end} of ${total}`} />
      <div className="p-6 lg:p-8 space-y-5">
        <div className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            {isOwner ? (
              <form action="/dashboard/gifts" className="flex flex-1 flex-wrap gap-3 items-end" method="get">
                <input
                  name="tenant"
                  defaultValue={tenant}
                  placeholder="Filter by tenant ID…"
                  className="input min-w-[220px] flex-1"
                />
                <input
                  name="description"
                  defaultValue={description}
                  placeholder="Description"
                  className="input min-w-[220px] flex-1"
                />
                <select name="status" defaultValue={status} className="input min-w-[160px] flex-1">
                  <option value="">All status</option>
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <button type="submit" className="btn-ghost border border-ink-200">
                  Filter
                </button>
              </form>
            ) : (
              <div />
            )}
            {isOwner && (
              <Link href="/dashboard/gifts/new" className="btn-accent whitespace-nowrap">
                + New gift
              </Link>
            )}
          </div>

          <div className="flex justify-center">
            <PaginationControls
              basePath="/dashboard/gifts"
              params={{ tenant: tenant || undefined, description: description || undefined, status: status || undefined }}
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
                <th>Gift</th>
                {isOwner && <th>Tenant</th>}
                <th>Description</th>
                <th>Stamps required</th>
                <th>Status</th>
                <th>Added</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {gifts.length === 0 && (
                <tr>
                  <td colSpan={isOwner ? 7 : 6} className="text-center text-ink-400 py-10">
                    No gifts found.
                  </td>
                </tr>
              )}
              {gifts.map((g) => (
                <tr key={g.id}>
                  <td className="font-medium text-ink-900">{g.name}</td>
                  {isOwner && <td>{g.tenantId}</td>}
                  <td className="text-ink-500">{truncate(g.description, 60)}</td>
                  <td>{g.requireCard}</td>
                  <td>
                    <span className="badge-muted font-mono">{getGiftStatusLabel(g.giftStatus)}</span>
                  </td>
                  <td className="text-ink-500">{fmtDate(g.createdAt)}</td>
                  <td>
                    <Link href={`/dashboard/gifts/${g.id}`} className="text-stamp-600 text-sm hover:underline">
                      {isOwner ? 'Manage' : 'View'}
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
