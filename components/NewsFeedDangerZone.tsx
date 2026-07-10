'use client';

import { useTransition } from 'react';
import { deleteNewsFeed, toggleNewsFeedEnabled } from '@/actions/news-feed';

export default function NewsFeedDangerZone({ id, isDisabled }: { id: number; isDisabled: boolean }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="card p-6 space-y-4">
      <div>
        <h3 className="font-semibold text-ink-900">Danger zone</h3>
        <p className="text-sm text-ink-500">Remove this post or toggle its visibility.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="btn-muted"
          disabled={isPending}
          onClick={() => startTransition(() => toggleNewsFeedEnabled(id, !isDisabled))}
        >
          {isDisabled ? 'Enable post' : 'Disable post'}
        </button>
        <button
          type="button"
          className="btn-danger"
          disabled={isPending}
          onClick={() => startTransition(() => deleteNewsFeed(id))}
        >
          Delete post
        </button>
      </div>
    </div>
  );
}
