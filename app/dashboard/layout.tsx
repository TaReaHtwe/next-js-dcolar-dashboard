import { requireSessionUser } from '@/lib/authz';
import Sidebar from '@/components/Sidebar';
import Providers from '@/components/Providers';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSessionUser();

  const role = session.role;

  return (
    <Providers>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
      <div className="md:flex min-h-screen">
        <Sidebar role={role} />
        <main id="main" tabIndex={-1} className="flex-1 min-w-0">{children}</main>
      </div>
    </Providers>
  );
}
