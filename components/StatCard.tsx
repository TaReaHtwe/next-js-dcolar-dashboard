export default function StatCard({
  label,
  value,
  hint,
  accent = false,
}: {
  label: string;
  value: string | number;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div className="card p-5">
      <div className="text-xs uppercase tracking-wide text-ink-400 font-medium">{label}</div>
      <div className={`mt-2 text-3xl font-display font-semibold ${accent ? 'text-stamp-500' : 'text-ink-900'}`}>
        {value}
      </div>
      {hint && <div className="mt-1 text-xs text-ink-400">{hint}</div>}
    </div>
  );
}
