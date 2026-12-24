import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import type { FilterParams } from '@/lib/list-filters';

export type FilterOption = { value: string; label: string };
export type FilterField = { name: string; label: string; type?: 'text' | 'date'; placeholder?: string; options?: FilterOption[] };

export async function shopOptions(activeOnly = false): Promise<FilterOption[]> {
  const shops = await prisma.tenant.findMany({ where: activeOnly ? { deleteFlag: 0 } : undefined, select: { tenantId: true, tenantName: true }, orderBy: { tenantName: 'asc' } });
  const unique = new Map<string, string>();
  for (const shop of shops) if (!unique.has(shop.tenantId)) unique.set(shop.tenantId, `${shop.tenantName} (${shop.tenantId})`);
  return [...unique].map(([value, label]) => ({ value, label }));
}

export default function ListFilters({ action, params, fields }: { action: string; params: FilterParams; fields: FilterField[] }) {
  return <form key={JSON.stringify(params)} method="get" action={action} className="card p-4 space-y-3" aria-label="Search and filters">
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {fields.map(field => <label key={field.name} className="block text-sm text-ink-600 space-y-1">
        <span>{field.label}</span>
        {field.options
          ? <select name={field.name} defaultValue={params[field.name] ?? ''} className="input">
              {field.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          : <input name={field.name} type={field.type ?? 'text'} defaultValue={params[field.name] ?? ''} placeholder={field.placeholder} maxLength={255} className="input" />}
      </label>)}
    </div>
    <div className="flex gap-3 items-center">
      <button type="submit" className="btn-accent">Apply filters</button>
      <Link href={action} className="btn-ghost">Clear filters</Link>
    </div>
  </form>;
}

export const allShops = (shops: FilterOption[]): FilterOption[] => [{ value: '', label: 'All shops' }, ...shops];
