import Topbar from '@/components/Topbar';
import { requireAdmin } from '@/lib/authz';
import OperationsPanel from '@/components/OperationsPanel';

export const dynamic = 'force-dynamic';
export default async function OperationsPage() {
  await requireAdmin();
  return <div>
    <Topbar title="Operations & Monitoring" subtitle="Administrator access · Myanmar time (UTC+06:30)" />
    <OperationsPanel />
  </div>;
}
