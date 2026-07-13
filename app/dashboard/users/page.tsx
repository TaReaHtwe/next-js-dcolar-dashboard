import Link from 'next/link';
import Topbar from '@/components/Topbar';
import PaginationControls from '@/components/PaginationControls';
import { prisma } from '@/lib/prisma';
import { fmtDate } from '@/lib/format';
import { parsePageParam, parsePerPageParam, getPageMeta } from '@/lib/pagination';
import { requireSessionUser } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function UsersPage({ searchParams }: { searchParams: { q?: string; role?: string; status?: string; page?: string; perPage?: string } }) {
  const sessionUser = await requireSessionUser();
  const isOwner = sessionUser.role === 'owner';
  const q = searchParams.q?.trim() || '';
  const role = searchParams.role?.trim() || '';
  const status = searchParams.status?.trim() || '';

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

  const page = parsePageParam(searchParams.page);
  const perPage = parsePerPageParam(searchParams.perPage);

  const countWhere = {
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
      role ? { role } : {},
      status
        ? status === 'locked'
          ? { isLock: true }
          : status === 'deleted'
            ? { deleteFlag: 1 }
            : { isLock: false, deleteFlag: { not: 1 } }
        : {},
    ],
  };

  const total = await prisma.user.count({ where: countWhere });
  const pageMeta = getPageMeta(total, page, perPage);

  const users = await prisma.user.findMany({
    where: countWhere,
    orderBy: { id: 'desc' },
    skip: (pageMeta.currentPage - 1) * perPage,
    take: perPage,
  });

  const userIds = users.map((user) => user.userId);
  const memberships = userIds.length
    ? await prisma.userTenant.findMany({
        where: { userId: { in: userIds } },
        select: { userId: true, tenantId: true },
      })
    : [];

  const tenantIds = Array.from(new Set(memberships.map((membership) => membership.tenantId)));
  const tenants = tenantIds.length
    ? await prisma.tenant.findMany({
        where: { tenantId: { in: tenantIds } },
        select: { tenantId: true, tenantName: true },
      })
    : [];

  const tenantNameByTenantId = new Map(tenants.map((tenant) => [tenant.tenantId, tenant.tenantName]));
  const tenantNameByUserId = new Map<string, string>();
  for (const membership of memberships) {
    const tenantName = tenantNameByTenantId.get(membership.tenantId);
    if (tenantName) {
      tenantNameByUserId.set(membership.userId, tenantName);
    }
  }

  return (
    <div>
      <Topbar
        title={isOwner ? 'Users' : 'Customers'}
        subtitle={
          isOwner
            ? `${pageMeta.start}-${pageMeta.end} of ${total}`
            : `${pageMeta.start}-${pageMeta.end} of ${total} customer(s) who collected a stamp at your shop`
        }
      />
      <div className="p-6 lg:p-8 space-y-5">
        <div className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <form className="flex flex-1 flex-wrap gap-3 items-end" action="/dashboard/users">
              <input
                name="q"
                defaultValue={q}
                placeholder="Search by name, user ID, or region…"
                className="input min-w-[220px] flex-1"
              />
              {isOwner && (
                <select name="role" defaultValue={role} className="input max-w-[140px]">
                  <option value="">All roles</option>
                  <option value="owner">Owner</option>
                  <option value="tenant">Tenant</option>
                </select>
              )}
              <select name="status" defaultValue={status} className="input max-w-[140px]">
                <option value="">All status</option>
                <option value="active">Active</option>
                <option value="locked">Locked</option>
                <option value="deleted">Deleted</option>
              </select>
              <button type="submit" className="btn-ghost border border-ink-200">
                Filter
              </button>
            </form>
            {isOwner && (
              <Link href="/dashboard/users/new" className="btn-accent whitespace-nowrap">
                + New user
              </Link>
            )}
          </div>

          <div className="flex justify-center">
            <PaginationControls
              basePath="/dashboard/users"
              params={{ q: q || undefined, role: role || undefined, status: status || undefined }}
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
                <th>Name</th>
                <th>User ID</th>
                {isOwner && <th>Role</th>}
                <th>Tenant name</th>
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
                  <td colSpan={isOwner ? 9 : 8} className="text-center text-ink-400 py-10">
                    {isOwner ? 'No users found.' : 'No customers have collected a stamp at your shop yet.'}
                  </td>
                </tr>
              )}
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="font-medium text-ink-900">{u.username}</td>
                  <td className="font-mono text-xs text-ink-500">{u.userId}</td>
                  {isOwner && <td className="capitalize">{u.role}</td>}
                  <td>{tenantNameByUserId.get(u.userId) || '—'}</td>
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
