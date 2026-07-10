'use client';

import { signOut, useSession } from 'next-auth/react';

export default function Topbar({ title, subtitle }: { title: string; subtitle?: string }) {
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-10 bg-ink-50/80 backdrop-blur border-b border-ink-100">
      <div className="flex items-center justify-between px-6 lg:px-8 py-4">
        <div>
          <h1 className="text-xl font-semibold text-ink-900">{title}</h1>
          {subtitle && <p className="text-sm text-ink-500 mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-medium text-ink-800">
              {session?.user?.name || session?.user?.userId}
            </div>
            <div className="text-xs text-ink-400">
              {session?.user?.role === 'owner' ? 'Admin' : 'Tenant staff'}
            </div>
          </div>
          <button onClick={() => signOut({ callbackUrl: '/login' })} className="btn-ghost text-sm">
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
