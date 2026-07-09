'use client';

import { useTransition } from 'react';
import { deleteTemplate } from '@/actions/card-templates';

export default function DeleteTemplateButton({ id, usageCount }: { id: number; usageCount: number }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      disabled={pending}
      className="btn-danger"
      onClick={() => {
        const msg =
          usageCount > 0
            ? `${usageCount} tenant(s)/card(s) reference this template ID. There's no enforced foreign key, so deleting it won't fail, but they'll be left pointing at a missing template. Delete anyway?`
            : 'Permanently delete this template? This cannot be undone.';
        if (confirm(msg)) {
          startTransition(() => deleteTemplate(id));
        }
      }}
    >
      Delete template
    </button>
  );
}
