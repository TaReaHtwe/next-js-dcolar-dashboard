import Topbar from '@/components/Topbar';
import TenantForm from '@/components/TenantForm';
import { prisma } from '@/lib/prisma';
import { createTenant } from '@/actions/tenants';

export const dynamic = 'force-dynamic';

export default async function NewTenantPage() {
  const categories = await prisma.businessCategory.findMany({ orderBy: { name: 'asc' } });

  return (
    <div>
      <Topbar title="New tenant" subtitle="Onboard a new merchant" />
      <div className="p-6 lg:p-8 max-w-3xl">
        <TenantForm action={createTenant} categories={categories} submitLabel="Create tenant" />
      </div>
    </div>
  );
}
