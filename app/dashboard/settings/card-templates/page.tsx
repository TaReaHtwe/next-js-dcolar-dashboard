import Link from 'next/link';
import Topbar from '@/components/Topbar';
import { prisma } from '@/lib/prisma';
import { fmtDate, truncate } from '@/lib/format';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function CardTemplatesPage() {
  await requireAdmin();
  const templates = await prisma.cardTemplateMaster.findMany({ orderBy: { id: 'asc' } });

  return (
    <div>
      <Topbar title="Card Templates" subtitle={`${templates.length} templates`} />
      <div className="p-6 lg:p-8 space-y-5">
        <div className="flex justify-end">
          <Link href="/dashboard/settings/card-templates/new" className="btn-accent">
            + New template
          </Link>
        </div>

        <div className="card overflow-x-auto">
          <table className="table-shell">
            <thead>
              <tr>
                <th>Template ID</th>
                <th>Stamp count</th>
                <th>Image path</th>
                <th>Coordinates</th>
                <th>Created</th>
                <th></th>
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
                  <td className="font-mono text-xs text-ink-500">{t.templateId || `#${t.id}`}</td>
                  <td>{t.stampCount}</td>
                  <td className="font-mono text-xs text-ink-500">{truncate(t.path, 40)}</td>
                  <td className="font-mono text-xs text-ink-400">{truncate(t.stampXY, 30)}</td>
                  <td className="text-ink-500">{fmtDate(t.createdAt)}</td>
                  <td>
                    <Link
                      href={`/dashboard/settings/card-templates/${t.id}`}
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
