import Link from 'next/link';
import { buildPageQuery, PAGE_SIZE_OPTIONS } from '@/lib/pagination';

type PaginationControlsProps = {
  basePath: string;
  params: Record<string, string | undefined>;
  page: number;
  perPage: number;
  totalPages: number;
  total: number;
  pageParam?: string;
  perPageParam?: string;
};

export default function PaginationControls({
  basePath,
  params,
  page,
  perPage,
  totalPages,
  total,
  pageParam = 'page',
  perPageParam = 'perPage',
}: PaginationControlsProps) {
  if (totalPages <= 1) {
    return null;
  }

  const prevHref = `${basePath}${buildPageQuery(params, {
    [pageParam]: page - 1,
    [perPageParam]: perPage,
  })}`;
  const nextHref = `${basePath}${buildPageQuery(params, {
    [pageParam]: page + 1,
    [perPageParam]: perPage,
  })}`;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center justify-between">
      <div className="text-sm text-ink-500">
        Showing page {page} of {totalPages} ({total} total)
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={page > 1 ? prevHref : '#'}
          className={`btn-ghost border border-ink-200 ${page <= 1 ? 'opacity-40 pointer-events-none' : ''}`}
        >
          Previous
        </Link>

        <span className="text-sm text-ink-500">
          Page {page} / {totalPages}
        </span>

        <Link
          href={page < totalPages ? nextHref : '#'}
          className={`btn-ghost border border-ink-200 ${page >= totalPages ? 'opacity-40 pointer-events-none' : ''}`}
        >
          Next
        </Link>

        <form method="get" action={basePath} className="flex items-center gap-2">
          {Object.entries(params).map(
            ([key, value]) =>
              value && <input key={key} type="hidden" name={key} value={value} />,
          )}
          <input type="hidden" name={pageParam} value="1" />
          <label className="text-sm text-ink-500 whitespace-nowrap" htmlFor={perPageParam}>
            Rows
          </label>
          <select id={perPageParam} name={perPageParam} defaultValue={perPage} className="input max-w-[100px]">
            {PAGE_SIZE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <button type="submit" className="btn-ghost border border-ink-200">
            Apply
          </button>
        </form>
      </div>
    </div>
  );
}
