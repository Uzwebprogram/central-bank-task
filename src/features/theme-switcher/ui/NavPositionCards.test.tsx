import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useThemeStore } from '@/entities/theme';
import { renderWithProviders } from '@/test/render';
import { NavPositionCards } from './NavPositionCards';

describe('menu position', () => {
  beforeEach(() => useThemeStore.getState().reset());

  it('starts on the left and saves the chosen position', async () => {
    renderWithProviders([{ path: '/', element: <NavPositionCards /> }]);
    expect(screen.getByRole('radio', { name: 'Chapda' })).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(screen.getByRole('radio', { name: 'Pastda' }));
    expect(useThemeStore.getState().navPosition).toBe('bottom');
    expect(screen.getByRole('radio', { name: 'Pastda' })).toHaveAttribute('aria-checked', 'true');
  });
});
