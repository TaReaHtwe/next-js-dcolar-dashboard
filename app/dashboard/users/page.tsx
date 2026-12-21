import ListPager from '@/components/ListPager';
import {parsePageParam} from '@/lib/pagination';
import Link from 'next/link';
import Topbar from '@/components/Topbar';
import { prisma } from '@/lib/prisma';
import { fmtDate } from '@/lib/format';
import { requireSessionUser } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function UsersPage({ searchParams: searchParamsPromise }: { searchParams: Promise<{ page?:string; q?: string }> }) {
  const searchParams=await searchParamsPromise;
  const page=parsePageParam(searchParams.page);
  const sessionUser = await requireSessionUser();
  const isOwner = sessionUser.role === 'owner';
  const q = searchParams.q?.trim() || '';

  let scopedUserIds: string[] | null = null;
  if (!isOwner) {
    // Tenant staff may only see customers who have actually collected a
    // stamp at their shop — never the full customer base.
    if (!sessionUser.tenantId) {
      scopedUserIds = [];
    } else {
      const stampers = await prisma.stamp.findMany({
        where: { tenantId: sessionUser.tenantId },
        select: { userId: true },
        distinct: ['userId'],
      });
      scopedUserIds = stampers.map((s) => s.userId);
    }
  }

  const users = await prisma.user.findMany({
    where: {
      AND: [
        scopedUserIds !== null ? { userId: { in: scopedUserIds } } : {},
        q
          ? {
              OR: [
                { username: { contains: q, mode: 'insensitive' } },
                { userId: { contains: q, mode: 'insensitive' } },
                { region: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {},
      ],
    },
    orderBy: { id: 'desc' },
    take: 51, skip:(page-1)*50,
  });

  return (
    <div>
      <Topbar
        title={isOwner ? 'Users' : 'Customers'}
        subtitle={
          isOwner
            ? `${users.length} on this page (up to 50)`
            : `${users.length} customer(s) who collected a stamp at your shop`
        }
      />
      <div className="p-6 lg:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <form action="/dashboard/users" className="max-w-md flex-1">
            <input
              name="q"
              defaultValue={q}
              placeholder="Search by name, user ID, or region…"
              className="input"
            />
          </form>
          {isOwner && (
            <Link href="/dashboard/users/new" className="btn-accent whitespace-nowrap">
              + New user
            </Link>
          )}
        </div>

        <ListPager page={page} hasNext={users.length>50} params={searchParams}/>
        <div className="card overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>Name</th>
                <th>User ID</th>
                {isOwner && <th>Role</th>}
                <th>Region</th>
                <th>Gender</th>
                <th>Registered</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 && (
                <tr>
                  <td colSpan={isOwner ? 8 : 7} className="text-center text-ink-400 py-10">
                    {isOwner ? 'No users found.' : 'No customers have collected a stamp at your shop yet.'}
                  </td>
                </tr>
              )}
              {users.slice(0,50).map((u) => (
                <tr key={u.id}>
                  <td className="font-medium text-ink-900">{u.username}</td>
                  <td className="font-mono text-xs text-ink-500">{u.userId}</td>
                  {isOwner && <td className="capitalize">{u.role}</td>}
                  <td>{u.region || '—'}</td>
                  <td>{u.gender || '—'}</td>
                  <td className="text-ink-500">{fmtDate(u.registerDate)}</td>
                  <td>
                    {u.isLock ? (
                      <span className="badge-danger">Locked</span>
                    ) : u.deleteFlag === 1 ? (
                      <span className="badge-muted">Deleted</span>
                    ) : (
                      <span className="badge-ok">Active</span>
                    )}
                  </td>
                  <td>
                    <Link href={`/dashboard/users/${u.id}`} className="text-stamp-600 text-sm hover:underline">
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
