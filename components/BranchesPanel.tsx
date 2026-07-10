'use client';

import { useState, useTransition } from 'react';
import { createBranch, updateBranch, deleteBranch } from '@/actions/tenants';
import { fmtDate } from '@/lib/format';

type Branch = {
  id: number;
  tenantId: string;
  branchName: string;
  branchPhone: string | null;
  branchAddress: string | null;
  latitude: string | null;
  longitude: string | null;
  createdAt: Date | null;
  deleteFlag: number | null;
};

export default function BranchesPanel({
  branches,
  tenantId,
  tenantDbId,
  readOnly = false,
}: {
  branches: Branch[];
  tenantId: string;
  tenantDbId: number;
  readOnly?: boolean;
}) {
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="card">
      <div className="px-5 py-4 border-b border-ink-100 flex items-center justify-between">
        <h3 className="font-semibold text-ink-900">Branches</h3>
        {!readOnly && (
          <button className="btn-ghost text-sm border border-ink-200" onClick={() => setAdding((v) => !v)}>
            {adding ? 'Cancel' : '+ Add branch'}
          </button>
        )}
      </div>

      {adding && !readOnly && (
        <form
          action={async (fd) => {
            await createBranch({ ok: false }, fd);
            setAdding(false);
          }}
          className="px-5 py-4 border-b border-ink-100 bg-ink-50/60 grid sm:grid-cols-2 gap-3"
        >
          <input type="hidden" name="tenantId" value={tenantId} />
          <div>
            <label className="label">Branch name</label>
            <input name="branchName" className="input" required />
          </div>
          <div>
            <label className="label">Phone</label>
            <input name="branchPhone" className="input" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Address</label>
            <input name="branchAddress" className="input" />
          </div>
          <div>
            <label className="label">Latitude</label>
            <input name="latitude" className="input" placeholder="16.8409" />
          </div>
          <div>
            <label className="label">Longitude</label>
            <input name="longitude" className="input" placeholder="96.1735" />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-accent">
              Save branch
            </button>
          </div>
        </form>
      )}

      <ul className="divide-y divide-ink-50">
        {branches.length === 0 && !adding && (
          <li className="px-5 py-8 text-center text-sm text-ink-400">No branches yet.</li>
        )}

        {branches.map((b) =>
          editingId === b.id ? (
            <li key={b.id} className="px-5 py-4 bg-ink-50/60">
              <form
                action={async (fd) => {
                  await updateBranch(b.id, { ok: false }, fd);
                  setEditingId(null);
                }}
                className="grid sm:grid-cols-2 gap-3"
              >
                <input type="hidden" name="tenantId" value={tenantId} />
                <div>
                  <label className="label">Branch name</label>
                  <input name="branchName" defaultValue={b.branchName} className="input" required />
                </div>
                <div>
                  <label className="label">Phone</label>
                  <input name="branchPhone" defaultValue={b.branchPhone ?? ''} className="input" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label">Address</label>
                  <input name="branchAddress" defaultValue={b.branchAddress ?? ''} className="input" />
                </div>
                <div>
                  <label className="label">Latitude</label>
                  <input name="latitude" defaultValue={b.latitude ?? ''} className="input" />
                </div>
                <div>
                  <label className="label">Longitude</label>
                  <input name="longitude" defaultValue={b.longitude ?? ''} className="input" />
                </div>
                <div className="sm:col-span-2 flex gap-2">
                  <button type="submit" className="btn-accent">
                    Save
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => setEditingId(null)}>
                    Cancel
                  </button>
                </div>
              </form>
            </li>
          ) : (
            <li key={b.id} className="px-5 py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-ink-800">{b.branchName}</div>
                <div className="text-xs text-ink-400 mt-0.5">
                  {b.branchAddress || 'No address on file'}
                  {b.branchPhone ? ` · ${b.branchPhone}` : ''}
                </div>
                <div className="text-xs text-ink-300 mt-0.5 font-mono">
                  added {fmtDate(b.createdAt)}
                  {b.latitude && b.longitude ? ` · ${b.latitude}, ${b.longitude}` : ''}
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {!readOnly && (
                  <>
                    <button className="text-sm text-stamp-600 hover:underline" onClick={() => setEditingId(b.id)}>
                      Edit
                    </button>
                    <button
                      disabled={pending}
                      className="text-sm text-danger hover:underline"
                      onClick={() =>
                        startTransition(async () => {
                          if (confirm(`Remove branch "${b.branchName}"?`)) {
                            await deleteBranch(b.id, tenantDbId);
                          }
                        })
                      }
                    >
                      Remove
                    </button>
                  </>
                )}
              </div>
            </li>
          )
        )}
      </ul>
    </div>
  );
}
