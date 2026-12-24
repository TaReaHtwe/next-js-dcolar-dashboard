import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assignmentFilter, cardFilters, giftFilters, normalizeListParams, redemptionFilters, tenantFilter, userFilters } from '../lib/list-filters';

const owner = { role: 'owner' as const, tenantId: null };
const merchant = { role: 'tenant' as const, tenantId: 'shop-a' };

test('list parameters normalize repeated values and merchant scope cannot be overridden', () => {
  assert.deepEqual(normalizeListParams({ q: ['first', 'second'], page: '2' }), { q: 'first', page: '2' });
  assert.deepEqual(tenantFilter({ tenant: 'shop-b' }, merchant), { tenantId: 'shop-a' });
  assert.deepEqual(tenantFilter({ tenant: 'shop-b' }, { role: 'tenant', tenantId: null }), { tenantId: '__none__' });
  for (const filters of [cardFilters, giftFilters, redemptionFilters]) {
    assert.equal(filters({ tenant: 'shop-b', q: 'test' }, merchant).tenantId, 'shop-a');
  }
});

test('user role, status, search and assignment filters can be combined', () => {
  assert.deepEqual(userFilters({ q: ' Ann ', role: 'tenant', status: 'locked' }, owner), { AND: [
    { OR: ['username', 'userId', 'region'].map(key => ({ [key]: { contains: 'Ann', mode: 'insensitive' } })) },
    { role: 'tenant' }, { isLock: true, OR: [{ deleteFlag: null }, { deleteFlag: { not: 1 } }] },
  ] });
  assert.deepEqual(userFilters({ role: 'owner' }, merchant), { AND: [] });
  assert.deepEqual(assignmentFilter('shop:shop-a', ['staff-1']), { userId: { in: ['staff-1'] } });
  assert.deepEqual(assignmentFilter('unassigned', ['staff-1']), { userId: { notIn: ['staff-1'] } });
  assert.deepEqual(assignmentFilter('shop:missing', []), { userId: { in: [] } });
});

test('card and gift filters combine status, shop, and text', () => {
  assert.equal(cardFilters({ tenant: 'shop-a', status: '2', user: 'u1', q: '42' }, owner).cardStatusId, 2);
  assert.deepEqual(cardFilters({ user: 'u1' }, owner).userId, { contains: 'u1', mode: 'insensitive' });
  assert.equal(giftFilters({ tenant: 'shop-a', status: '0', q: 'coffee' }, owner).giftStatus, '0');
  assert.equal(giftFilters({ status: 'invalid' }, owner).giftStatus, undefined);
});

test('redemption dates include the entire final UTC day and reject invalid dates', () => {
  const where = redemptionFilters({ from: '2026-12-01', to: '2026-12-24', gift: 'coffee', q: 'slip' }, owner);
  assert.deepEqual(where.redeemDatetime, { gte: new Date('2026-12-01T00:00:00Z'), lt: new Date('2026-12-25T00:00:00Z') });
  assert.ok(where.OR);
  assert.ok(where.AND);
  assert.equal(redemptionFilters({ from: '2026-02-31' }, owner).redeemDatetime, undefined);
});
