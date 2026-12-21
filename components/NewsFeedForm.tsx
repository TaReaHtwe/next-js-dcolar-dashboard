'use client';
import ImageField from './ImageField';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import type { NewsFeedFormState } from '@/actions/news-feed';

type Tenant = { tenantId: string; tenantName: string };
type PostInitial = {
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
  tenants,
  initial,
  submitLabel = 'Save',
}: {
  action: (prevState: NewsFeedFormState, formData: FormData) => Promise<NewsFeedFormState>;
  tenants: Tenant[];
  initial?: Partial<PostInitial>;
  submitLabel?: string;
}) {
  const [state, formAction] = useActionState(action, initialState);
  const err = (field: string) => state.errors?.[field]?.[0];

  return (
    <form action={formAction} className="space-y-6">
      {state.message && (
        <div className={`rounded-lg px-4 py-3 text-sm ${state.ok ? 'bg-ok/10 text-ok' : 'bg-danger/10 text-danger'}`}>
          {state.message}
        </div>
      )}

      <div className="card p-6 grid sm:grid-cols-2 gap-4">
        <Field label="Title" error={err('title')} full>
          <input name="title" defaultValue={initial?.title} className="input" required />
        </Field>
        <Field label="Body" error={err('body')} full>
          <textarea name="body" defaultValue={initial?.body} rows={5} className="input" required />
        </Field>
        <Field label="Image path" error={err('image')} full hint="e.g. /img_src/News/promo1.jpg">
          <ImageField name="image" initial={initial?.image}/>
        </Field>
        <Field label="Link URL" error={err('url')} full hint="optional — where tapping the post sends the user">
          <input name="url" defaultValue={initial?.url ?? ''} className="input" />
        </Field>
        <Field label="Audience" error={err('tenantId')} hint="leave blank to show to every tenant's customers">
          <select name="tenantId" defaultValue={initial?.tenantId ?? ''} className="input">
            <option value="">All tenants</option>
            {tenants.map((t) => (
              <option key={t.tenantId} value={t.tenantId}>
                {t.tenantName} ({t.tenantId})
              </option>
            ))}
          </select>
        </Field>
        <div className="flex items-center gap-2 pt-6">
          <input
            type="checkbox"
            id="isBanner"
            name="isBanner"
            defaultChecked={initial?.isBanner ?? false}
            className="h-4 w-4 rounded border-ink-300"
          />
          <label htmlFor="isBanner" className="text-sm text-ink-700">
            Feature as a banner
          </label>
        </div>
        <Field label="Display date" error={err('displayDate')} hint="when this post starts showing, optional">
          <input
            type="date"
            name="displayDate"
            defaultValue={initial?.displayDate ? initial.displayDate.slice(0, 10) : ''}
            className="input"
          />
        </Field>
        <Field label="End date" error={err('endDate')} hint="when this post stops showing, optional">
          <input
            type="date"
            name="endDate"
            defaultValue={initial?.endDate ? initial.endDate.slice(0, 10) : ''}
            className="input"
          />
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
