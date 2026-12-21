'use server';

import { z } from 'zod';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { mutate } from '@/lib/api';
import { requireAdmin } from '@/lib/authz';

const emptyToNull = (v: unknown) => (v === '' ? null : v);
const emptyToUndefined = (v: unknown) => (v === '' ? undefined : v);

const ROLES = ['client', 'owner', 'tenant'] as const;

const baseUserFields = {
  username: z.string().min(1, 'Name is required').max(255),
  userId: z.string().min(1, 'User ID is required').max(100),
  role: z.enum(ROLES),
  dateOfBirth: z.preprocess(emptyToNull, z.iso.date().nullable()),
  gender: z.preprocess(emptyToNull, z.string().nullable().optional()),
  region: z.preprocess(emptyToNull, z.string().nullable().optional()),
  image: z.preprocess(emptyToNull, z.string().nullable().optional()),
  language: z.preprocess(emptyToNull, z.string().nullable().optional()),
  isLock: z.preprocess((v) => v === 'on' || v === 'true', z.boolean()),
};

const createUserSchema = z.object({
  ...baseUserFields,
  password: z.string().min(8, 'Password must be at least 8 characters').max(64),
});

const updateUserSchema = z.object({
  ...baseUserFields,
  password: z.preprocess(emptyToUndefined, z.string().min(8, 'Password must be at least 8 characters').max(64).optional()),
});

export type UserFormState = { ok: boolean; errors?: Record<string, string[]>; message?: string };

export async function createUser(_prev: UserFormState, formData: FormData): Promise<UserFormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = createUserSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const data = parsed.data;

  const existing = await prisma.user.findUnique({ where: { userId: data.userId } });
  if (existing) {
    return { ok: false, errors: { userId: ['A user with this User ID already exists.'] } };
  }



  try {
    const user = await mutate('user','create',{
      data: {
        username: data.username,
        userId: data.userId,
        password: data.password,
        role: data.role,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
        gender: data.gender ?? null,
        region: data.region ?? null,
        image: data.image ?? null,
        language: data.language ?? 'eng',
        isLock: data.isLock,
        registerDate: new Date(),
        updateDate: new Date(),
        deleteFlag: 0,
      },
    });
    revalidatePath('/dashboard/users');
    redirect(`/dashboard/users/${user.id}`);
  } catch (e: any) {
    if (e?.digest?.startsWith?.('NEXT_REDIRECT')) throw e;
    return { ok: false, message: e?.message ?? 'Failed to create user.' };
  }
}

export async function updateUser(
  id: number,
  _prev: UserFormState,
  formData: FormData
): Promise<UserFormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = updateUserSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const data = parsed.data;

  const existing = await prisma.user.findUnique({ where: { userId: data.userId } });
  if (existing && existing.id !== id) {
    return { ok: false, errors: { userId: ['A different user already has this User ID.'] } };
  }

  try {
    await mutate('user','update',{
      where: { id },
      data: {
        username: data.username,
        userId: data.userId,
        role: data.role,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
        gender: data.gender ?? null,
        region: data.region ?? null,
        image: data.image ?? null,
        language: data.language ?? 'eng',
        isLock: data.isLock,
        updateDate: new Date(),
        ...(data.password ? { password: data.password } : {}),
      },
    });
    revalidatePath('/dashboard/users');
    revalidatePath(`/dashboard/users/${id}`);
    return { ok: true, message: 'Saved.' };
  } catch (e: any) {
    return { ok: false, message: e?.message ?? 'Failed to update user.' };
  }
}

export async function toggleUserDeleted(id: number, disable: boolean) {
  await requireAdmin();
  await mutate('user','update',{ where: { id }, data: { deleteFlag: disable ? 1 : 0 } });
  revalidatePath('/dashboard/users');
  revalidatePath(`/dashboard/users/${id}`);
}

export async function deleteUser(id: number) {
  await requireAdmin();
  await mutate('user','delete',{ where: { id } });
  revalidatePath('/dashboard/users');
  redirect('/dashboard/users');
}
