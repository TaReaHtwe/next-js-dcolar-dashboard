'use client';

import { useFormState, useFormStatus } from 'react-dom';
import type { NewsFeedFormState } from '@/actions/news-feed';

type NewsFeedInitial = {
  title: string;
  image: string;
  body: string;
  url: string | null;
  tenantId: string | null;
  isBanner: boolean;
  displayDate: string | null;
  endDate: string | null;
};

const initialState: NewsFeedFormState = { ok: false };

export default function NewsFeedForm({
  action,
  tenants = [],
  initial,
  submitLabel = 'Save',
}: {
  action: (prevState: NewsFeedFormState, formData: FormData) => Promise<NewsFeedFormState>;
  tenants?: { tenantId: string; tenantName: string }[];
  initial?: Partial<NewsFeedInitial>;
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

      <fieldset className="card p-6 grid gap-4">
        <Field label="Title" error={err('title')} full>
          <input name="title" defaultValue={initial?.title} className="input" required />
        </Field>

        <Field label="Image path" error={err('image')} full hint="Example: /img_src/news/banner.jpg">
          <input name="image" defaultValue={initial?.image} className="input font-mono text-xs" required />
        </Field>

        <Field label="Body" error={err('body')} full>
          <textarea name="body" defaultValue={initial?.body} rows={5} className="input" required />
        </Field>

        <Field label="Link URL" error={err('url')} hint="Optional">
          <input name="url" defaultValue={initial?.url ?? ''} className="input" />
        </Field>

        <Field label="Tenant" error={err('tenantId')} hint="Optional, leave blank for all tenants">
          <select name="tenantId" defaultValue={initial?.tenantId ?? ''} className="input">
            <option value="">All tenants</option>
            {tenants.map((tenant) => (
              <option key={tenant.tenantId} value={tenant.tenantId}>
                {tenant.tenantName} ({tenant.tenantId})
              </option>
            ))}
          </select>
        </Field>

        <Field label="Banner" error={err('isBanner')}>
          <label className="flex items-center gap-2 text-sm text-ink-600">
            <input
              type="checkbox"
              name="isBanner"
              defaultChecked={Boolean(initial?.isBanner)}
              className="h-4 w-4 rounded border-ink-300"
            />
            Mark as banner post
          </label>
        </Field>

        <Field label="Display date" error={err('displayDate')}>
          <input type="datetime-local" name="displayDate" defaultValue={initial?.displayDate ?? ''} className="input" />
        </Field>

        <Field label="End date" error={err('endDate')}>
          <input type="datetime-local" name="endDate" defaultValue={initial?.endDate ?? ''} className="input" />
        </Field>
      </fieldset>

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
