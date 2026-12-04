import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const THEME_PRESETS = [
  { id: 'blue', label: "Ko'k", color: '#1D4ED8' },
  { id: 'purple', label: 'Binafsha', color: '#7C3AED' },
  { id: 'green', label: 'Yashil', color: '#15803D' },
  { id: 'orange', label: "To'q sariq", color: '#C2410C' },
  { id: 'red', label: 'Qizil', color: '#B91C1C' },
  { id: 'cyan', label: 'Moviy', color: '#0E7490' },
] as const;

export type ThemeMode = 'light' | 'dark' | 'system';
export type RadiusSize = 's' | 'm' | 'l';
export type NavPosition = 'left' | 'right' | 'top' | 'bottom';

export const RADIUS_PX: Record<RadiusSize, number> = { s: 4, m: 10, l: 16 };

interface ThemeState {
  mode: ThemeMode;
  primary: string;
  compact: boolean;
  radius: RadiusSize;
  sidebarCollapsed: boolean;
  /** Sidebar item keys in the order the user chose; empty means the default order. */
  navOrder: string[];
  /** Where the main navigation sits: a side panel, a top bar or a bottom dock. */
  navPosition: NavPosition;
  setMode: (mode: ThemeMode) => void;
  setPrimary: (color: string) => void;
  toggleCompact: () => void;
  setRadius: (radius: RadiusSize) => void;
  toggleSidebar: () => void;
  setNavOrder: (order: string[]) => void;
  setNavPosition: (position: NavPosition) => void;
  reset: () => void;
}

const DEFAULTS = {
  mode: 'system' as ThemeMode,
  primary: THEME_PRESETS[0].color as string,
  compact: false,
  radius: 'm' as RadiusSize,
  sidebarCollapsed: false,
  navOrder: [] as string[],
  navPosition: 'left' as NavPosition,
};

/** UI preferences only. Nothing security-related is ever persisted in the browser. */
export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      setMode: (mode) => set({ mode }),
      setPrimary: (primary) => set({ primary: primary.toUpperCase() }),
      toggleCompact: () => set((s) => ({ compact: !s.compact })),
      setRadius: (radius) => set({ radius }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setNavOrder: (navOrder) => set({ navOrder }),
      setNavPosition: (navPosition) => set({ navPosition }),
      reset: () => set(DEFAULTS),
    }),
    { name: 'urm-theme', version: 1 },
  ),
);
