import Topbar from '@/components/Topbar';
import NewsFeedForm from '@/components/NewsFeedForm';
import { prisma } from '@/lib/prisma';
import { createNewsFeedPost } from '@/actions/news-feed';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function NewNewsFeedPostPage() {
  await requireAdmin();

  const tenants = await prisma.tenant.findMany({
    where: { deleteFlag: { not: 1 } },
    orderBy: { tenantName: 'asc' },
    select: { tenantId: true, tenantName: true },
  });

  return (
    <div>
      <Topbar title="New post" subtitle="Publish to the news feed" />
      <div className="p-6 lg:p-8 max-w-2xl">
        <NewsFeedForm action={createNewsFeedPost} tenants={tenants} submitLabel="Publish post" />
      </div>
    </div>
  );
}
