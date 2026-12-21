import StaffAssignment from '@/components/StaffAssignment';
import { notFound, redirect } from 'next/navigation';
import Topbar from '@/components/Topbar';
import UserForm from '@/components/UserForm';
import UserDangerZone from '@/components/UserDangerZone';
import { prisma } from '@/lib/prisma';
import { updateUser } from '@/actions/users';
import { requireSessionUser } from '@/lib/authz';
import { fmtDateTime } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function UserDetailPage({ params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params=await paramsPromise;
  const sessionUser = await requireSessionUser();
  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) notFound();

  const isOwner = sessionUser.role === 'owner';

  if (!isOwner) {
    // Tenant staff may only view customers who have collected a stamp at
    // their own shop — verify that directly against the stamp table rather
    // than trusting the list page's filtering.
    if (!sessionUser.tenantId) redirect('/dashboard');
    const stamped = await prisma.stamp.findFirst({
      where: { userId: user.userId, tenantId: sessionUser.tenantId },
    });
    if (!stamped) redirect('/dashboard/users');
  }

  const cardWhere = isOwner ? { userId: user.userId } : { userId: user.userId, tenantId: sessionUser.tenantId! };
  const redemptionWhere = isOwner
    ? { userId: user.userId }
    : { userId: user.userId, tenantId: sessionUser.tenantId! };

  const [cardCount, tenantMemberships, recentActivity] = await Promise.all([
    prisma.card.count({ where: cardWhere }),
    isOwner ? prisma.userTenant.count({ where: { userId: user.userId } }) : Promise.resolve(null),
    prisma.stamp.findMany({
      where: isOwner ? { userId: user.userId } : { userId: user.userId, tenantId: sessionUser.tenantId! },
      orderBy: { id: 'desc' },
      take: 10,
    }),
  ]);

  const shops = isOwner && user.role==='tenant' ? await prisma.tenant.findMany({where:{deleteFlag:0},select:{tenantId:true,tenantName:true},orderBy:{tenantName:'asc'}}):[];
  return (
    <div>
      <Topbar title={user.username} subtitle={`User ID ${user.userId}`} />

      <div className="p-6 lg:p-8 max-w-2xl space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <MiniStat label={isOwner ? 'Cards' : 'Cards at your shop'} value={cardCount} />
          {isOwner ? (
            <MiniStat label="Tenant memberships" value={tenantMemberships ?? 0} />
          ) : (
            <MiniStat label="Stamps at your shop" value={recentActivity.length} />
          )}
        </div>

        {isOwner && user.role==='tenant' && <StaffAssignment userId={user.userId} shops={shops}/>}
        <UserForm
          action={updateUser.bind(null, id)}
          isEdit
          readOnly={!isOwner}
          initial={{
            username: user.username,
            userId: user.userId,
            role: user.role,
            dateOfBirth: user.dateOfBirth?.toISOString() ?? '',
            gender: user.gender,
            region: user.region,
            image: user.image,
            language: user.language,
            isLock: !!user.isLock,
          }}
          submitLabel="Save changes"
        />

        {!isOwner && (
          <div className="card">
            <div className="px-5 py-4 border-b border-ink-100">
              <h3 className="font-semibold text-ink-900">Recent stamp activity at your shop</h3>
            </div>
            <ul className="divide-y divide-ink-50">
              {recentActivity.length === 0 && (
                <li className="px-5 py-6 text-sm text-ink-400">No activity yet.</li>
              )}
              {recentActivity.map((s) => (
                <li key={s.id} className="px-5 py-3 flex items-center justify-between text-sm">
                  <span>{s.stampCount ?? 1} stamp(s)</span>
                  <span className="text-ink-400 font-mono text-xs">{fmtDateTime(s.stampAt)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {isOwner && <UserDangerZone id={user.id} disabled={user.deleteFlag === 1} />}
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="card p-4 text-center">
      <div className="text-2xl font-display font-semibold text-ink-900">{value}</div>
      <div className="text-xs text-ink-400 mt-0.5">{label}</div>
    </div>
  );
}
