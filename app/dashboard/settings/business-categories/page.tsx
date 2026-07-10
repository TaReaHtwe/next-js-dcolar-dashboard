import Link from 'next/link';
import Topbar from '@/components/Topbar';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function BusinessCategoriesPage() {
  await requireAdmin();
  const categories = await prisma.businessCategory.findMany({ orderBy: { name: 'asc' } });

  const counts = await prisma.tenant.groupBy({
    by: ['businessCategoryId'],
    _count: { _all: true },
  });
  const countMap = new Map(counts.map((c) => [c.businessCategoryId, c._count._all]));

  return (
    <div>
      <Topbar title="Business Categories" subtitle={`${categories.length} categories`} />
      <div className="p-6 lg:p-8 space-y-5">
        <div className="flex justify-end">
          <Link href="/dashboard/settings/business-categories/new" className="btn-accent">
            + New category
          </Link>
        </div>

        <div className="card overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>Name</th>
                <th>Tenants using it</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 && (
                <tr>
                  <td colSpan={3} className="text-center text-ink-400 py-10">
                    No categories yet.
                  </td>
                </tr>
              )}
              {categories.map((c) => (
                <tr key={c.id}>
                  <td className="font-medium text-ink-900">{c.name}</td>
                  <td>{countMap.get(c.id) ?? 0}</td>
                  <td>
                    <Link
                      href={`/dashboard/settings/business-categories/${c.id}`}
                      className="text-stamp-600 text-sm hover:underline"
                    >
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
