'use client';

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import type { UserFormState } from '@/actions/users';

type UserInitial = {
  username: string;
  userId: string;
  role: string;
  tenantId?: string | null;
  dateOfBirth: string;
  gender: string | null;
  region: string | null;
  image: string | null;
  language: string | null;
  isLock: boolean;
};

const initialState: UserFormState = { ok: false };

export default function UserForm({
  action,
  tenants = [],
  initial,
  submitLabel = 'Save',
  isEdit = false,
  readOnly = false,
}: {
  action: (prevState: UserFormState, formData: FormData) => Promise<UserFormState>;
  tenants?: { tenantId: string; tenantName: string }[];
  initial?: Partial<UserInitial>;
  submitLabel?: string;
  isEdit?: boolean;
  readOnly?: boolean;
}) {
  const [state, formAction] = useFormState(action, initialState);
  const [role, setRole] = useState(initial?.role ?? 'client');
  const err = (field: string) => state.errors?.[field]?.[0];
  const showTenantPicker = role === 'tenant';

  return (
    <form action={formAction} className="space-y-6">
      {readOnly && (
        <div className="rounded-lg px-4 py-3 text-sm bg-ink-100 text-ink-600">
          View only — tenant staff accounts can&apos;t edit customer accounts.
        </div>
      )}
      {state.message && (
        <div className={`rounded-lg px-4 py-3 text-sm ${state.ok ? 'bg-ok/10 text-ok' : 'bg-danger/10 text-danger'}`}>
          {state.message}
        </div>
      )}

      <fieldset disabled={readOnly} className="card p-6 grid sm:grid-cols-2 gap-4">
        <Field label="Full name" error={err('username')}>
          <input name="username" defaultValue={initial?.username} className="input" required />
        </Field>
        <Field label="User ID (login / phone)" error={err('userId')}>
          <input name="userId" defaultValue={initial?.userId} className="input font-mono" required />
        </Field>
        <Field label="Role" error={err('role')}>
          <select
            name="role"
            defaultValue={initial?.role ?? 'client'}
            className="input"
            required
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="client">client (mobile app customer)</option>
            <option value="owner">owner (Admin — full dashboard access)</option>
            <option value="tenant">tenant (merchant staff — restricted, report-only access)</option>
          </select>
        </Field>
        {showTenantPicker && (
          <Field label="Tenant" error={err('tenantId')}>
            <select name="tenantId" defaultValue={initial?.tenantId ?? ''} className="input" required>
              <option value="" disabled>
                Select a tenant…
              </option>
              {tenants.map((tenant) => (
                <option key={tenant.tenantId} value={tenant.tenantId}>
                  {tenant.tenantName} ({tenant.tenantId})
                </option>
              ))}
            </select>
          </Field>
        )}

        <Field label="Date of birth" error={err('dateOfBirth')}>
          <input
            type="date"
            name="dateOfBirth"
            defaultValue={initial?.dateOfBirth ? initial.dateOfBirth.slice(0, 10) : ''}
            className="input"
            required
          />
        </Field>
        <Field label="Gender" error={err('gender')}>
          <select name="gender" defaultValue={initial?.gender ?? ''} className="input">
            <option value="">—</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </Field>
        <Field label="Region" error={err('region')}>
          <input name="region" defaultValue={initial?.region ?? ''} className="input" />
        </Field>
        <Field label="Language" error={err('language')}>
          <input name="language" defaultValue={initial?.language ?? 'eng'} className="input" />
        </Field>
        <Field label="Profile image path" error={err('image')}>
          <input name="image" defaultValue={initial?.image ?? ''} className="input font-mono text-xs" />
        </Field>
        <Field label={isEdit ? 'New password (leave blank to keep current)' : 'Password'} error={err('password')}>
          <input type="password" name="password" className="input" required={!isEdit} minLength={6} />
        </Field>
        <div className="flex items-center gap-2 pt-6">
          <input
            type="checkbox"
            id="isLock"
            name="isLock"
            defaultChecked={initial?.isLock ?? false}
            className="h-4 w-4 rounded border-ink-300"
          />
          <label htmlFor="isLock" className="text-sm text-ink-700">
            Lock this account (blocks sign-in)
          </label>
        </div>
      </fieldset>

      {!readOnly && <SubmitButton label={submitLabel} />}
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {error && <p className="text-xs text-danger mt-1">{error}</p>}
    </div>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-accent">
      {pending ? 'Saving…' : label}
    </button>
  );
}
