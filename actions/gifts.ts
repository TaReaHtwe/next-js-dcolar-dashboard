'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/authz';

const emptyToNull = (v: unknown) => (v === '' ? null : v);

function normalizeGiftStatus(value: string) {
  const normalized = value.trim().toLowerCase();

  if (normalized === 'active' || normalized === '0') {
    return '0';
  }

  if (normalized === 'inactive' || normalized === '1') {
    return '1';
  }

  return '0';
}

const giftSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  description: z.string().min(1, 'Description is required'),
  tenantId: z.string().min(1, 'Tenant is required').max(100),
  requireCard: z.coerce.number().int().min(1, 'Must require at least 1 stamp'),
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
  const giftStatus = normalizeGiftStatus(data.giftStatus);

  try {
    const latestGift = await prisma.gift.findFirst({
      orderBy: { id: 'desc' },
      select: { id: true },
    });

    const nextId = (latestGift?.id ?? 0) + 1;

    const gift = await prisma.gift.create({
      data: {
        id: nextId,
        name: data.name,
        description: data.description,
        tenantId: data.tenantId,
        requireCard: data.requireCard,
        giftImage: data.giftImage,
        giftStatus,
        giftId: String(nextId),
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
  const giftStatus = normalizeGiftStatus(data.giftStatus);

  const existingGift = await prisma.gift.findUnique({
    where: { id },
    select: { giftId: true },
  });

  const giftId = data.giftId ?? existingGift?.giftId ?? null;

  try {
    await prisma.gift.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        tenantId: data.tenantId,
        requireCard: data.requireCard,
        giftImage: data.giftImage,
        giftStatus,
        giftId,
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
  await prisma.gift.delete({ where: { id } });
  revalidatePath('/dashboard/gifts');
  redirect('/dashboard/gifts');
}
