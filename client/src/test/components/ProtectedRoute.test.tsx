
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import ProtectedRoute from '../../routes/ProtectedRoute';
import { useAuth } from '../../context/useAuth';

vi.mock('../../context/useAuth', () => ({
  useAuth: vi.fn(),
}));

const renderProtectedRoute = (token: string | null) => {
  vi.mocked(useAuth).mockReturnValue({
    token,
    userId: token ? 10 : null,
    setToken: vi.fn(),
    logout: vi.fn(),
  });

  return render(
    <MemoryRouter initialEntries={['/stores']}>
      <Routes>
        <Route path="/login" element={<h1>Login Page</h1>} />

        <Route element={<ProtectedRoute />}>
          <Route path="/stores" element={<h1>My Stores</h1>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('ProtectedRoute', () => {
  // Test 1
  it('should redirect to login when token is missing', () => {
    renderProtectedRoute(null);

    expect(
      screen.getByRole('heading', { name: 'Login Page' })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('heading', { name: 'My Stores' })
    ).not.toBeInTheDocument();
  });

  // Test 2
  it('should render protected content when token exists', () => {
    renderProtectedRoute('test-jwt-token');

    expect(
      screen.getByRole('heading', { name: 'My Stores' })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('heading', { name: 'Login Page' })
    ).not.toBeInTheDocument();
  });

  // Test 3
  it('should redirect when token is an empty string', () => {
    renderProtectedRoute('');

    expect(
      screen.getByRole('heading', { name: 'Login Page' })
    ).toBeInTheDocument();
  });
});
