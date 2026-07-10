import Topbar from '@/components/Topbar';
import UserForm from '@/components/UserForm';
import { createUser } from '@/actions/users';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function NewUserPage() {
  await requireAdmin();

  return (
    <div>
      <Topbar title="New user" subtitle="Create a customer or staff account" />
      <div className="p-6 lg:p-8 max-w-2xl">
        <UserForm action={createUser} submitLabel="Create user" />
      </div>
    </div>
  );
}
