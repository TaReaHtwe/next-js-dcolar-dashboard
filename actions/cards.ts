'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { mutate } from '@/lib/api';
import { requireAdmin } from '@/lib/authz';

const emptyToNull = (v: unknown) => (v === '' ? null : v);

const cardSchema = z.object({
  reason: z.string().trim().min(5, 'Explain this card adjustment'),
  tenantId: z.string().min(1, 'Tenant is required').max(100),
  userId: z.string().min(1, 'Customer user ID is required').max(100),
  templateId: z.string().min(1, 'Template is required').max(255),
  stampCount: z.coerce.number().int().min(0),
  stampRequire: z.coerce.number().int().min(1),
  cardStatusId: z.coerce.number().int().min(1).max(4),
  expireDate: z.preprocess(emptyToNull, z.string().nullable().optional()),
  cardId: z.preprocess(emptyToNull, z.string().nullable().optional()),
});

export type CardFormState = { ok: boolean; errors?: Record<string, string[]>; message?: string };

export async function createCard(_prev: CardFormState, formData: FormData): Promise<CardFormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = cardSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const data = parsed.data;

  try {
    const card = await mutate('card','create',{
      reason: data.reason,
      data: {
        tenantId: data.tenantId,
        userId: data.userId,
        templateId: data.templateId,
        stampCount: data.stampCount,
        stampRequire: data.stampRequire,
        cardStatusId: data.cardStatusId,
        expireDate: data.expireDate ? new Date(data.expireDate) : null,
        cardId: data.cardId ?? null,
        createdAt: new Date(),
        updateDate: new Date(),
      },
    });
    revalidatePath('/dashboard/cards');
    redirect(`/dashboard/cards/${card.id}`);
  } catch (e: any) {
    if (e?.digest?.startsWith?.('NEXT_REDIRECT')) throw e;
    return { ok: false, message: e?.message ?? 'Failed to create card.' };
  }
}

export async function updateCard(
  id: number,
  _prev: CardFormState,
  formData: FormData
): Promise<CardFormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = cardSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const data = parsed.data;

  try {
    await mutate('card','update',{
      reason: data.reason,
      where: { id },
      data: {
        tenantId: data.tenantId,
        userId: data.userId,
        templateId: data.templateId,
        stampCount: data.stampCount,
        stampRequire: data.stampRequire,
        cardStatusId: data.cardStatusId,
        expireDate: data.expireDate ? new Date(data.expireDate) : null,
        cardId: data.cardId ?? null,
        updateDate: new Date(),
      },
    });
    revalidatePath('/dashboard/cards');
    revalidatePath(`/dashboard/cards/${id}`);
    return { ok: true, message: 'Saved.' };
  } catch (e: any) {
    return { ok: false, message: e?.message ?? 'Failed to update card.' };
  }
}

export async function deleteCard(id: number) {
  await requireAdmin();
  await mutate('card','delete',{ where: { id } });
  revalidatePath('/dashboard/cards');
  redirect('/dashboard/cards');
}
