import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';

export type DashboardRole = 'owner' | 'tenant';

export type SessionUser = {
  name?: string | null;
  userId: string;
  role: DashboardRole;
  /** The tenant_id (string code) this account belongs to. Only set for role="tenant". */
  tenantId: string | null;
};

/** Returns the signed-in dashboard user, or null if not signed in. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  return session.user as unknown as SessionUser;
}

/** Returns the signed-in user, redirecting to /login if there isn't one. */
export async function requireSessionUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  return user;
}

/** Returns the signed-in user, redirecting non-admins back to the overview page. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireSessionUser();
  if (user.role !== 'owner') redirect('/dashboard');
  return user;
}

export function isAdmin(user: Pick<SessionUser, 'role'> | null | undefined) {
  return user?.role === 'owner';
}
