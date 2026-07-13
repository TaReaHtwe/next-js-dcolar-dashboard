import Link from 'next/link';
import Topbar from '@/components/Topbar';
import PaginationControls from '@/components/PaginationControls';
import { prisma } from '@/lib/prisma';
import { fmtDate } from '@/lib/format';
import { parsePageParam, parsePerPageParam, getPageMeta } from '@/lib/pagination';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function TenantsPage({
  searchParams,
}: {
  searchParams: { q?: string; category?: string; page?: string; perPage?: string };
}) {
  await requireAdmin();

  const q = searchParams.q?.trim() || '';
  const categoryId = searchParams.category ? Number(searchParams.category) : undefined;

  const page = parsePageParam(searchParams.page);
  const perPage = parsePerPageParam(searchParams.perPage);

  const countPromise = prisma.tenant.count({
    where: {
      AND: [
        q
          ? {
              OR: [
                { tenantName: { contains: q, mode: 'insensitive' } },
                { tenantId: { contains: q, mode: 'insensitive' } },
                { tenantPh: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {},
        categoryId ? { businessCategoryId: categoryId } : {},
      ],
    },
  });

  const [total, categories] = await Promise.all([
    countPromise,
    prisma.businessCategory.findMany({ orderBy: { name: 'asc' } }),
  ]);

  const pageMeta = getPageMeta(total, page, perPage);

  const tenants = await prisma.tenant.findMany({
    where: {
      AND: [
        q
          ? {
              OR: [
                { tenantName: { contains: q, mode: 'insensitive' } },
                { tenantId: { contains: q, mode: 'insensitive' } },
                { tenantPh: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {},
        categoryId ? { businessCategoryId: categoryId } : {},
      ],
    },
    include: {
      businessCategory: true,
    },
    orderBy: { id: 'desc' },
    skip: (pageMeta.currentPage - 1) * perPage,
    take: perPage,
  });

  // branch counts per tenant (string tenant_id join, not a real FK)
  const branchCounts = await prisma.tenantAddress.groupBy({
    by: ['tenantId'],
    _count: { _all: true },
    where: { deleteFlag: { not: 1 } },
  });
  const branchCountMap = new Map(branchCounts.map((b) => [b.tenantId, b._count._all]));

  return (
    <div>
      <Topbar title="Tenants & Branches" subtitle={`${tenants.length} merchant${tenants.length === 1 ? '' : 's'}`} />

      <div className="p-6 lg:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <form className="flex flex-1 gap-3 max-w-xl" action="/dashboard/tenants">
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Search by name, tenant ID, or phone…"
              className="input"
            />
            <select name="category" defaultValue={searchParams.category || ''} className="input max-w-[180px]">
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <button type="submit" className="btn-ghost border border-ink-200">
              Filter
            </button>
          </form>

          <Link href="/dashboard/tenants/new" className="btn-accent whitespace-nowrap">
            + New tenant
          </Link>
        </div>

        <PaginationControls
          basePath="/dashboard/tenants"
          params={{ q: q || undefined, category: searchParams.category || undefined }}
          page={pageMeta.currentPage}
          perPage={perPage}
          totalPages={pageMeta.totalPages}
          total={total}
        />

        <div className="card overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>Merchant</th>
                <th>Tenant ID</th>
                <th>Category</th>
                <th>Phone</th>
                <th>Branches</th>
                <th>Created</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {tenants.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center text-ink-400 py-10">
                    No tenants match your filters.
                  </td>
                </tr>
              )}
              {tenants.map((t) => (
                <tr key={t.id}>
                  <td className="font-medium text-ink-900">{t.tenantName}</td>
                  <td className="font-mono text-xs text-ink-500">{t.tenantId}</td>
                  <td>{t.businessCategory.name}</td>
                  <td className="font-mono text-xs">{t.tenantPh}</td>
                  <td>{branchCountMap.get(t.tenantId) ?? 0}</td>
                  <td className="text-ink-500">{fmtDate(t.createdAt)}</td>
                  <td>
                    <span className={t.deleteFlag === 1 ? 'badge-danger' : 'badge-ok'}>
                      {t.deleteFlag === 1 ? 'Disabled' : 'Active'}
                    </span>
                  </td>
                  <td>
                    <Link href={`/dashboard/tenants/${t.id}`} className="text-stamp-600 text-sm hover:underline">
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
