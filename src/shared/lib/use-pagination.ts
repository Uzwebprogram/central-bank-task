import { useCallback, useState } from 'react';

/** Rows-per-page choices offered under every table (the API caps limit at 100). */
export const PAGE_SIZES: number[] = [10, 50, 100];

/** Page number and page size for a table; changing the size goes back to page 1. */
export function usePagination(initialSize = 10) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialSize);

  const onChange = useCallback(
    (nextPage: number, nextSize: number) => {
      if (nextSize !== pageSize) {
        setPageSize(nextSize);
        setPage(1);
      } else {
        setPage(nextPage);
      }
    },
    [pageSize],
  );

  const reset = useCallback(() => setPage(1), []);

  return { page, pageSize, onChange, reset };
}
