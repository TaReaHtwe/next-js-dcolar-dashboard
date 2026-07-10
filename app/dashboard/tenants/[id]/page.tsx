import { notFound, redirect } from 'next/navigation';
import Topbar from '@/components/Topbar';
import TenantForm from '@/components/TenantForm';
import BranchesPanel from '@/components/BranchesPanel';
import TenantDangerZone from '@/components/TenantDangerZone';
import { prisma } from '@/lib/prisma';
import { updateTenant } from '@/actions/tenants';
import { requireSessionUser } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function TenantDetailPage({ params }: { params: { id: string } }) {
  const sessionUser = await requireSessionUser();
  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();

  const [tenant, categories, templates] = await Promise.all([
    prisma.tenant.findUnique({ where: { id } }),
    prisma.businessCategory.findMany({ orderBy: { name: 'asc' } }),
    prisma.cardTemplateMaster.findMany({
      where: { templateId: { not: null } },
      select: { templateId: true, stampCount: true },
      orderBy: { id: 'asc' },
    }),
  ]);

  if (!tenant) notFound();

  const isOwner = sessionUser.role === 'owner';
  // Tenant-role staff may only ever view their own shop, and only read-only.
  if (!isOwner && tenant.tenantId !== sessionUser.tenantId) {
    redirect('/dashboard');
  }
  const readOnly = !isOwner;

  const branches = await prisma.tenantAddress.findMany({
    where: { tenantId: tenant.tenantId },
    orderBy: { id: 'asc' },
  });

  const [userCount, cardCount, giftCount] = await Promise.all([
    prisma.userTenant.count({ where: { tenantId: tenant.tenantId } }),
    prisma.card.count({ where: { tenantId: tenant.tenantId } }),
    prisma.gift.count({ where: { tenantId: tenant.tenantId } }),
  ]);

  return (
    <div>
      <Topbar title={tenant.tenantName} subtitle={`Tenant ID ${tenant.tenantId}`} />

      <div className="p-6 lg:p-8 max-w-3xl space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <MiniStat label="Members" value={userCount} />
          <MiniStat label="Cards issued" value={cardCount} />
          <MiniStat label="Gifts listed" value={giftCount} />
        </div>

        <TenantForm
          action={updateTenant.bind(null, id)}
          categories={categories}
          templates={templates}
          readOnly={readOnly}
          initial={{
            tenantId: tenant.tenantId,
            tenantName: tenant.tenantName,
            information: tenant.information,
            tenantPh: tenant.tenantPh,
            businessCategoryId: tenant.businessCategoryId,
            templateId: tenant.templateId,
            oneStampValue: tenant.oneStampValue,
            cardTemplateFront: tenant.cardTemplateFront,
            cardTemplateBg: tenant.cardTemplateBg,
            stampPath: tenant.stampPath,
            tenantImage: tenant.tenantImage,
            cardExpiredMonths: tenant.cardExpiredMonths,
            cardExpiredType: tenant.cardExpiredType,
            facebookUrl: tenant.facebookUrl,
            tiktokUrl: tenant.tiktokUrl,
            endDate: tenant.endDate ? tenant.endDate.toISOString() : null,
          }}
          submitLabel="Save changes"
        />

        <BranchesPanel branches={branches} tenantId={tenant.tenantId} tenantDbId={tenant.id} readOnly={readOnly} />

        {isOwner && <TenantDangerZone id={tenant.id} disabled={tenant.deleteFlag === 1} />}
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="card p-4 text-center">
      <div className="text-2xl font-display font-semibold text-ink-900">{value}</div>
      <div className="text-xs text-ink-400 mt-0.5">{label}</div>
    </div>
  );
}
