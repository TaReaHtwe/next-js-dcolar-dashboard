'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { mutate } from '@/lib/api';
import { requireAdmin } from '@/lib/authz';

const emptyToNull = (v: unknown) => (v === '' ? null : v);

const postSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  image: z.string().min(1, 'Image path is required').max(255),
  body: z.string().min(1, 'Body is required'),
  url: z.preprocess(emptyToNull, z.string().max(255).nullable().optional()),
  tenantId: z.preprocess(emptyToNull, z.string().max(255).nullable().optional()),
  isBanner: z.preprocess((v) => v === 'on' || v === 'true', z.boolean()),
  displayDate: z.preprocess(emptyToNull, z.string().nullable().optional()),
  endDate: z.preprocess(emptyToNull, z.string().nullable().optional()),
});

export type NewsFeedFormState = { ok: boolean; errors?: Record<string, string[]>; message?: string };

export async function createNewsFeedPost(
  _prev: NewsFeedFormState,
  formData: FormData
): Promise<NewsFeedFormState> {
  await requireAdmin();

  const raw = Object.fromEntries(formData.entries());
  const parsed = postSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const data = parsed.data;

  try {
    const post = await mutate('newsFeed','create',{
      data: {
        title: data.title,
        image: data.image,
        body: data.body,
        url: data.url ?? null,
        tenantId: data.tenantId ?? null,
        isBanner: data.isBanner,
        displayDate: data.displayDate ? new Date(data.displayDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        createAt: new Date(),
        deleteFlag: 0,
      },
    });
    revalidatePath('/dashboard/news-feed');
    redirect(`/dashboard/news-feed/${post.id}`);
  } catch (e: any) {
    if (e?.digest?.startsWith?.('NEXT_REDIRECT')) throw e;
    return { ok: false, message: e?.message ?? 'Failed to create post.' };
  }
}

export async function updateNewsFeedPost(
  id: number,
  _prev: NewsFeedFormState,
  formData: FormData
): Promise<NewsFeedFormState> {
  await requireAdmin();

  const raw = Object.fromEntries(formData.entries());
  const parsed = postSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const data = parsed.data;

  try {
    await mutate('newsFeed','update',{
      where: { id },
      data: {
        title: data.title,
        image: data.image,
        body: data.body,
        url: data.url ?? null,
        tenantId: data.tenantId ?? null,
        isBanner: data.isBanner,
        displayDate: data.displayDate ? new Date(data.displayDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
      },
    });
    revalidatePath('/dashboard/news-feed');
    revalidatePath(`/dashboard/news-feed/${id}`);
    return { ok: true, message: 'Saved.' };
  } catch (e: any) {
    return { ok: false, message: e?.message ?? 'Failed to update post.' };
  }
}

export async function toggleNewsFeedPostVisible(id: number, hide: boolean) {
  await requireAdmin();
  await mutate('newsFeed','update',{ where: { id }, data: { deleteFlag: hide ? 1 : 0 } });
  revalidatePath('/dashboard/news-feed');
  revalidatePath(`/dashboard/news-feed/${id}`);
}

export async function deleteNewsFeedPost(id: number) {
  await requireAdmin();
  await mutate('newsFeed','delete',{ where: { id } });
  revalidatePath('/dashboard/news-feed');
  redirect('/dashboard/news-feed');
}
