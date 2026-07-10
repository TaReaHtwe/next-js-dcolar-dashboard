import { redirect } from 'next/navigation';
import Topbar from '@/components/Topbar';
import { prisma } from '@/lib/prisma';
import { requireSessionUser } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function MyShopPage() {
  const sessionUser = await requireSessionUser();

  // Admins don't have a single "shop" — send them to full tenant management.
  if (sessionUser.role === 'owner') {
    redirect('/dashboard/tenants');
  }

  if (!sessionUser.tenantId) {
    return (
      <div>
        <Topbar title="My Shop" subtitle="No shop linked to this account" />
        <div className="p-6 lg:p-8">
          <div className="card p-8 text-center text-ink-500">
            This account isn&apos;t linked to a merchant yet. Ask an admin to add a{' '}
            <code className="font-mono">user_tenant</code> row for your account.
          </div>
        </div>
      </div>
    );
  }

  const tenant = await prisma.tenant.findFirst({ where: { tenantId: sessionUser.tenantId } });
  if (!tenant) {
    return (
      <div>
        <Topbar title="My Shop" subtitle="Tenant record not found" />
        <div className="p-6 lg:p-8">
          <div className="card p-8 text-center text-ink-500">
            Your account is linked to tenant ID{' '}
            <code className="font-mono">{sessionUser.tenantId}</code>, but no matching row exists
            in the tenant table. Ask an admin to check the data.
          </div>
        </div>
      </div>
    );
  }

  redirect(`/dashboard/tenants/${tenant.id}`);
}
