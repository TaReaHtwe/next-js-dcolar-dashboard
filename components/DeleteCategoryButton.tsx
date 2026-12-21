'use client';

import { useTransition } from 'react';
import { deleteCategory } from '@/actions/business-categories';

export default function DeleteCategoryButton({ id, tenantCount }: { id: number; tenantCount: number }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      disabled={pending || tenantCount > 0}
      className="btn-danger"
      onClick={() => {
        const msg = 'Permanently delete this category? This cannot be undone.';
        if (confirm(msg)) {
          startTransition(() => deleteCategory(id));
        }
      }}
    >
      Delete category
    </button>
  );
}
