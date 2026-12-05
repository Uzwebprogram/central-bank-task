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
export type SidebarTone = 'plain' | 'brand';

export const RADIUS_PX: Record<RadiusSize, number> = { s: 4, m: 10, l: 16 };

interface ThemeState {
  mode: ThemeMode;
  primary: string;
  compact: boolean;
  radius: RadiusSize;
  sidebarCollapsed: boolean;
  navOrder: string[];
  navPosition: NavPosition;
  sidebarTone: SidebarTone;
  setMode: (mode: ThemeMode) => void;
  setPrimary: (color: string) => void;
  toggleCompact: () => void;
  setRadius: (radius: RadiusSize) => void;
  toggleSidebar: () => void;
  setNavOrder: (order: string[]) => void;
  setNavPosition: (position: NavPosition) => void;
  setSidebarTone: (tone: SidebarTone) => void;
  reset: () => void;
}

const DEFAULTS = {
  mode: 'light' as ThemeMode,
  primary: THEME_PRESETS[0].color as string,
  compact: false,
  radius: 'm' as RadiusSize,
  sidebarCollapsed: false,
  navOrder: [] as string[],
  navPosition: 'left' as NavPosition,
  sidebarTone: 'plain' as SidebarTone,
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      setMode: (mode) => set({ mode }),
      setPrimary: (primary) => set({ primary: primary.toUpperCase(), sidebarTone: 'brand' }),
      toggleCompact: () => set((s) => ({ compact: !s.compact })),
      setRadius: (radius) => set({ radius }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setNavOrder: (navOrder) => set({ navOrder }),
      setNavPosition: (navPosition) => set({ navPosition }),
      setSidebarTone: (sidebarTone) => set({ sidebarTone }),
      reset: () => set(DEFAULTS),
    }),
    {
      name: 'urm-theme',
      version: 2,
      migrate: (saved, version) => {
        const state = saved as Partial<ThemeState>;
        if (version < 2) return { ...state, mode: 'light', sidebarTone: 'plain' };
        return state;
      },
    },
  ),
);
