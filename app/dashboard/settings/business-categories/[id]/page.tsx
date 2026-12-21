import { notFound } from 'next/navigation';
import Topbar from '@/components/Topbar';
import CategoryForm from '@/components/CategoryForm';
import DeleteCategoryButton from '@/components/DeleteCategoryButton';
import { prisma } from '@/lib/prisma';
import { updateCategory } from '@/actions/business-categories';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function BusinessCategoryDetailPage({ params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params=await paramsPromise;
  await requireAdmin();
  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();

  const category = await prisma.businessCategory.findUnique({ where: { id } });
  if (!category) notFound();

  const tenantCount = await prisma.tenant.count({ where: { businessCategoryId: id } });

  return (
    <div>
      <Topbar title={category.name} subtitle={`${tenantCount} tenant(s) in this category`} />
      <div className="p-6 lg:p-8 max-w-lg space-y-6">
        <CategoryForm action={updateCategory.bind(null, id)} initial={{ name: category.name }} submitLabel="Save changes" />

        <div className="card p-6 border-danger/20">
          <h3 className="font-semibold text-ink-900 mb-1">Danger zone</h3>
          <p className="text-sm text-ink-500 mb-4">
            Categories in use cannot be deleted. Reassign their tenants first.
          </p>
          <DeleteCategoryButton id={category.id} tenantCount={tenantCount} />
        </div>
      </div>
    </div>
  );
}
