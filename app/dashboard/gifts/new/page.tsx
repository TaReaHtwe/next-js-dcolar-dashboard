import Topbar from '@/components/Topbar';
import GiftForm from '@/components/GiftForm';
import { prisma } from '@/lib/prisma';
import { createGift } from '@/actions/gifts';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function NewGiftPage() {
  await requireAdmin();
  const tenants = await prisma.tenant.findMany({
    where: { deleteFlag: { not: 1 } },
    orderBy: { tenantName: 'asc' },
    select: { tenantId: true, tenantName: true },
  });

  return (
    <div>
      <Topbar title="New gift" subtitle="Add a reward to a merchant's catalog" />
      <div className="p-6 lg:p-8 max-w-2xl">
        <GiftForm action={createGift} tenants={tenants} submitLabel="Create gift" />
      </div>
    </div>
  );
}
