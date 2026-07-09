import Topbar from '@/components/Topbar';
import CategoryForm from '@/components/CategoryForm';
import { createCategory } from '@/actions/business-categories';

export const dynamic = 'force-dynamic';

export default function NewBusinessCategoryPage() {
  return (
    <div>
      <Topbar title="New business category" />
      <div className="p-6 lg:p-8 max-w-lg">
        <CategoryForm action={createCategory} submitLabel="Create category" />
      </div>
    </div>
  );
}
