'use client';

import { useState } from 'react';

import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [role,setRole]=useState('owner');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;
    setError(null);
    setLoading(true);

    try {
      const res=await fetch('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({userId,password,role})});
      if(!res.ok){setError((await res.json()).message);return;}
      router.push('/dashboard');router.refresh();
    } catch {setError('Unable to connect. Please try again.');} finally {setLoading(false);}
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Brand side */}
      <div className="hidden lg:flex flex-col justify-between bg-ink-950 text-ink-50 p-12 relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-stamp-500/20 blur-3xl" />
        <div className="absolute -left-16 bottom-0 w-72 h-72 rounded-full bg-stamp-500/10 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 text-stamp-400">
            <StampMark />
            <span className="font-mono text-xs tracking-[0.25em] uppercase">dcolar</span>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl leading-tight font-semibold text-white">
            Every stamp,
            <br />
            every branch,
            <br />
            <span className="text-stamp-400">one console.</span>
          </h1>
          <p className="mt-4 text-ink-300 text-sm leading-relaxed">
            Manage merchants, branches, loyalty cards and gift redemptions across
            the dcolar network from a single place.
          </p>
        </div>

        <div className="relative z-10 text-ink-500 text-xs font-mono">
          Merchant Console
        </div>
      </div>

      {/* Form side */}
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 text-stamp-500 mb-8">
            <StampMark />
            <span className="font-mono text-xs tracking-[0.25em] uppercase text-ink-500">
              dcolar
            </span>
          </div>

          <h2 className="text-2xl font-semibold text-ink-900">Sign in</h2>
          <p className="text-sm text-ink-500 mt-1 mb-8">
            Use your dcolar staff user ID and password.
          </p>

          <form onSubmit={onSubmit} className="space-y-4"><label className="label">Access role<select name="role" className="input" value={role} onChange={e=>setRole(e.target.value)}><option value="owner">Administrator</option><option value="tenant">Merchant staff</option></select></label>
            <div>
              <label className="label" htmlFor="userId">
                User ID
              </label>
              <input
                id="userId" name="userId" autoCapitalize="none" spellCheck={false}
                className="input"
                autoComplete="username"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Staff ID or phone number…"
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="password">
                Password
              </label>
              <div className="relative">
              <input
                id="password" name="password"
                type={visible ? "text" : "password"}
                className="input pr-20"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
                <button type="button" aria-label={visible ? 'Hide password' : 'Show password'}
                  onClick={() => setVisible(!visible)} className="absolute right-1 inset-y-0 px-3 text-sm font-semibold text-ink-600">
                  {visible ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="text-sm text-red-800 bg-danger/10 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-accent w-full">
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="text-sm text-ink-500 mt-6">
            Customers can sign in through the Dcolar app.
          </p>
        </div>
      </div>
    </div>
  );
}

function StampMark() {
  return (
    <svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="14" r="12" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" />
      <circle cx="14" cy="14" r="4.5" fill="currentColor" />
    </svg>
  );
}
