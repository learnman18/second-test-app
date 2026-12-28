
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import GuestRoute from '../../routes/GuestRoute';
import { useAuth } from '../../context/useAuth';

vi.mock('../../context/useAuth', () => ({
  useAuth: vi.fn(),
}));

const renderGuestRoute = (token: string | null) => {
  vi.mocked(useAuth).mockReturnValue({
    token,
    userId: token ? 10 : null,
    setToken: vi.fn(),
    logout: vi.fn(),
  });

  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/stores" element={<h1>My Stores</h1>} />

        <Route element={<GuestRoute />}>
          <Route path="/login" element={<h1>Login Page</h1>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('GuestRoute', () => {
  // Test 1
  it('should render guest content when token is missing', () => {
    renderGuestRoute(null);

    expect(
      screen.getByRole('heading', { name: 'Login Page' })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('heading', { name: 'My Stores' })
    ).not.toBeInTheDocument();
  });

  // Test 2
  it('should redirect authenticated users to stores', () => {
    renderGuestRoute('test-jwt-token');

    expect(
      screen.getByRole('heading', { name: 'My Stores' })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('heading', { name: 'Login Page' })
    ).not.toBeInTheDocument();
  });

  // Test 3
  it('should render guest content when token is an empty string', () => {
    renderGuestRoute('');

    expect(
      screen.getByRole('heading', { name: 'Login Page' })
    ).toBeInTheDocument();
  });
});
