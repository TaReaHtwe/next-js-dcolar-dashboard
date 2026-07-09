'use client';

import { useTransition } from 'react';
import { deleteGift } from '@/actions/gifts';

export default function GiftDangerZone({ id }: { id: number }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="card p-6 border-danger/20">
      <h3 className="font-semibold text-ink-900 mb-1">Danger zone</h3>
      <p className="text-sm text-ink-500 mb-4">
        This table has no soft-delete flag — removing a gift here deletes the row permanently.
      </p>
      <button
        disabled={pending}
        className="btn-danger"
        onClick={() => {
          if (confirm('Permanently delete this gift? This cannot be undone.')) {
            startTransition(() => deleteGift(id));
          }
        }}
      >
        Delete gift
      </button>
    </div>
  );
}
