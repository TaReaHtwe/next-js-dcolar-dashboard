import { notFound } from 'next/navigation';
import Topbar from '@/components/Topbar';
import GiftForm from '@/components/GiftForm';
import GiftDangerZone from '@/components/GiftDangerZone';
import { prisma } from '@/lib/prisma';
import { updateGift } from '@/actions/gifts';

export const dynamic = 'force-dynamic';

export default async function GiftDetailPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();

  const [gift, tenants] = await Promise.all([
    prisma.gift.findUnique({ where: { id } }),
    prisma.tenant.findMany({
      where: { deleteFlag: { not: 1 } },
      orderBy: { tenantName: 'asc' },
      select: { tenantId: true, tenantName: true },
    }),
  ]);
  if (!gift) notFound();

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

        <GiftDangerZone id={gift.id} />
      </div>
    </div>
  );
}
