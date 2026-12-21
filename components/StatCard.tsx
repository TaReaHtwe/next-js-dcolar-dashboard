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
    <div className="card min-w-0 p-4 sm:p-5">
      <div className="text-xs uppercase tracking-wide text-ink-500 font-medium">{label}</div>
      <div className={`mt-2 text-2xl sm:text-3xl tabular-nums break-words font-display font-semibold ${accent ? 'text-[#a34313]' : 'text-ink-900'}`}>
        {typeof value === 'number' ? value.toLocaleString('en-US') : value}
      </div>
      {hint && <div className="mt-1 text-xs text-ink-500">{hint}</div>}
    </div>
  );
}
