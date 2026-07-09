'use client';

import { useTransition } from 'react';
import { deleteCategory } from '@/actions/business-categories';

export default function DeleteCategoryButton({ id, tenantCount }: { id: number; tenantCount: number }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      disabled={pending}
      className="btn-danger"
      onClick={() => {
        const msg =
          tenantCount > 0
            ? `${tenantCount} tenant(s) currently use this category. There's no enforced foreign key, so deleting it won't touch them, but they'll be left pointing at a category that no longer exists. Delete anyway?`
            : 'Permanently delete this category? This cannot be undone.';
        if (confirm(msg)) {
          startTransition(() => deleteCategory(id));
        }
      }}
    >
      Delete category
    </button>
  );
}
