import { useCallback, useState } from 'react';

export const PAGE_SIZES: number[] = [10, 50, 100];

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
