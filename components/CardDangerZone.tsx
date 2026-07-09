'use client';

import { useTransition } from 'react';
import { deleteCard } from '@/actions/cards';

export default function CardDangerZone({ id }: { id: number }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="card p-6 border-danger/20">
      <h3 className="font-semibold text-ink-900 mb-1">Danger zone</h3>
      <p className="text-sm text-ink-500 mb-4">
        Deleting a card removes it permanently, including its stamp progress. Consider marking it
        EXPIRED instead if you just want to void it.
      </p>
      <button
        disabled={pending}
        className="btn-danger"
        onClick={() => {
          if (confirm('Permanently delete this card? This cannot be undone.')) {
            startTransition(() => deleteCard(id));
          }
        }}
      >
        Delete card
      </button>
    </div>
  );
}
