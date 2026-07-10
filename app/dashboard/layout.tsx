import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import Sidebar from '@/components/Sidebar';
import Providers from '@/components/Providers';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/login');

  const role = (session.user?.role as 'owner' | 'tenant') ?? 'tenant';

  return (
    <Providers>
      <div className="flex min-h-screen">
        <Sidebar role={role} />
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </Providers>
  );
}
