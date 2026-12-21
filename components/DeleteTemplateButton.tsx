'use client';

import { useTransition } from 'react';
import { deleteTemplate } from '@/actions/card-templates';

export default function DeleteTemplateButton({ id, usageCount }: { id: number; usageCount: number }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      disabled={pending || usageCount > 0}
      className="btn-danger"
      onClick={() => {
        const msg = 'Permanently delete this template? This cannot be undone.';
        if (confirm(msg)) {
          startTransition(() => deleteTemplate(id));
        }
      }}
    >
      Delete template
    </button>
  );
}
