import { beforeEach, describe, expect, it } from 'vitest';
import { useThemeStore } from './store';

describe('theme store', () => {
  beforeEach(() => useThemeStore.getState().reset());

  it('starts light with the white menu', () => {
    expect(useThemeStore.getState()).toMatchObject({ mode: 'light', sidebarTone: 'plain' });
  });

  it('colours the menu once the user picks a colour, and reset brings the white menu back', () => {
    useThemeStore.getState().setPrimary('#15803d');
    expect(useThemeStore.getState()).toMatchObject({ primary: '#15803D', sidebarTone: 'brand' });

    useThemeStore.getState().setSidebarTone('plain');
    expect(useThemeStore.getState().sidebarTone).toBe('plain');

    useThemeStore.getState().setPrimary('#7c3aed');
    useThemeStore.getState().reset();
    expect(useThemeStore.getState().sidebarTone).toBe('plain');
  });
});
