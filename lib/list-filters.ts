import type { Prisma } from '@prisma/client';

export type ListParams = Record<string, string | string[] | undefined>;
export type FilterParams = Record<string, string | undefined>;
export type ListScope = { role: 'owner' | 'tenant'; tenantId: string | null };

export function normalizeListParams(params: ListParams): FilterParams {
  return Object.fromEntries(Object.entries(params).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));
}

export function filterText(value: string | undefined): string {
  return (value ?? '').trim().slice(0, 255);
}

export function tenantFilter(params: FilterParams, scope: ListScope): { tenantId?: string } {
  if (scope.role !== 'owner') return { tenantId: scope.tenantId || '__none__' };
  const tenantId = filterText(params.tenant);
  return tenantId ? { tenantId } : {};
}

const contains = (value: string) => ({ contains: value, mode: 'insensitive' as const });
const numericId = (q: string) => /^\d{1,9}$/.test(q) ? [{ id: Number(q) }] : [];

export function userFilters(params: FilterParams, scope: ListScope): Prisma.UserWhereInput {
  const q = filterText(params.q);
  const role = scope.role === 'owner' && ['client', 'tenant', 'owner'].includes(params.role ?? '') ? params.role : undefined;
  const status = params.status;
  const conditions: Prisma.UserWhereInput[] = [];
  if (q) conditions.push({ OR: [{ username: contains(q) }, { userId: contains(q) }, { region: contains(q) }] });
  if (role) conditions.push({ role });
  if (status === 'locked') conditions.push({ isLock: true, OR: [{ deleteFlag: null }, { deleteFlag: { not: 1 } }] });
  if (status === 'deleted') conditions.push({ deleteFlag: 1 });
  if (status === 'active') conditions.push({ AND: [{ OR: [{ isLock: false }, { isLock: null }] }, { OR: [{ deleteFlag: null }, { deleteFlag: { not: 1 } }] }] });
  return { AND: conditions };
}

export function assignmentFilter(value: string | undefined, userIds: string[]): Prisma.UserWhereInput {
  if (value === 'unassigned') return { userId: { notIn: userIds } };
  if (value === 'assigned' || value?.startsWith('shop:')) return { userId: { in: userIds } };
  return {};
}

export function cardFilters(params: FilterParams, scope: ListScope): Prisma.CardWhereInput {
  const q = filterText(params.q), user = filterText(params.user);
  const status = ['1', '2', '3', '4'].includes(params.status ?? '') ? Number(params.status) : undefined;
  return { ...tenantFilter(params, scope), ...(user && { userId: contains(user) }), ...(status && { cardStatusId: status }),
    ...(q && { OR: [{ cardId: contains(q) }, { userId: contains(q) }, { tenantId: contains(q) }, ...numericId(q)] }) };
}

export function giftFilters(params: FilterParams, scope: ListScope): Prisma.GiftWhereInput {
  const q = filterText(params.q);
  const status = ['0', '1'].includes(params.status ?? '') ? params.status : undefined;
  return { ...tenantFilter(params, scope), ...(status !== undefined && { giftStatus: status }),
    ...(q && { OR: [{ name: contains(q) }, { description: contains(q) }, { giftId: contains(q) }, { tenantId: contains(q) }, ...numericId(q)] }) };
}

// Date inputs follow the dashboard's existing UTC timestamp display.
function dateBoundary(value: string | undefined, nextDay: boolean): Date | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return undefined;
  if (nextDay) date.setUTCDate(date.getUTCDate() + 1);
  return date;
}

export function redemptionFilters(params: FilterParams, scope: ListScope): Prisma.GiftRedeemHistoryWhereInput {
  const q = filterText(params.q), user = filterText(params.user), gift = filterText(params.gift);
  const gte = dateBoundary(params.from, false), lt = dateBoundary(params.to, true);
  return { ...tenantFilter(params, scope), ...(user && { userId: contains(user) }),
    ...(gift && { OR: [{ giftName: contains(gift) }, { giftId: contains(gift) }] }),
    ...(gte || lt ? { redeemDatetime: { gte, lt } } : {}),
    ...(q && { AND: [{ OR: [{ userId: contains(q) }, { giftName: contains(q) }, { giftId: contains(q) }, { slipId: contains(q) }, { tenantId: contains(q) }, ...numericId(q)] }] }) };
}
