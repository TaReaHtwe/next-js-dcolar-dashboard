import Topbar from '@/components/Topbar';
import CardTemplateForm from '@/components/CardTemplateForm';
import { createTemplate } from '@/actions/card-templates';

export const dynamic = 'force-dynamic';

export default function NewCardTemplatePage() {
  return (
    <div>
      <Topbar title="New card template" />
      <div className="p-6 lg:p-8 max-w-2xl">
        <CardTemplateForm action={createTemplate} submitLabel="Create template" />
      </div>
    </div>
  );
}
