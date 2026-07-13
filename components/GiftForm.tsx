'use client';

import { useFormState, useFormStatus } from 'react-dom';
import type { GiftFormState } from '@/actions/gifts';

type Tenant = { tenantId: string; tenantName: string };
type GiftInitial = {
  name: string;
  description: string;
  tenantId: string;
  requireCard: number;
  giftImage: string;
  giftStatus: string;
  giftId: string | null;
};

const initialState: GiftFormState = { ok: false };

function getGiftStatusValue(value?: string) {
  const normalized = value?.trim().toLowerCase();

  if (normalized === 'active' || normalized === '0') {
    return '0';
  }

  if (normalized === 'inactive' || normalized === '1') {
    return '1';
  }

  return '0';
}

export default function GiftForm({
  action,
  tenants,
  initial,
  submitLabel = 'Save',
  readOnly = false,
}: {
  action: (prevState: GiftFormState, formData: FormData) => Promise<GiftFormState>;
  tenants: Tenant[];
  initial?: Partial<GiftInitial>;
  submitLabel?: string;
  readOnly?: boolean;
}) {
  const [state, formAction] = useFormState(action, initialState);
  const err = (field: string) => state.errors?.[field]?.[0];

  return (
    <form action={formAction} className="space-y-6">
      {readOnly && (
        <div className="rounded-lg px-4 py-3 text-sm bg-ink-100 text-ink-600">
          View only — tenant staff accounts can&apos;t edit the gift catalog.
        </div>
      )}
      {state.message && (
        <div className={`rounded-lg px-4 py-3 text-sm ${state.ok ? 'bg-ok/10 text-ok' : 'bg-danger/10 text-danger'}`}>
          {state.message}
        </div>
      )}

      <fieldset disabled={readOnly} className="card p-6 grid sm:grid-cols-2 gap-4">
        <Field label="Gift name" error={err('name')} full>
          <input name="name" defaultValue={initial?.name} className="input" required />
        </Field>
        <Field label="Description" error={err('description')} full>
          <textarea name="description" defaultValue={initial?.description} rows={3} className="input" required />
        </Field>
        <Field label="Tenant" error={err('tenantId')}>
          <select name="tenantId" defaultValue={initial?.tenantId ?? ''} className="input" required>
            <option value="" disabled>
              Select a merchant…
            </option>
            {tenants.map((t) => (
              <option key={t.tenantId} value={t.tenantId}>
                {t.tenantName} ({t.tenantId})
              </option>
            ))}
          </select>
        </Field>
        <Field label="Stamps required" error={err('requireCard')}>
          <input
            type="number"
            name="requireCard"
            defaultValue={initial?.requireCard ?? 1}
            min={1}
            className="input"
            required
          />
        </Field>
        <Field label="Image path" error={err('giftImage')} full hint="e.g. /img_src/Gift/shop/gift1.jpg">
          <input name="giftImage" defaultValue={initial?.giftImage} className="input font-mono text-xs" required />
        </Field>
        <Field label="Status" error={err('giftStatus')}>
          <select name="giftStatus" defaultValue={getGiftStatusValue(initial?.giftStatus)} className="input" required>
            <option value="0">Active (0)</option>
            <option value="1">Inactive (1)</option>
          </select>
        </Field>
        <Field label="External gift ID" error={err('giftId')} hint="optional">
          <input name="giftId" defaultValue={initial?.giftId ?? ''} className="input font-mono" />
        </Field>
      </fieldset>

      {!readOnly && <SubmitButton label={submitLabel} />}
    </form>
  );
}

function Field({
  label,
  error,
  hint,
  full,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label className="label">{label}</label>
      {children}
      {hint && !error && <p className="text-xs text-ink-400 mt-1">{hint}</p>}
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
