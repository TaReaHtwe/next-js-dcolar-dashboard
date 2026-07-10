import { notFound } from 'next/navigation';
import Topbar from '@/components/Topbar';
import CardTemplateForm from '@/components/CardTemplateForm';
import DeleteTemplateButton from '@/components/DeleteTemplateButton';
import { prisma } from '@/lib/prisma';
import { updateTemplate } from '@/actions/card-templates';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function CardTemplateDetailPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();

  const template = await prisma.cardTemplateMaster.findUnique({ where: { id } });
  if (!template) notFound();

  const [tenantUsage, cardUsage] = await Promise.all([
    template.templateId
      ? prisma.tenant.count({ where: { templateId: template.templateId } })
      : Promise.resolve(0),
    template.templateId
      ? prisma.card.count({ where: { templateId: template.templateId } })
      : Promise.resolve(0),
  ]);

  return (
    <div>
      <Topbar title={template.templateId || `Template #${template.id}`} subtitle={`${template.stampCount} stamps`} />
      <div className="p-6 lg:p-8 max-w-2xl space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <MiniStat label="Tenants using it" value={tenantUsage} />
          <MiniStat label="Cards using it" value={cardUsage} />
        </div>

        <CardTemplateForm
          action={updateTemplate.bind(null, id)}
          initial={{
            templateId: template.templateId,
            stampCount: template.stampCount,
            path: template.path,
            stampXY: template.stampXY,
          }}
          submitLabel="Save changes"
        />

        <div className="card p-6 border-danger/20">
          <h3 className="font-semibold text-ink-900 mb-1">Danger zone</h3>
          <p className="text-sm text-ink-500 mb-4">
            There is no enforced foreign key linking tenants/cards to this table, so deleting a
            template in use won&apos;t fail — it will just leave those records pointing at a
            missing template.
          </p>
          <DeleteTemplateButton id={template.id} usageCount={tenantUsage + cardUsage} />
        </div>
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
