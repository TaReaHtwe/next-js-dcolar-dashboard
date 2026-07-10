import Topbar from '@/components/Topbar';
import TenantForm from '@/components/TenantForm';
import { prisma } from '@/lib/prisma';
import { createTenant } from '@/actions/tenants';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function NewTenantPage() {
  await requireAdmin();
  const [categories, templates] = await Promise.all([
    prisma.businessCategory.findMany({ orderBy: { name: 'asc' } }),
    prisma.cardTemplateMaster.findMany({
      where: { templateId: { not: null } },
      select: { templateId: true, stampCount: true },
      orderBy: { id: 'asc' },
    }),
  ]);

  return (
    <div>
      <Topbar title="New tenant" subtitle="Onboard a new merchant" />
      <div className="p-6 lg:p-8 max-w-3xl">
        <TenantForm action={createTenant} categories={categories} templates={templates} submitLabel="Create tenant" />
      </div>
    </div>
  );
}
