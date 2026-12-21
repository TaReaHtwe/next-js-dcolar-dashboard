import { notFound, redirect } from 'next/navigation';
import Topbar from '@/components/Topbar';
import CardForm from '@/components/CardForm';
import CardDangerZone from '@/components/CardDangerZone';
import { prisma } from '@/lib/prisma';
import { updateCard } from '@/actions/cards';
import { requireSessionUser } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function CardDetailPage({ params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params=await paramsPromise;
  const sessionUser = await requireSessionUser();
  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();

  const card = await prisma.card.findUnique({ where: { id } });
  if (!card) notFound();

  const isOwner = sessionUser.role === 'owner';
  if (!isOwner && card.tenantId !== sessionUser.tenantId) {
    redirect('/dashboard/cards');
  }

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
      <Topbar title={card.cardId || `Card #${card.id}`} subtitle={`Owner: ${card.userId}`} />
      <div className="p-6 lg:p-8 max-w-2xl space-y-6">
        <CardForm
          action={updateCard.bind(null, id)}
          tenants={tenants}
          templates={templates}
          readOnly={!isOwner}
          initial={{
            tenantId: card.tenantId,
            userId: card.userId,
            templateId: card.templateId,
            stampCount: card.stampCount ?? 0,
            stampRequire: (card.stampCount ?? 0) + card.stampRequire,
            cardStatusId: card.cardStatusId,
            expireDate: card.expireDate ? card.expireDate.toISOString() : null,
            cardId: card.cardId,
          }}
          submitLabel="Save changes"
        />

        {isOwner && <CardDangerZone id={card.id} />}
      </div>
    </div>
  );
}
