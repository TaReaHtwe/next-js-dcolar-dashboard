'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { mutate } from '@/lib/api';
import { requireAdmin } from '@/lib/authz';

const emptyToNull = (v: unknown) => (v === '' ? null : v);

const templateSchema = z.object({
  templateId: z.preprocess(emptyToNull, z.string().max(255).nullable().optional()),
  stampCount: z.coerce.number().int().min(1, 'Must be at least 1'),
  path: z.string().min(1, 'Template image path is required').max(255),
  stampXY: z.string().min(1, 'Stamp coordinate data is required'),
});

export type TemplateFormState = { ok: boolean; errors?: Record<string, string[]>; message?: string };

export async function createTemplate(_prev: TemplateFormState, formData: FormData): Promise<TemplateFormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = templateSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const data = parsed.data;

  try {
    const template = await mutate('cardTemplateMaster','create',{
      canvasWidth:Number(formData.get('canvasWidth')),canvasHeight:Number(formData.get('canvasHeight')),
      data: {
        templateId: data.templateId ?? null,
        stampCount: data.stampCount,
        path: data.path,
        stampXY: data.stampXY,
        createdAt: new Date(),
      },
    });
    revalidatePath('/dashboard/settings/card-templates');
    redirect(`/dashboard/settings/card-templates/${template.id}`);
  } catch (e: any) {
    if (e?.digest?.startsWith?.('NEXT_REDIRECT')) throw e;
    return { ok: false, message: e?.message ?? 'Failed to create template.' };
  }
}

export async function updateTemplate(
  id: number,
  _prev: TemplateFormState,
  formData: FormData
): Promise<TemplateFormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = templateSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const data = parsed.data;

  try {
    await mutate('cardTemplateMaster','update',{
      canvasWidth:Number(formData.get('canvasWidth')),canvasHeight:Number(formData.get('canvasHeight')),
      where: { id },
      data: {
        templateId: data.templateId ?? null,
        stampCount: data.stampCount,
        path: data.path,
        stampXY: data.stampXY,
      },
    });
    revalidatePath('/dashboard/settings/card-templates');
    revalidatePath(`/dashboard/settings/card-templates/${id}`);
    return { ok: true, message: 'Saved.' };
  } catch (e: any) {
    return { ok: false, message: e?.message ?? 'Failed to update template.' };
  }
}

export async function deleteTemplate(id: number) {
  await requireAdmin();
  await mutate('cardTemplateMaster','delete',{ where: { id } });
  revalidatePath('/dashboard/settings/card-templates');
  redirect('/dashboard/settings/card-templates');
}
