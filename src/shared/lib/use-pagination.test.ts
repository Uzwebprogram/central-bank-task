import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { pageSizeOptions } from './use-fit-rows';
import { usePagination } from './use-pagination';

describe('usePagination', () => {
  it('moves between pages and goes back to the first page when the size changes', () => {
    const { result } = renderHook(() => usePagination());
    expect(result.current).toMatchObject({ page: 1, pageSize: 10 });

    act(() => result.current.onChange(3, 10));
    expect(result.current.page).toBe(3);

    act(() => result.current.onChange(3, 40));
    expect(result.current).toMatchObject({ page: 1, pageSize: 40 });
  });

  it('follows the screen size and keeps the same rows in view', () => {
    const { result, rerender } = renderHook(({ fit }) => usePagination(fit), {
      initialProps: { fit: 10 },
    });
    act(() => result.current.onChange(3, 10));
    rerender({ fit: 20 });
    expect(result.current).toMatchObject({ page: 2, pageSize: 20 });
  });

  it('builds size choices from the rows that fit', () => {
    expect(pageSizeOptions(14)).toEqual([14, 28, 56]);
    expect(pageSizeOptions(30)).toEqual([30, 60, 100]);
    expect(pageSizeOptions(14, 100)).toEqual([14, 28, 56, 100]);
  });
});
