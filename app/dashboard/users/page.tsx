import ListPager from '@/components/ListPager';
import {parsePageParam} from '@/lib/pagination';
import Link from 'next/link';
import Topbar from '@/components/Topbar';
import { prisma } from '@/lib/prisma';
import { fmtDate } from '@/lib/format';
import { requireSessionUser } from '@/lib/authz';
import ListFilters, { shopOptions, type FilterField } from '@/components/ListFilters';
import { normalizeListParams, userFilters, assignmentFilter, filterText, type ListParams } from '@/lib/list-filters';

export const dynamic = 'force-dynamic';

export default async function UsersPage({ searchParams: searchParamsPromise }: { searchParams: Promise<ListParams> }) {
  const searchParams=normalizeListParams(await searchParamsPromise);
  const page=parsePageParam(searchParams.page);
  const sessionUser = await requireSessionUser();
  const isOwner = sessionUser.role === 'owner';
  const shops = isOwner ? await shopOptions(true) : [];
  const assignment = isOwner ? filterText(searchParams.assignment) : '';
  const shopId = assignment.startsWith('shop:') ? assignment.slice(5) : '';
  const memberships = assignment === 'assigned' || assignment === 'unassigned' || shopId
    ? await prisma.userTenant.findMany({ where: { tenantId: { in: shops.filter(s => !shopId || s.value === shopId).map(s => s.value) } }, select: { userId: true }, distinct: ['userId'] })
    : [];
  const filters: FilterField[] = [
    { name: 'q', label: 'Search users', placeholder: 'Name, user ID, or region' },
    ...(isOwner ? [
      { name: 'role', label: 'Role', options: [{ value: '', label: 'All roles' }, { value: 'client', label: 'Customer' }, { value: 'tenant', label: 'Tenant (merchant staff)' }, { value: 'owner', label: 'Administrator' }] },
      { name: 'assignment', label: 'Shop assignment', options: [{ value: '', label: 'All assignments' }, { value: 'assigned', label: 'Assigned to any shop' }, { value: 'unassigned', label: 'Unassigned' }, ...shops.map(s => ({ value: `shop:${s.value}`, label: s.label }))] },
    ] : []),
    { name: 'status', label: 'Status', options: [{ value: '', label: 'All statuses' }, { value: 'active', label: 'Active' }, { value: 'locked', label: 'Locked' }, { value: 'deleted', label: 'Deleted' }] },
  ];

  const users = await prisma.user.findMany({
    where: {
      AND: [userFilters(searchParams, sessionUser), isOwner ? assignmentFilter(assignment, memberships.map(m => m.userId)) : { role: 'client' }],
    },
    orderBy: { id: 'desc' },
    take: 51, skip:(page-1)*50,
  });
  const visibleMemberships = isOwner && users.length ? await prisma.userTenant.findMany({
    where: { userId: { in: users.slice(0, 50).map(u => u.userId) } }, select: { userId: true, tenantId: true },
  }) : [];
  const shopNames = new Map(shops.map(s => [s.value, s.label]));

  return (
    <div>
      <Topbar
        title={isOwner ? 'Users' : 'Customers'}
        subtitle={
          isOwner
            ? `${Math.min(50, users.length)} on this page (up to 50)`
            : `${Math.min(50, users.length)} customer(s) who collected a stamp at your shop`
        }
      />
      <div className="p-6 lg:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {isOwner && (
            <Link href="/dashboard/users/new" className="btn-accent whitespace-nowrap">
              + New user
            </Link>
          )}
        </div>
        <ListFilters action="/dashboard/users" params={searchParams} fields={filters} />

        <ListPager page={page} hasNext={users.length>50} params={searchParams}/>
        <div className="card overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>Name</th>
                <th>User ID</th>
                {isOwner && <th>Role</th>}
                {isOwner && <th>Assigned shops</th>}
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
                  <td colSpan={isOwner ? 9 : 7} className="text-center text-ink-400 py-10">
                    {isOwner ? 'No users found.' : 'No matching customers at your shop.'}
                  </td>
                </tr>
              )}
              {users.slice(0,50).map((u) => (
                <tr key={u.id}>
                  <td className="font-medium text-ink-900">{u.username}</td>
                  <td className="font-mono text-xs text-ink-500">{u.userId}</td>
                  {isOwner && <td className="capitalize">{u.role}</td>}
                  {isOwner && <td>{visibleMemberships.filter(m => m.userId === u.userId && shopNames.has(m.tenantId)).map(m => shopNames.get(m.tenantId) ?? m.tenantId).join(', ') || '—'}</td>}
                  <td>{u.region || '—'}</td>
                  <td>{u.gender || '—'}</td>
                  <td className="text-ink-500">{fmtDate(u.registerDate)}</td>
                  <td>
                    {u.isLock && u.deleteFlag !== 1 ? (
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
