import Topbar from '@/components/Topbar';
import PaginationControls from '@/components/PaginationControls';
import { prisma } from '@/lib/prisma';
import { fmtDateTime, truncate } from '@/lib/format';
import { parsePageParam, parsePerPageParam, getPageMeta } from '@/lib/pagination';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function NotificationsPage({ searchParams }: { searchParams: { templatePage?: string; templatePerPage?: string; historyPage?: string; historyPerPage?: string } }) {
  await requireAdmin();

  const templatePage = parsePageParam(searchParams.templatePage);
  const templatePerPage = parsePerPageParam(searchParams.templatePerPage);
  const historyPage = parsePageParam(searchParams.historyPage);
  const historyPerPage = parsePerPageParam(searchParams.historyPerPage);

  const [templateTotal, historyTotal] = await Promise.all([
    prisma.notiTemplate.count(),
    prisma.noticeHistory.count(),
  ]);

  const templateMeta = getPageMeta(templateTotal, templatePage, templatePerPage);
  const historyMeta = getPageMeta(historyTotal, historyPage, historyPerPage);

  const [templates, history] = await Promise.all([
    prisma.notiTemplate.findMany({
      orderBy: { id: 'desc' },
      skip: (templateMeta.currentPage - 1) * templatePerPage,
      take: templatePerPage,
    }),
    prisma.noticeHistory.findMany({
      orderBy: { id: 'desc' },
      skip: (historyMeta.currentPage - 1) * historyPerPage,
      take: historyPerPage,
    }),
  ]);

  return (
    <div>
      <Topbar title="Notifications" subtitle="Push templates and send history" />
      <div className="p-6 lg:p-8 space-y-8">
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <h2 className="font-semibold text-ink-900">Templates</h2>
            <PaginationControls
              basePath="/dashboard/notifications"
              params={{ historyPage: String(historyMeta.currentPage), historyPerPage: String(historyPerPage) }}
              page={templateMeta.currentPage}
              perPage={templatePerPage}
              totalPages={templateMeta.totalPages}
              total={templateTotal}
              pageParam="templatePage"
              perPageParam="templatePerPage"
            />
          </div>
          <div className="card overflow-x-auto">
            <table className="table-shell">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Body</th>
                  <th>Everyone?</th>
                  <th>Push</th>
                  <th>In-app</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {templates.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center text-ink-400 py-10">
                      No templates yet.
                    </td>
                  </tr>
                )}
                {templates.map((t) => (
                  <tr key={t.id}>
                    <td className="font-medium text-ink-900">{t.templateName}</td>
                    <td className="text-ink-500">{truncate(t.templateBody, 50)}</td>
                    <td>{t.isEveryone ? <span className="badge-ok">Yes</span> : <span className="badge-muted">No</span>}</td>
                    <td>{t.isPush ? '✓' : '—'}</td>
                    <td>{t.isApplication ? '✓' : '—'}</td>
                    <td className="text-ink-500">{fmtDateTime(t.createAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <h2 className="font-semibold text-ink-900">Send history</h2>
            <PaginationControls
              basePath="/dashboard/notifications"
              params={{ templatePage: String(templateMeta.currentPage), templatePerPage: String(templatePerPage) }}
              page={historyMeta.currentPage}
              perPage={historyPerPage}
              totalPages={historyMeta.totalPages}
              total={historyTotal}
              pageParam="historyPage"
              perPageParam="historyPerPage"
            />
          </div>
          <div className="card overflow-x-auto">
            <table className="table-shell">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Content</th>
                  <th>Recipients</th>
                  <th>Notified</th>
                </tr>
              </thead>
              <tbody>
                {history.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center text-ink-400 py-10">
                      No history yet.
                    </td>
                  </tr>
                )}
                {history.map((h) => (
                  <tr key={h.id.toString()}>
                    <td className="font-medium text-ink-900">{h.title || '—'}</td>
                    <td className="text-ink-500">{truncate(h.content, 50)}</td>
                    <td>{h.userIds?.length ?? 0} user(s)</td>
                    <td className="text-ink-500">{fmtDateTime(h.notifiedDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
