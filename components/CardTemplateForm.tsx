'use client';

import { useFormState, useFormStatus } from 'react-dom';
import type { TemplateFormState } from '@/actions/card-templates';

type TemplateInitial = {
  templateId: string | null;
  stampCount: number;
  path: string;
  stampXY: string;
};

const initialState: TemplateFormState = { ok: false };

export default function CardTemplateForm({
  action,
  initial,
  submitLabel = 'Save',
}: {
  action: (prevState: TemplateFormState, formData: FormData) => Promise<TemplateFormState>;
  initial?: Partial<TemplateInitial>;
  submitLabel?: string;
}) {
  const [state, formAction] = useFormState(action, initialState);
  const err = (field: string) => state.errors?.[field]?.[0];

  return (
    <form action={formAction} className="space-y-6">
      {state.message && (
        <div className={`rounded-lg px-4 py-3 text-sm ${state.ok ? 'bg-ok/10 text-ok' : 'bg-danger/10 text-danger'}`}>
          {state.message}
        </div>
      )}

      <div className="card p-6 grid sm:grid-cols-2 gap-4">
        <Field label="Template ID" error={err('templateId')} hint="e.g. template_19 — used to link tenants and cards to this template">
          <input name="templateId" defaultValue={initial?.templateId ?? ''} className="input font-mono" />
        </Field>
        <Field label="Stamp count" error={err('stampCount')} hint="how many stamps this card layout holds">
          <input type="number" name="stampCount" defaultValue={initial?.stampCount ?? 8} min={1} className="input" required />
        </Field>
        <Field label="Template image path" error={err('path')} full hint="e.g. /img_src/CardTemplate/template19.png">
          <input name="path" defaultValue={initial?.path} className="input font-mono text-xs" required />
        </Field>
        <Field
          label="Stamp coordinates (stamp_x_y)"
          error={err('stampXY')}
          full
          hint="raw coordinate data your mobile app uses to place each stamp icon on the template — format follows whatever your existing rows use"
        >
          <textarea name="stampXY" defaultValue={initial?.stampXY} rows={4} className="input font-mono text-xs" required />
        </Field>
      </div>

      <SubmitButton label={submitLabel} />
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
