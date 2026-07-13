export const DEFAULT_PAGE = 1;
export const DEFAULT_PER_PAGE = 20;
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

export function parsePageParam(value: string | string[] | undefined): number {
  if (!value) return DEFAULT_PAGE;
  const page = Array.isArray(value) ? Number(value[0]) : Number(value);
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : DEFAULT_PAGE;
}

export function parsePerPageParam(value: string | string[] | undefined): number {
  if (!value) return DEFAULT_PER_PAGE;
  const perPage = Array.isArray(value) ? Number(value[0]) : Number(value);
  return PAGE_SIZE_OPTIONS.includes(perPage as typeof PAGE_SIZE_OPTIONS[number])
    ? perPage
    : DEFAULT_PER_PAGE;
}

export function buildPageQuery(
  params: Record<string, string | undefined>,
  overrides: Record<string, string | number | undefined | null>,
) {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, value);
    }
  }

  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined || value === null || value === '') {
      searchParams.delete(key);
    } else {
      searchParams.set(key, String(value));
    }
  }

  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

export function getPageMeta(total: number, page: number, perPage: number) {
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = total === 0 ? 0 : (currentPage - 1) * perPage + 1;
  const end = Math.min(total, currentPage * perPage);
  return { totalPages, currentPage, start, end };
}
