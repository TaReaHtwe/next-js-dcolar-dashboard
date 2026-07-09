import Link from 'next/link';
import Topbar from '@/components/Topbar';
import { prisma } from '@/lib/prisma';
import { fmtDate } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function UsersPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = searchParams.q?.trim() || '';

  const users = await prisma.user.findMany({
    where: q
      ? {
          OR: [
            { username: { contains: q, mode: 'insensitive' } },
            { userId: { contains: q, mode: 'insensitive' } },
            { region: { contains: q, mode: 'insensitive' } },
          ],
        }
      : undefined,
    orderBy: { id: 'desc' },
    take: 200,
  });

  return (
    <div>
      <Topbar title="Users" subtitle={`${users.length} shown (max 200)`} />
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
          <Link href="/dashboard/users/new" className="btn-accent whitespace-nowrap">
            + New user
          </Link>
        </div>

        <div className="card overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>Name</th>
                <th>User ID</th>
                <th>Role</th>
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
                  <td colSpan={8} className="text-center text-ink-400 py-10">
                    No users found.
                  </td>
                </tr>
              )}
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="font-medium text-ink-900">{u.username}</td>
                  <td className="font-mono text-xs text-ink-500">{u.userId}</td>
                  <td className="capitalize">{u.role}</td>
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
