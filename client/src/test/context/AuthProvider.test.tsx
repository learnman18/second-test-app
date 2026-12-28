import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuthProvider } from '../../context/AuthProvider';
import { useAuth } from '../../context/useAuth';
import { useQueryClient } from '@tanstack/react-query';
import { setUnauthorizedHandler } from '../../api/apiRequest';

vi.mock('@tanstack/react-query', () => ({
  useQueryClient: vi.fn(),
}));

vi.mock('../../api/apiRequest', () => ({
  setUnauthorizedHandler: vi.fn(),
}));

const TestComponent = () => {
  const { token, userId } = useAuth();

  return (
    <div>
      <p>Token: {token}</p>
      <p>User ID: {userId}</p>
    </div>
  );
};

describe('AuthProvider', () => {
  beforeEach(() => {
    localStorage.clear();

    vi.mocked(useQueryClient).mockReturnValue({
      clear: vi.fn(),
    } as unknown as ReturnType<typeof useQueryClient>);
  });

  it('should initialize token from localStorage', () => {
    localStorage.setItem('token', 'existing-token');

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    expect(screen.getByText('Token: existing-token')).toBeInTheDocument();
    expect(setUnauthorizedHandler).toHaveBeenCalled();
  });
});