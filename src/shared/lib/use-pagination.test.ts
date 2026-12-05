import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { usePagination } from './use-pagination';

describe('usePagination', () => {
  it('moves between pages and goes back to the first page when the size changes', () => {
    const { result } = renderHook(() => usePagination());
    expect(result.current).toMatchObject({ page: 1, pageSize: 10 });

    act(() => result.current.onChange(3, 10));
    expect(result.current.page).toBe(3);

    act(() => result.current.onChange(3, 50));
    expect(result.current).toMatchObject({ page: 1, pageSize: 50 });
  });
});
