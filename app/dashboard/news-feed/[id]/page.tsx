import { notFound } from 'next/navigation';
import Topbar from '@/components/Topbar';
import NewsFeedForm from '@/components/NewsFeedForm';
import NewsFeedDangerZone from '@/components/NewsFeedDangerZone';
import { prisma } from '@/lib/prisma';
import { updateNewsFeed } from '@/actions/news-feed';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function NewsFeedDetailPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();

  const post = await prisma.newsFeed.findUnique({ where: { id } });
  if (!post) notFound();

  const tenants = await prisma.tenant.findMany({
    where: { deleteFlag: { not: 1 } },
    orderBy: { tenantName: 'asc' },
    select: { tenantId: true, tenantName: true },
  });

  return (
    <div>
      <Topbar title={post.title} subtitle={`Post #${post.id}`} />
      <div className="p-6 lg:p-8 max-w-2xl space-y-6">
        <NewsFeedForm
          action={updateNewsFeed.bind(null, id)}
          tenants={tenants}
          initial={{
            title: post.title,
            image: post.image,
            body: post.body,
            url: post.url,
            tenantId: post.tenantId,
            isBanner: Boolean(post.isBanner),
            displayDate: post.displayDate ? new Date(post.displayDate).toISOString().slice(0, 16) : null,
            endDate: post.endDate ? new Date(post.endDate).toISOString().slice(0, 16) : null,
          }}
          submitLabel="Save changes"
        />

        <NewsFeedDangerZone id={post.id} isDisabled={post.deleteFlag === 1} />
      </div>
    </div>
  );
}
