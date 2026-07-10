import Topbar from '@/components/Topbar';
import NewsFeedForm from '@/components/NewsFeedForm';
import { createNewsFeed } from '@/actions/news-feed';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function NewNewsFeedPage() {
  await requireAdmin();
  const tenants = await prisma.tenant.findMany({
    where: { deleteFlag: { not: 1 } },
    orderBy: { tenantName: 'asc' },
    select: { tenantId: true, tenantName: true },
  });

  return (
    <div>
      <Topbar title="New news post" subtitle="Publish a new item to the news feed" />
      <div className="p-6 lg:p-8 max-w-2xl">
        <NewsFeedForm action={createNewsFeed} tenants={tenants} submitLabel="Create post" />
      </div>
    </div>
  );
}
