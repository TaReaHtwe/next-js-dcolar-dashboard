import { notFound, redirect } from 'next/navigation';
import Topbar from '@/components/Topbar';
import GiftForm from '@/components/GiftForm';
import GiftDangerZone from '@/components/GiftDangerZone';
import { prisma } from '@/lib/prisma';
import { updateGift } from '@/actions/gifts';
import { requireSessionUser } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function GiftDetailPage({ params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params=await paramsPromise;
  const sessionUser = await requireSessionUser();
  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();

  const gift = await prisma.gift.findUnique({ where: { id } });
  if (!gift) notFound();

  const isOwner = sessionUser.role === 'owner';
  if (!isOwner && gift.tenantId !== sessionUser.tenantId) {
    redirect('/dashboard/gifts');
  }

  const tenants = await prisma.tenant.findMany({
    where: { deleteFlag: { not: 1 } },
    orderBy: { tenantName: 'asc' },
    select: { tenantId: true, tenantName: true },
  });

  const redemptionCount = await prisma.giftRedeemHistory.count({ where: { giftId: gift.giftId ?? '' } });

  return (
    <div>
      <Topbar title={gift.name} subtitle={`Gift #${gift.id}`} />
      <div className="p-6 lg:p-8 max-w-2xl space-y-6">
        <div className="card p-4 text-center max-w-xs">
          <div className="text-2xl font-display font-semibold text-ink-900">{redemptionCount}</div>
          <div className="text-xs text-ink-400 mt-0.5">Times redeemed</div>
        </div>

        <GiftForm
          action={updateGift.bind(null, id)}
          tenants={tenants}
          readOnly={!isOwner}
          initial={{
            name: gift.name,
            description: gift.description,
            tenantId: gift.tenantId,
            requireCard: gift.requireCard,
            giftImage: gift.giftImage,
            giftStatus: gift.giftStatus,
            giftId: gift.giftId,
          }}
          submitLabel="Save changes"
        />

        {isOwner && <GiftDangerZone id={gift.id} />}
      </div>
    </div>
  );
}
