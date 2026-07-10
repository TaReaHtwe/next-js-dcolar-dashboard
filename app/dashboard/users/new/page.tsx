import Topbar from '@/components/Topbar';
import UserForm from '@/components/UserForm';
import { createUser } from '@/actions/users';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function NewUserPage() {
  await requireAdmin();
  const tenants = await prisma.tenant.findMany({
    where: { deleteFlag: { not: 1 } },
    orderBy: { tenantName: 'asc' },
    select: { tenantId: true, tenantName: true },
  });

  return (
    <div>
      <Topbar title="New user" subtitle="Create a customer or staff account" />
      <div className="p-6 lg:p-8 max-w-2xl">
        <UserForm action={createUser} tenants={tenants} submitLabel="Create user" />
      </div>
    </div>
  );
}
