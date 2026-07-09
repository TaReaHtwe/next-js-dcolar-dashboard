'use client';

import { useTransition } from 'react';
import { toggleTenantEnabled, deleteTenant } from '@/actions/tenants';

export default function TenantDangerZone({ id, disabled }: { id: number; disabled: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="card p-6 border-danger/20">
      <h3 className="font-semibold text-ink-900 mb-1">Danger zone</h3>
      <p className="text-sm text-ink-500 mb-4">
        Disabling a tenant hides it from the mobile app without deleting history. Deleting is permanent.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          disabled={pending}
          className={disabled ? 'btn-primary' : 'btn-ghost border border-ink-200'}
          onClick={() => startTransition(() => toggleTenantEnabled(id, !disabled))}
        >
          {disabled ? 'Re-enable tenant' : 'Disable tenant'}
        </button>
        <button
          disabled={pending}
          className="btn-danger"
          onClick={() => {
            if (confirm('Permanently delete this tenant? This cannot be undone.')) {
              startTransition(() => deleteTenant(id));
            }
          }}
        >
          Delete tenant
        </button>
      </div>
    </div>
  );
}
