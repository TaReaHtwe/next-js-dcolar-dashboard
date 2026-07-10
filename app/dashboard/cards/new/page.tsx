import Topbar from '@/components/Topbar';
import CardForm from '@/components/CardForm';
import { prisma } from '@/lib/prisma';
import { createCard } from '@/actions/cards';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function NewCardPage() {
  await requireAdmin();
  const [tenants, templates] = await Promise.all([
    prisma.tenant.findMany({
      where: { deleteFlag: { not: 1 } },
      orderBy: { tenantName: 'asc' },
      select: { tenantId: true, tenantName: true },
    }),
    prisma.cardTemplateMaster.findMany({
      orderBy: { id: 'asc' },
      select: { templateId: true, path: true, stampCount: true },
    }),
  ]);

  return (
    <div>
      <Topbar title="New card" subtitle="Issue a stamp card manually" />
      <div className="p-6 lg:p-8 max-w-2xl">
        <CardForm action={createCard} tenants={tenants} templates={templates} submitLabel="Create card" />
      </div>
    </div>
  );
}
