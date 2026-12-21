'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { mutate } from '@/lib/api';
import { requireAdmin } from '@/lib/authz';

const categorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
});

export type CategoryFormState = { ok: boolean; errors?: Record<string, string[]>; message?: string };

export async function createCategory(_prev: CategoryFormState, formData: FormData): Promise<CategoryFormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  try {
    const category = await mutate('businessCategory','create',{ data: { name: parsed.data.name } });
    revalidatePath('/dashboard/settings/business-categories');
    redirect(`/dashboard/settings/business-categories/${category.id}`);
  } catch (e: any) {
    if (e?.digest?.startsWith?.('NEXT_REDIRECT')) throw e;
    return { ok: false, message: e?.message ?? 'Failed to create category.' };
  }
}

export async function updateCategory(
  id: number,
  _prev: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  try {
    await mutate('businessCategory','update',{ where: { id }, data: { name: parsed.data.name } });
    revalidatePath('/dashboard/settings/business-categories');
    revalidatePath(`/dashboard/settings/business-categories/${id}`);
    return { ok: true, message: 'Saved.' };
  } catch (e: any) {
    return { ok: false, message: e?.message ?? 'Failed to update category.' };
  }
}

export async function deleteCategory(id: number) {
  await requireAdmin();
  await mutate('businessCategory','delete',{ where: { id } });
  revalidatePath('/dashboard/settings/business-categories');
  redirect('/dashboard/settings/business-categories');
}
