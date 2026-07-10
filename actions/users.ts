'use server';

import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/authz';

const emptyToNull = (v: unknown) => (v === '' ? null : v);
const emptyToUndefined = (v: unknown) => (v === '' ? undefined : v);

const ROLES = ['client', 'owner', 'tenant'] as const;

const baseUserFields = {
  username: z.string().min(1, 'Name is required').max(255),
  userId: z.string().min(1, 'User ID is required').max(100),
  role: z.enum(ROLES, { errorMap: () => ({ message: 'Choose a role' }) }),
  tenantId: z.preprocess(emptyToNull, z.string().nullable().optional()),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.preprocess(emptyToNull, z.string().nullable().optional()),
  region: z.preprocess(emptyToNull, z.string().nullable().optional()),
  image: z.preprocess(emptyToNull, z.string().nullable().optional()),
  language: z.preprocess(emptyToNull, z.string().nullable().optional()),
  isLock: z.preprocess((v) => v === 'on' || v === 'true', z.boolean()),
};

const createUserSchema = z.object({
  ...baseUserFields,
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const updateUserSchema = z.object({
  ...baseUserFields,
  password: z.preprocess(emptyToUndefined, z.string().min(6, 'Password must be at least 6 characters').optional()),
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

  const passwordHash = await bcrypt.hash(data.password, 10);

  try {
    const user = await prisma.user.create({
      data: {
        username: data.username,
        userId: data.userId,
        passwordHash,
        role: data.role,
        dateOfBirth: new Date(data.dateOfBirth),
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

    if (data.role === 'tenant' && data.tenantId) {
      await prisma.userTenant.create({
        data: {
          userId: user.userId,
          tenantId: data.tenantId,
        },
      });
    } else {
      await prisma.userTenant.deleteMany({ where: { userId: user.userId } });
    }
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
    await prisma.user.update({
      where: { id },
      data: {
        username: data.username,
        userId: data.userId,
        role: data.role,
        dateOfBirth: new Date(data.dateOfBirth),
        gender: data.gender ?? null,
        region: data.region ?? null,
        image: data.image ?? null,
        language: data.language ?? 'eng',
        isLock: data.isLock,
        updateDate: new Date(),
        ...(data.password ? { passwordHash: await bcrypt.hash(data.password, 10) } : {}),
      },
    });

    if (data.role === 'tenant' && data.tenantId) {
      await prisma.userTenant.deleteMany({ where: { userId: existing?.userId ?? '' } });
      await prisma.userTenant.create({
        data: {
          userId: data.userId,
          tenantId: data.tenantId,
        },
      });
    } else {
      await prisma.userTenant.deleteMany({ where: { userId: data.userId } });
    }
    revalidatePath('/dashboard/users');
    revalidatePath(`/dashboard/users/${id}`);
    return { ok: true, message: 'Saved.' };
  } catch (e: any) {
    return { ok: false, message: e?.message ?? 'Failed to update user.' };
  }
}

export async function toggleUserDeleted(id: number, disable: boolean) {
  await requireAdmin();
  await prisma.user.update({ where: { id }, data: { deleteFlag: disable ? 1 : 0 } });
  revalidatePath('/dashboard/users');
  revalidatePath(`/dashboard/users/${id}`);
}

export async function deleteUser(id: number) {
  await requireAdmin();
  await prisma.user.delete({ where: { id } });
  revalidatePath('/dashboard/users');
  redirect('/dashboard/users');
}
