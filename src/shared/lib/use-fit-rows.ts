import { useCallback, useEffect, useState } from 'react';

const MIN_ROWS = 5;
const MAX_ROWS = 100;
const PHONE = 768;

type Root = HTMLElement | { nativeElement?: HTMLElement | null } | null;

interface Options {
  body?: string;
  row: string;
  rowHeight: number;
  chrome?: number;
}

const clamp = (n: number) => Math.min(MAX_ROWS, Math.max(MIN_ROWS, n));

export function useFitRows({ body, row, rowHeight, chrome = 400 }: Options) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [fit, setFit] = useState(() =>
    typeof window === 'undefined' || window.innerWidth <= PHONE
      ? 10
      : clamp(Math.floor((window.innerHeight - chrome) / rowHeight)),
  );

  const attach = useCallback((node: Root) => {
    const native = (node as { nativeElement?: HTMLElement | null } | null)?.nativeElement;
    setRoot(native ?? (node as HTMLElement | null));
  }, []);

  useEffect(() => {
    if (!root || typeof ResizeObserver === 'undefined') return;
    let unit = rowHeight;
    let seenRow = false;
    let frame = 0;

    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (window.innerWidth <= PHONE) return setFit(10);
        const area = body ? root.querySelector<HTMLElement>(body) : root;
        if (!area || area.clientHeight === 0) return;
        const first = root.querySelector<HTMLElement>(row);
        if (first?.offsetHeight) {
          unit = seenRow ? Math.min(unit, first.offsetHeight) : first.offsetHeight;
          seenRow = true;
        }
        setFit(clamp(Math.floor(area.clientHeight / unit)));
      });
    };

    const observer = new ResizeObserver(measure);
    observer.observe(root);
    const area = body ? root.querySelector(body) : null;
    if (area) observer.observe(area);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [root, body, row, rowHeight]);

  return [attach, fit] as const;
}

export function pageSizeOptions(fit: number, current?: number): number[] {
  const set = new Set([fit, fit * 2, fit * 4].map((n) => Math.min(MAX_ROWS, n)));
  if (current) set.add(current);
  return [...set].sort((a, b) => a - b);
}
