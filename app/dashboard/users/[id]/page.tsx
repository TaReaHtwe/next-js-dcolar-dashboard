import { notFound } from 'next/navigation';
import Topbar from '@/components/Topbar';
import UserForm from '@/components/UserForm';
import UserDangerZone from '@/components/UserDangerZone';
import { prisma } from '@/lib/prisma';
import { updateUser } from '@/actions/users';

export const dynamic = 'force-dynamic';

export default async function UserDetailPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) notFound();

  const [cardCount, tenantMemberships] = await Promise.all([
    prisma.card.count({ where: { userId: user.userId } }),
    prisma.userTenant.count({ where: { userId: user.userId } }),
  ]);

  return (
    <div>
      <Topbar title={user.username} subtitle={`User ID ${user.userId}`} />

      <div className="p-6 lg:p-8 max-w-2xl space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <MiniStat label="Cards" value={cardCount} />
          <MiniStat label="Tenant memberships" value={tenantMemberships} />
        </div>

        <UserForm
          action={updateUser.bind(null, id)}
          isEdit
          initial={{
            username: user.username,
            userId: user.userId,
            role: user.role,
            dateOfBirth: user.dateOfBirth.toISOString(),
            gender: user.gender,
            region: user.region,
            image: user.image,
            language: user.language,
            isLock: !!user.isLock,
          }}
          submitLabel="Save changes"
        />

        <UserDangerZone id={user.id} disabled={user.deleteFlag === 1} />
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
