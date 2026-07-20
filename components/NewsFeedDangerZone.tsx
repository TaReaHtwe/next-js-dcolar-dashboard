'use client';

import { useTransition } from 'react';
import { toggleNewsFeedPostVisible, deleteNewsFeedPost } from '@/actions/news-feed';

export default function NewsFeedDangerZone({ id, hidden }: { id: number; hidden: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="card p-6 border-danger/20">
      <h3 className="font-semibold text-ink-900 mb-1">Danger zone</h3>
      <p className="text-sm text-ink-500 mb-4">
        Hiding a post sets <code className="font-mono">delete_flag</code> without losing it. Deleting
        removes the row permanently.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          disabled={pending}
          className={hidden ? 'btn-primary' : 'btn-ghost border border-ink-200'}
          onClick={() => startTransition(() => toggleNewsFeedPostVisible(id, !hidden))}
        >
          {hidden ? 'Make live again' : 'Hide post'}
        </button>
        <button
          disabled={pending}
          className="btn-danger"
          onClick={() => {
            if (confirm('Permanently delete this post? This cannot be undone.')) {
              startTransition(() => deleteNewsFeedPost(id));
            }
          }}
        >
          Delete post
        </button>
      </div>
    </div>
  );
}
