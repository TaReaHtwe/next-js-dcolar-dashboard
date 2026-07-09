'use client';

import { useTransition } from 'react';
import { toggleUserDeleted, deleteUser } from '@/actions/users';

export default function UserDangerZone({ id, disabled }: { id: number; disabled: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="card p-6 border-danger/20">
      <h3 className="font-semibold text-ink-900 mb-1">Danger zone</h3>
      <p className="text-sm text-ink-500 mb-4">
        Disabling hides the account (soft delete via <code className="font-mono">delete_flag</code>).
        Deleting removes the row permanently.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          disabled={pending}
          className={disabled ? 'btn-primary' : 'btn-ghost border border-ink-200'}
          onClick={() => startTransition(() => toggleUserDeleted(id, !disabled))}
        >
          {disabled ? 'Re-enable account' : 'Disable account'}
        </button>
        <button
          disabled={pending}
          className="btn-danger"
          onClick={() => {
            if (confirm('Permanently delete this user? This cannot be undone.')) {
              startTransition(() => deleteUser(id));
            }
          }}
        >
          Delete user
        </button>
      </div>
    </div>
  );
}
