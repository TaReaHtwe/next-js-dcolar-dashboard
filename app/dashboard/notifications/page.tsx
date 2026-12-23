import NotificationComposer from '@/components/NotificationComposer';
import { historyAudience } from '@/lib/notification-audience';
import Topbar from '@/components/Topbar';
import { prisma } from '@/lib/prisma';
import { fmtDateTime, truncate } from '@/lib/format';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function NotificationsPage() {
  await requireAdmin();
  const [templates, history, regionRows] = await Promise.all([
    prisma.notiTemplate.findMany({ where:{deleteFlag:0}, orderBy: { id: 'desc' }, take: 100 }),
    prisma.noticeHistory.findMany({ orderBy: { id: 'desc' }, take: 100 }),
    prisma.user.findMany({where:{role:'client',deleteFlag:0,OR:[{isLock:false},{isLock:null}],region:{not:null}},select:{region:true},distinct:['region'],orderBy:{region:'asc'}}),
  ]);

  // Include older templates even if their last send predates the visible history.
  const latest = await prisma.noticeHistory.findMany({
    where: { templateId: { in: templates.map(t => t.templateId) } },
    orderBy: { id: 'desc' },
    distinct: ['templateId'],
    select: { templateId: true, userIds: true },
  });
  const lastAudience = new Map(latest.map(h => [h.templateId, historyAudience(h.userIds)]));

  return (
    <div>
      <Topbar title="Notifications" subtitle="Push templates and send history" />
      <div className="p-6 lg:p-8 space-y-8">
        <NotificationComposer templates={templates} regions={Array.from(new Set(regionRows.map(r=>r.region?.trim()).filter((r):r is string=>!!r)))}/>
        <section>
          <h2 className="font-semibold text-ink-900 mb-3">Templates</h2>
          <div className="card overflow-x-auto">
            <table className="table-shell">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Body</th>
                  <th>Last audience</th>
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
                    <td>{lastAudience.get(t.templateId) ?? 'No send history'}</td>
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
          <h2 className="font-semibold text-ink-900 mb-3">Send history</h2>
          <div className="card overflow-x-auto">
            <table className="table-shell">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Content</th>
                  <th>Audience</th>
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
                    <td>{historyAudience(h.userIds)}</td>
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
