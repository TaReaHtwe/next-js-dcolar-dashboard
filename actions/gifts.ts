'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { mutate } from '@/lib/api';
import { requireAdmin } from '@/lib/authz';

const emptyToNull = (v: unknown) => (v === '' ? null : v);

const giftSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  description: z.string().min(1, 'Description is required'),
  tenantId: z.string().min(1, 'Tenant is required').max(100),
  requireCard: z.coerce.number().int().min(1, 'Must require at least 1 completed card'),
  giftImage: z.string().min(1, 'Image path is required').max(255),
  giftStatus: z.string().min(1).max(15),
  giftId: z.preprocess(emptyToNull, z.string().nullable().optional()),
});

export type GiftFormState = { ok: boolean; errors?: Record<string, string[]>; message?: string };

export async function createGift(_prev: GiftFormState, formData: FormData): Promise<GiftFormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = giftSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const data = parsed.data;

  try {
    const gift = await mutate('gift','create',{
      data: {
        name: data.name,
        description: data.description,
        tenantId: data.tenantId,
        requireCard: data.requireCard,
        giftImage: data.giftImage,
        giftStatus: data.giftStatus,
        giftId: data.giftId ?? null,
        createdAt: new Date(),
      },
    });
    revalidatePath('/dashboard/gifts');
    redirect(`/dashboard/gifts/${gift.id}`);
  } catch (e: any) {
    if (e?.digest?.startsWith?.('NEXT_REDIRECT')) throw e;
    return { ok: false, message: e?.message ?? 'Failed to create gift.' };
  }
}

export async function updateGift(
  id: number,
  _prev: GiftFormState,
  formData: FormData
): Promise<GiftFormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = giftSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const data = parsed.data;

  try {
    await mutate('gift','update',{
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        tenantId: data.tenantId,
        requireCard: data.requireCard,
        giftImage: data.giftImage,
        giftStatus: data.giftStatus,
        giftId: data.giftId ?? null,
      },
    });
    revalidatePath('/dashboard/gifts');
    revalidatePath(`/dashboard/gifts/${id}`);
    return { ok: true, message: 'Saved.' };
  } catch (e: any) {
    return { ok: false, message: e?.message ?? 'Failed to update gift.' };
  }
}

export async function deleteGift(id: number) {
  await requireAdmin();
  await mutate('gift','delete',{ where: { id } });
  revalidatePath('/dashboard/gifts');
  redirect('/dashboard/gifts');
}
