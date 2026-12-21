import { requireSessionUser } from '@/lib/authz';
import Sidebar from '@/components/Sidebar';
import Providers from '@/components/Providers';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSessionUser();

  const role = session.role;

  return (
    <Providers>
      <div className="flex min-h-screen">
        <Sidebar role={role} />
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </Providers>
  );
}
