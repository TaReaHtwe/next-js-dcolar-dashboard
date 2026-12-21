import ListPager from '@/components/ListPager';
import {parsePageParam} from '@/lib/pagination';
import Link from 'next/link';
import Topbar from '@/components/Topbar';
import { prisma } from '@/lib/prisma';
import { fmtDate, truncate } from '@/lib/format';
import { requireSessionUser } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function GiftsPage({ searchParams: searchParamsPromise }: { searchParams: Promise<{ page?:string; tenant?: string }> }) {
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

  const gifts = await prisma.gift.findMany({
    where,
    orderBy: { id: 'desc' },
    take: 51, skip:(page-1)*50,
  });

  return (
    <div>
      <Topbar title="Gifts" subtitle={`${gifts.length} on this page (up to 50)`} />
      <div className="p-6 lg:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {isOwner ? (
            <form action="/dashboard/gifts" className="max-w-md flex-1">
              <input name="tenant" defaultValue={tenant} placeholder="Filter by tenant ID…" className="input" />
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

        <ListPager page={page} hasNext={gifts.length>50} params={searchParams}/>
        <div className="card overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>Gift</th>
                {isOwner && <th>Tenant</th>}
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
                  <td colSpan={isOwner ? 7 : 6} className="text-center text-ink-400 py-10">
                    No gifts found.
                  </td>
                </tr>
              )}
              {gifts.slice(0,50).map((g) => (
                <tr key={g.id}>
                  <td className="font-medium text-ink-900">{g.name}</td>
                  {isOwner && <td>{g.tenantId}</td>}
                  <td className="text-ink-500">{truncate(g.description, 60)}</td>
                  <td>{g.requireCard}</td>
                  <td>
                    <span className="badge-muted font-mono">{g.giftStatus}</span>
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
