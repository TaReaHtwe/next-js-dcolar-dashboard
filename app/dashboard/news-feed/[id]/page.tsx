import { notFound } from 'next/navigation';
import Topbar from '@/components/Topbar';
import NewsFeedForm from '@/components/NewsFeedForm';
import NewsFeedDangerZone from '@/components/NewsFeedDangerZone';
import { prisma } from '@/lib/prisma';
import { updateNewsFeedPost } from '@/actions/news-feed';
import { requireAdmin } from '@/lib/authz';

export const dynamic = 'force-dynamic';

export default async function NewsFeedPostDetailPage({ params: paramsPromise }: { params: Promise<{ id: string }> }) {
  const params=await paramsPromise;
  await requireAdmin();

  const id = Number(params.id);
  if (Number.isNaN(id)) notFound();

  const [post, tenants] = await Promise.all([
    prisma.newsFeed.findUnique({ where: { id } }),
    prisma.tenant.findMany({
      where: { deleteFlag: { not: 1 } },
      orderBy: { tenantName: 'asc' },
      select: { tenantId: true, tenantName: true },
    }),
  ]);
  if (!post) notFound();

  return (
    <div>
      <Topbar title={post.title} subtitle={post.tenantId ? `Audience: ${post.tenantId}` : 'Audience: all tenants'} />
      <div className="p-6 lg:p-8 max-w-2xl space-y-6">
        <NewsFeedForm
          action={updateNewsFeedPost.bind(null, id)}
          tenants={tenants}
          initial={{
            title: post.title,
            image: post.image,
            body: post.body,
            url: post.url,
            tenantId: post.tenantId,
            isBanner: !!post.isBanner,
            displayDate: post.displayDate ? post.displayDate.toISOString() : null,
            endDate: post.endDate ? post.endDate.toISOString() : null,
          }}
          submitLabel="Save changes"
        />

        <NewsFeedDangerZone id={post.id} hidden={post.deleteFlag === 1} />
      </div>
    </div>
  );
}
