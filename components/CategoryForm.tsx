'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import type { CategoryFormState } from '@/actions/business-categories';

const initialState: CategoryFormState = { ok: false };

export default function CategoryForm({
  action,
  initial,
  submitLabel = 'Save',
}: {
  action: (prevState: CategoryFormState, formData: FormData) => Promise<CategoryFormState>;
  initial?: { name: string };
  submitLabel?: string;
}) {
  const [state, formAction] = useActionState(action, initialState);
  const err = state.errors?.name?.[0];

  return (
    <form action={formAction} className="space-y-6">
      {state.message && (
        <div className={`rounded-lg px-4 py-3 text-sm ${state.ok ? 'bg-ok/10 text-ok' : 'bg-danger/10 text-danger'}`}>
          {state.message}
        </div>
      )}

      <div className="card p-6">
        <label className="label">Category name</label>
        <input name="name" defaultValue={initial?.name} className="input" required />
        {err && <p className="text-xs text-danger mt-1">{err}</p>}
      </div>

      <SubmitButton label={submitLabel} />
    </form>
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
