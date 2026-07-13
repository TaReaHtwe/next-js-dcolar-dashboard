import Link from 'next/link';
import Topbar from '@/components/Topbar';
import PaginationControls from '@/components/PaginationControls';
import { prisma } from '@/lib/prisma';
import { fmtDate, truncate } from '@/lib/format';
import { parsePageParam, parsePerPageParam, getPageMeta } from '@/lib/pagination';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function NewsFeedPage({ searchParams }: { searchParams: { page?: string; perPage?: string } }) {
  await requireAdmin();
  const page = parsePageParam(searchParams.page);
  const perPage = parsePerPageParam(searchParams.perPage);
  const total = await prisma.newsFeed.count();
  const pageMeta = getPageMeta(total, page, perPage);

  const posts = await prisma.newsFeed.findMany({
    orderBy: { id: 'desc' },
    skip: (pageMeta.currentPage - 1) * perPage,
    take: perPage,
  });

  return (
    <div>
      <Topbar title="News Feed" subtitle={`${total} posts`} />
      <div className="p-6 lg:p-8 space-y-5">
        <div className="flex justify-end">
          <Link href="/dashboard/news-feed/new" className="btn-accent whitespace-nowrap">
            + New post
          </Link>
        </div>

        <div className="flex justify-center">
          <PaginationControls
            basePath="/dashboard/news-feed"
            params={{}}
            page={pageMeta.currentPage}
            perPage={perPage}
            totalPages={pageMeta.totalPages}
            total={total}
          />
        </div>

        <div className="card overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>Title</th>
                <th>Body</th>
                <th>Tenant</th>
                <th>Banner</th>
                <th>Display date</th>
                <th>Ends</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {posts.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-ink-400 py-10">
                    No posts yet.
                  </td>
                </tr>
              )}
              {posts.map((p) => (
                <tr key={p.id}>
                  <td className="font-medium text-ink-900">{p.title}</td>
                  <td className="text-ink-500">{truncate(p.body, 50)}</td>
                  <td>{p.tenantId || 'All'}</td>
                  <td>{p.isBanner ? <span className="badge-warn">Banner</span> : '—'}</td>
                  <td className="text-ink-500">{fmtDate(p.displayDate)}</td>
                  <td className="text-ink-500">{fmtDate(p.endDate)}</td>
                  <td>
                    <span className={p.deleteFlag === 1 ? 'badge-muted' : 'badge-ok'}>
                      {p.deleteFlag === 1 ? 'Removed' : 'Live'}
                    </span>
                  </td>
                  <td>
                    <Link href={`/dashboard/news-feed/${p.id}`} className="text-stamp-600 text-sm hover:underline">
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
