'use client';



export default function Topbar({ title, subtitle }: { title: string; subtitle?: string }) {


  return (
    <header className="sticky top-0 z-10 bg-ink-50/80 backdrop-blur border-b border-ink-100">
      <div className="flex items-center justify-between px-6 lg:px-8 py-4">
        <div>
          <h1 className="text-xl font-semibold text-ink-900">{title}</h1>
          {subtitle && <p className="text-sm text-ink-500 mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-4">
          <button onClick={async () => { await fetch('/api/auth/logout', {method:'POST'}); location.assign('/login'); }} className="btn-ghost text-sm">
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
