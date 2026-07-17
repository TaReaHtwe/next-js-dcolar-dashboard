'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/authz';
import { resolveImagePathField } from '@/lib/upload';

const emptyToNull = (v: unknown) => (v === '' ? null : v);
// For optional numeric fields: z.coerce.number() on `null` becomes 0 (Number(null) === 0),
// which would silently turn "left blank" into "0". Route those through `undefined` instead,
// which .optional() short-circuits correctly, leaving the field genuinely unset.
const emptyToUndefined = (v: unknown) => (v === '' ? undefined : v);

const tenantSchema = z.object({
  tenantId: z.string().min(1, 'Tenant ID is required').max(100),
  tenantName: z.string().min(1, 'Name is required').max(255),
  information: z.preprocess(emptyToNull, z.string().nullable().optional()),
  tenantPh: z.string().min(1, 'Phone is required').max(50),
  businessCategoryId: z.coerce.number().int().positive('Choose a category'),
  templateId: z.string().min(1).max(255),
  oneStampValue: z.coerce.number().int().min(0),
  cardTemplateFront: z.string().min(1, 'Front template path is required').max(255),
  cardTemplateBg: z.string().min(1, 'Background template path is required').max(255),
  stampPath: z.string().min(1, 'Stamp icon path is required').max(255),
  tenantImage: z.preprocess(emptyToNull, z.string().nullable().optional()),
  cardExpiredMonths: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().optional()
  ),
  cardExpiredType: z.preprocess(emptyToNull, z.string().nullable().optional()),
  facebookUrl: z.preprocess(emptyToNull, z.string().nullable().optional()),
  tiktokUrl: z.preprocess(emptyToNull, z.string().nullable().optional()),
  endDate: z.preprocess(emptyToNull, z.string().nullable().optional()),
});

export type TenantFormState = {
  ok: boolean;
  errors?: Record<string, string[]>;
  message?: string;
};

export async function createTenant(_prev: TenantFormState, formData: FormData): Promise<TenantFormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());

  try {
    const [cardTemplateFront, cardTemplateBg, stampPath] = await Promise.all([
      resolveImagePathField(formData, 'cardTemplateFrontFile', 'cardTemplateFront', 'Tenant'),
      resolveImagePathField(formData, 'cardTemplateBgFile', 'cardTemplateBg', 'Tenant'),
      resolveImagePathField(formData, 'stampPathFile', 'stampPath', 'Tenant'),
    ]);
    if (cardTemplateFront !== undefined) raw.cardTemplateFront = cardTemplateFront;
    if (cardTemplateBg !== undefined) raw.cardTemplateBg = cardTemplateBg;
    if (stampPath !== undefined) raw.stampPath = stampPath;
  } catch (e: any) {
    return { ok: false, message: e?.message ?? 'Failed to process uploaded image.' };
  }

  const parsed = tenantSchema.safeParse(raw);

  if (!parsed.success) {
    return { ok: false, errors: parsed.error.flatten().fieldErrors };
  }

  const data = parsed.data;

  try {
    const tenant = await prisma.tenant.create({
      data: {
        tenantId: data.tenantId,
        tenantName: data.tenantName,
        information: data.information ?? null,
        tenantPh: data.tenantPh,
        businessCategoryId: data.businessCategoryId,
        templateId: data.templateId,
        oneStampValue: data.oneStampValue,
        cardTemplateFront: data.cardTemplateFront,
        cardTemplateBg: data.cardTemplateBg,
        stampPath: data.stampPath,
        tenantImage: data.tenantImage ?? null,
        cardExpiredMonths: data.cardExpiredMonths ?? null,
        cardExpiredType: data.cardExpiredType ?? null,
        facebookUrl: data.facebookUrl ?? null,
        tiktokUrl: data.tiktokUrl ?? null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        createdAt: new Date(),
        deleteFlag: 0,
      },
    });
    revalidatePath('/dashboard/tenants');
    redirect(`/dashboard/tenants/${tenant.id}`);
  } catch (e: any) {
    if (e?.digest?.startsWith?.('NEXT_REDIRECT')) throw e;
    return { ok: false, message: e?.message ?? 'Failed to create tenant.' };
  }
}

export async function updateTenant(
  id: number,
  _prev: TenantFormState,
  formData: FormData
): Promise<TenantFormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());

  try {
    const [cardTemplateFront, cardTemplateBg, stampPath] = await Promise.all([
      resolveImagePathField(formData, 'cardTemplateFrontFile', 'cardTemplateFront', 'Tenant'),
      resolveImagePathField(formData, 'cardTemplateBgFile', 'cardTemplateBg', 'Tenant'),
      resolveImagePathField(formData, 'stampPathFile', 'stampPath', 'Tenant'),
    ]);
    if (cardTemplateFront !== undefined) raw.cardTemplateFront = cardTemplateFront;
    if (cardTemplateBg !== undefined) raw.cardTemplateBg = cardTemplateBg;
    if (stampPath !== undefined) raw.stampPath = stampPath;
  } catch (e: any) {
    return { ok: false, message: e?.message ?? 'Failed to process uploaded image.' };
  }

  const parsed = tenantSchema.safeParse(raw);

  if (!parsed.success) {
    return { ok: false, errors: parsed.error.flatten().fieldErrors };
  }

  const data = parsed.data;

  try {
    await prisma.tenant.update({
      where: { id },
      data: {
        tenantId: data.tenantId,
        tenantName: data.tenantName,
        information: data.information ?? null,
        tenantPh: data.tenantPh,
        businessCategoryId: data.businessCategoryId,
        templateId: data.templateId,
        oneStampValue: data.oneStampValue,
        cardTemplateFront: data.cardTemplateFront,
        cardTemplateBg: data.cardTemplateBg,
        stampPath: data.stampPath,
        tenantImage: data.tenantImage ?? null,
        cardExpiredMonths: data.cardExpiredMonths ?? null,
        cardExpiredType: data.cardExpiredType ?? null,
        facebookUrl: data.facebookUrl ?? null,
        tiktokUrl: data.tiktokUrl ?? null,
        endDate: data.endDate ? new Date(data.endDate) : null,
      },
    });
    revalidatePath('/dashboard/tenants');
    revalidatePath(`/dashboard/tenants/${id}`);
    return { ok: true, message: 'Saved.' };
  } catch (e: any) {
    return { ok: false, message: e?.message ?? 'Failed to update tenant.' };
  }
}

export async function toggleTenantEnabled(id: number, disable: boolean) {
  await requireAdmin();
  await prisma.tenant.update({
    where: { id },
    data: { deleteFlag: disable ? 1 : 0 },
  });
  revalidatePath('/dashboard/tenants');
  revalidatePath(`/dashboard/tenants/${id}`);
}

export async function deleteTenant(id: number) {
  await requireAdmin();
  await prisma.tenant.delete({ where: { id } });
  revalidatePath('/dashboard/tenants');
  redirect('/dashboard/tenants');
}

// ---------- Branches (tenant_address) ----------

const branchSchema = z.object({
  tenantId: z.string().min(1).max(100),
  branchName: z.string().min(1, 'Branch name is required').max(255),
  branchPhone: z.preprocess(emptyToNull, z.string().nullable().optional()),
  branchAddress: z.preprocess(emptyToNull, z.string().nullable().optional()),
  latitude: z.preprocess(emptyToNull, z.string().nullable().optional()),
  longitude: z.preprocess(emptyToNull, z.string().nullable().optional()),
});

export type BranchFormState = { ok: boolean; errors?: Record<string, string[]>; message?: string };

export async function createBranch(_prev: BranchFormState, formData: FormData): Promise<BranchFormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = branchSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const data = parsed.data;
  await prisma.tenantAddress.create({
    data: {
      tenantId: data.tenantId,
      branchName: data.branchName,
      branchPhone: data.branchPhone ?? null,
      branchAddress: data.branchAddress ?? null,
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
      createdAt: new Date(),
      deleteFlag: 0,
    },
  });
  revalidatePath('/dashboard/tenants');
  return { ok: true, message: 'Branch added.' };
}

export async function updateBranch(
  id: number,
  _prev: BranchFormState,
  formData: FormData
): Promise<BranchFormState> {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = branchSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };

  const data = parsed.data;
  await prisma.tenantAddress.update({
    where: { id },
    data: {
      branchName: data.branchName,
      branchPhone: data.branchPhone ?? null,
      branchAddress: data.branchAddress ?? null,
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
    },
  });
  revalidatePath('/dashboard/tenants');
  return { ok: true, message: 'Branch updated.' };
}

export async function deleteBranch(id: number, tenantDbId: number) {
  await requireAdmin();
  await prisma.tenantAddress.delete({ where: { id } });
  revalidatePath('/dashboard/tenants');
  revalidatePath(`/dashboard/tenants/${tenantDbId}`);
}
