'use client';

import { useMemo, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import type { TenantFormState } from '@/actions/tenants';

type Category = { id: number; name: string };
type TemplateOption = { templateId: string | null; stampCount: number | null };
type TenantInitial = {
  tenantId: string;
  tenantName: string;
  information: string | null;
  tenantPh: string;
  businessCategoryId: number;
  templateId: string;
  oneStampValue: number;
  cardTemplateFront: string;
  cardTemplateBg: string;
  stampPath: string;
  tenantImage: string | null;
  cardExpiredMonths: number | null;
  cardExpiredType: string | null;
  facebookUrl: string | null;
  tiktokUrl: string | null;
  endDate: string | null;
};

const initialState: TenantFormState = { ok: false };

export default function TenantForm({
  action,
  categories,
  templates = [],
  initial,
  submitLabel = 'Save',
  readOnly = false,
}: {
  action: (prevState: TenantFormState, formData: FormData) => Promise<TenantFormState>;
  categories: Category[];
  templates?: TemplateOption[];
  initial?: Partial<TenantInitial>;
  submitLabel?: string;
  readOnly?: boolean;
}) {
  const [state, formAction] = useFormState(action, initialState);
  const [selectedTemplateId, setSelectedTemplateId] = useState(initial?.templateId ?? '');
  const err = (field: string) => state.errors?.[field]?.[0];

  const selectedTemplate = useMemo(
    () => templates.find((template) => template.templateId === selectedTemplateId),
    [selectedTemplateId, templates]
  );

  const stampCountValue = selectedTemplate?.stampCount ?? initial?.oneStampValue ?? 0;

  return (
    <form action={formAction} className="space-y-8">
      {readOnly && (
        <div className="rounded-lg px-4 py-3 text-sm bg-ink-100 text-ink-600">
          View only — tenant staff accounts can&apos;t edit the merchant profile.
        </div>
      )}
      {state.message && (
        <div className={`rounded-lg px-4 py-3 text-sm ${state.ok ? 'bg-ok/10 text-ok' : 'bg-danger/10 text-danger'}`}>
          {state.message}
        </div>
      )}

      <fieldset disabled={readOnly} className="space-y-8">
      <Section title="Identity">
        <Field label="Tenant ID" error={err('tenantId')}>
          <input name="tenantId" defaultValue={initial?.tenantId} className="input font-mono" required />
        </Field>
        <Field label="Merchant name" error={err('tenantName')}>
          <input name="tenantName" defaultValue={initial?.tenantName} className="input" required />
        </Field>
        <Field label="Business category" error={err('businessCategoryId')}>
          <select
            name="businessCategoryId"
            defaultValue={initial?.businessCategoryId ?? ''}
            className="input"
            required
          >
            <option value="" disabled>
              Select a category…
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Phone" error={err('tenantPh')}>
          <input name="tenantPh" defaultValue={initial?.tenantPh} className="input" required />
        </Field>
        <Field label="About / description" error={err('information')} full>
          <textarea name="information" defaultValue={initial?.information ?? ''} rows={3} className="input" />
        </Field>
      </Section>

      <Section title="Loyalty card setup">
        <Field label="Card template ID" error={err('templateId')}>
          <select
            name="templateId"
            defaultValue={initial?.templateId ?? ''}
            className="input"
            required
            onChange={(event) => setSelectedTemplateId(event.target.value)}
          >
            <option value="" disabled>
              Select a card template…
            </option>
            {templates.map((template, index) => (
              <option key={`${template.templateId ?? 'empty'}-${index}`} value={template.templateId ?? ''}>
                {template.templateId ?? '—'}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Number of stamps in a card" error={err('oneStampValue')}>
          <input
            type="number"
            name="oneStampValue"
            value={stampCountValue}
            className="input bg-ink-50"
            min={0}
            readOnly
          />
        </Field>
        <Field label="Card expiry (months)" error={err('cardExpiredMonths')}>
          <input
            type="number"
            name="cardExpiredMonths"
            defaultValue={initial?.cardExpiredMonths ?? ''}
            className="input"
            min={0}
          />
        </Field>
        <Field label="Card expiry type" error={err('cardExpiredType')}>
          <select name="cardExpiredType" defaultValue={initial?.cardExpiredType ?? ''} className="input">
            <option value="">None</option>
            <option value="completed">Completed</option>
            <option value="generated">Generated</option>
          </select>
        </Field>
        <ImageUploadField
          label="Card front template"
          fileFieldName="cardTemplateFrontFile"
          pathFieldName="cardTemplateFront"
          currentPath={initial?.cardTemplateFront}
          error={err('cardTemplateFront')}
          required
        />
        <ImageUploadField
          label="Card background template"
          fileFieldName="cardTemplateBgFile"
          pathFieldName="cardTemplateBg"
          currentPath={initial?.cardTemplateBg}
          error={err('cardTemplateBg')}
          required
        />
        <ImageUploadField
          label="Stamp icon"
          fileFieldName="stampPathFile"
          pathFieldName="stampPath"
          currentPath={initial?.stampPath}
          error={err('stampPath')}
          required
        />
      </Section>

      <Section title="Branding & links">
        <Field label="Tenant logo / image path" error={err('tenantImage')} full>
          <input name="tenantImage" defaultValue={initial?.tenantImage ?? ''} className="input font-mono text-xs" />
        </Field>
        <Field label="Facebook URL" error={err('facebookUrl')}>
          <input name="facebookUrl" defaultValue={initial?.facebookUrl ?? ''} className="input" />
        </Field>
        <Field label="TikTok URL" error={err('tiktokUrl')}>
          <input name="tiktokUrl" defaultValue={initial?.tiktokUrl ?? ''} className="input" />
        </Field>
        <Field label="End date" error={err('endDate')} hint="contract / listing end date, optional">
          <input
            type="date"
            name="endDate"
            defaultValue={initial?.endDate ? initial.endDate.slice(0, 10) : ''}
            className="input"
          />
        </Field>
      </Section>
      </fieldset>

      {!readOnly && <SubmitButton label={submitLabel} />}
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card p-6">
      <h3 className="font-semibold text-ink-900 mb-4">{title}</h3>
      <div className="grid sm:grid-cols-2 gap-4">{children}</div>
    </div>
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

function ImageUploadField({
  label,
  fileFieldName,
  pathFieldName,
  currentPath,
  error,
  required,
}: {
  label: string;
  fileFieldName: string;
  pathFieldName: string;
  currentPath?: string | null;
  error?: string;
  required?: boolean;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const previewSrc = preview ?? currentPath ?? null;

  return (
    <Field label={label} error={error} full>
      {/* Carries the existing saved path through unchanged when no new file is chosen. */}
      <input type="hidden" name={pathFieldName} defaultValue={currentPath ?? ''} />
      <div className="flex items-center gap-4">
        {previewSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewSrc}
            alt={label}
            className="h-32 w-64 rounded object-cover border border-ink-200 bg-ink-50 shrink-0"
          />
        ) : (
          <div className="h-32 w-64 rounded border border-dashed border-ink-200 shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <input
            type="file"
            name={fileFieldName}
            accept="image/*"
            className="input text-xs"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              setFileName(file?.name ?? null);
              setPreview(file ? URL.createObjectURL(file) : null);
            }}
          />
          <p className="text-xs text-ink-400 mt-1 truncate">
            {fileName
              ? `New file selected: ${fileName} — will be uploaded on save.`
              : currentPath
              ? `Current: ${currentPath}`
              : required
              ? 'No image uploaded yet — choose a file.'
              : 'No image uploaded.'}
          </p>
        </div>
      </div>
    </Field>
  );
}
