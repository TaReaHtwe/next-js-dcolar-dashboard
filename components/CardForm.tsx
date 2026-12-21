'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import type { CardFormState } from '@/actions/cards';

type Tenant = { tenantId: string; tenantName: string };
type Template = { templateId: string | null; path: string; stampCount: number };
type CardInitial = {
  tenantId: string;
  userId: string;
  templateId: string;
  stampCount: number;
  stampRequire: number;
  cardStatusId: number;
  expireDate: string | null;
  cardId: string | null;
};

const STATUS_OPTIONS = [
  { id: 1, label: 'ACTIVE' },
  { id: 2, label: 'FULL' },
  { id: 4, label: 'EXPIRED' },
];

const initialState: CardFormState = { ok: false };

export default function CardForm({
  action,
  tenants,
  templates,
  initial,
  submitLabel = 'Save',
  readOnly = false,
}: {
  action: (prevState: CardFormState, formData: FormData) => Promise<CardFormState>;
  tenants: Tenant[];
  templates: Template[];
  initial?: Partial<CardInitial>;
  submitLabel?: string;
  readOnly?: boolean;
}) {
  const [state, formAction] = useActionState(action, initialState);
  const err = (field: string) => state.errors?.[field]?.[0];

  return (
    <form action={formAction} className="space-y-6">
      {readOnly && (
        <div className="rounded-lg px-4 py-3 text-sm bg-ink-100 text-ink-600">
          View only — tenant staff accounts can&apos;t edit stamp cards.
        </div>
      )}
      {state.message && (
        <div className={`rounded-lg px-4 py-3 text-sm ${state.ok ? 'bg-ok/10 text-ok' : 'bg-danger/10 text-danger'}`}>
          {state.message}
        </div>
      )}

      <fieldset disabled={readOnly} className="card p-6 grid sm:grid-cols-2 gap-4">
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
        <Field label="Customer user ID" error={err('userId')}>
          <input name="userId" defaultValue={initial?.userId} className="input font-mono" required />
        </Field>
        <Field label="Card template" error={err('templateId')}>
          <select name="templateId" defaultValue={initial?.templateId ?? ''} className="input" required>
            <option value="" disabled>
              Select a template…
            </option>
            {templates.map((t) => (
              <option key={t.templateId ?? t.path} value={t.templateId ?? ''}>
                {t.templateId} — {t.stampCount} stamps
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status" error={err('cardStatusId')}>
          <select name="cardStatusId" defaultValue={initial?.cardStatusId ?? 1} className="input" required>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Stamps collected" error={err('stampCount')}>
          <input type="number" name="stampCount" defaultValue={initial?.stampCount ?? 0} min={0} className="input" required />
        </Field>
        <Field label="Total stamps per card" error={err('stampRequire')}>
          <input
            type="number"
            name="stampRequire"
            defaultValue={initial?.stampRequire ?? 10}
            min={1}
            className="input"
            required
          />
        </Field>
        <Field label="Expiry date" error={err('expireDate')} hint="optional">
          <input
            type="date"
            name="expireDate"
            defaultValue={initial?.expireDate ? initial.expireDate.slice(0, 10) : ''}
            className="input"
          />
        </Field>
        <Field label="External card ID" error={err('cardId')} hint="optional">
          <input name="cardId" defaultValue={initial?.cardId ?? ''} className="input font-mono" />
        </Field>
      </fieldset>

      {!readOnly && <label className="label">Reason for adjustment<textarea name="reason" className="input" minLength={5} required /></label>}
      {!readOnly && <SubmitButton label={submitLabel} />}
    </form>
  );
}

function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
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
