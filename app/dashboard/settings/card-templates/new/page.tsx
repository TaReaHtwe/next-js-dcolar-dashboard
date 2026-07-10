import Topbar from '@/components/Topbar';
import CardTemplateForm from '@/components/CardTemplateForm';
import { createTemplate } from '@/actions/card-templates';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function NewCardTemplatePage() {
  await requireAdmin();
  return (
    <div>
      <Topbar title="New card template" />
      <div className="p-6 lg:p-8 max-w-2xl">
        <CardTemplateForm action={createTemplate} submitLabel="Create template" />
      </div>
    </div>
  );
}
