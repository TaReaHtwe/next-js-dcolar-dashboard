'use client';

import { useState } from 'react';

export default function Topbar({ title, subtitle }: { title: string; subtitle?: string }) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signOut() {
    setPending(true);
    setFailed(false);
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) throw new Error();
      location.replace('/login');
    } catch {
      setFailed(true);
      setPending(false);
    }
  }

  return (
    <header className="md:sticky top-0 z-10 bg-ink-50/95 backdrop-blur border-b border-ink-100">
      <div className="flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-4">
        <div className="min-w-0 break-words">
          <h1 className="text-xl font-semibold text-ink-900">{title}</h1>
          {subtitle && <p className="text-sm text-ink-500 mt-0.5">{subtitle}</p>}
        </div>
        <button type="button" disabled={pending} onClick={signOut} className="btn-ghost shrink-0">
          {pending ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
      {failed && <p role="alert" className="px-4 pb-3 text-sm text-red-800">Sign-out failed. Check your connection and try again.</p>}
    </header>
  );
}
