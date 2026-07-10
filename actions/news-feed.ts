'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/authz';

const emptyToNull = (v: unknown) => (v === '' ? null : v);

const newsFeedSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(255),
  image: z.string().trim().min(1, 'Image path is required').max(255),
  body: z.string().trim().min(1, 'Body is required'),
  url: z.preprocess(emptyToNull, z.string().nullable().optional()),
  tenantId: z.preprocess(emptyToNull, z.string().nullable().optional()),
  isBanner: z.preprocess((value) => value === 'on' || value === 'true' || value === true, z.boolean().optional()),
  displayDate: z.preprocess(emptyToNull, z.string().nullable().optional()),
  endDate: z.preprocess(emptyToNull, z.string().nullable().optional()),
});

export type NewsFeedFormState = {
  ok: boolean;
  errors?: Record<string, string[]>;
  message?: string;
};

export async function createNewsFeed(_prev: NewsFeedFormState, formData: FormData): Promise<NewsFeedFormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = newsFeedSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const data = parsed.data;

  try {
    const post = await prisma.newsFeed.create({
      data: {
        title: data.title,
        image: data.image,
        body: data.body,
        url: data.url ?? null,
        tenantId: data.tenantId ?? null,
        isBanner: data.isBanner ?? false,
        createAt: new Date(),
        displayDate: data.displayDate ? new Date(data.displayDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        deleteFlag: 0,
      },
    });

    revalidatePath('/dashboard/news-feed');
    redirect(`/dashboard/news-feed/${post.id}`);
  } catch (e: any) {
    if (e?.digest?.startsWith?.('NEXT_REDIRECT')) throw e;
    return { ok: false, message: e?.message ?? 'Failed to create news post.' };
  }
}

export async function updateNewsFeed(
  id: number,
  _prev: NewsFeedFormState,
  formData: FormData
): Promise<NewsFeedFormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = newsFeedSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const data = parsed.data;

  try {
    await prisma.newsFeed.update({
      where: { id },
      data: {
        title: data.title,
        image: data.image,
        body: data.body,
        url: data.url ?? null,
        tenantId: data.tenantId ?? null,
        isBanner: data.isBanner ?? false,
        displayDate: data.displayDate ? new Date(data.displayDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
      },
    });

    revalidatePath('/dashboard/news-feed');
    revalidatePath(`/dashboard/news-feed/${id}`);
    return { ok: true, message: 'Saved.' };
  } catch (e: any) {
    return { ok: false, message: e?.message ?? 'Failed to update news post.' };
  }
}

export async function toggleNewsFeedEnabled(id: number, disable: boolean) {
  await requireAdmin();
  await prisma.newsFeed.update({
    where: { id },
    data: { deleteFlag: disable ? 1 : 0 },
  });

  revalidatePath('/dashboard/news-feed');
  revalidatePath(`/dashboard/news-feed/${id}`);
}

export async function deleteNewsFeed(id: number) {
  await requireAdmin();
  await prisma.newsFeed.delete({ where: { id } });
  revalidatePath('/dashboard/news-feed');
  redirect('/dashboard/news-feed');
}
