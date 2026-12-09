import { useCallback, useMemo, useState } from 'react';
import { pageSizeOptions } from './use-fit-rows';

export function usePagination(fit = 10) {
  const [offset, setOffset] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const pageSize = picked ?? fit;
  const page = Math.floor(offset / pageSize) + 1;

  const onChange = useCallback(
    (nextPage: number, nextSize: number) => {
      if (nextSize !== pageSize) {
        setPicked(nextSize === fit ? null : nextSize);
        setOffset(0);
      } else {
        setOffset((nextPage - 1) * pageSize);
      }
    },
    [pageSize, fit],
  );

  const reset = useCallback(() => setOffset(0), []);
  const sizes = useMemo(() => pageSizeOptions(fit, pageSize), [fit, pageSize]);

  return { page, pageSize, sizes, onChange, reset };
}
