
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import LoginPage from '../../pages/LoginPage';
import { loginUser, LoginApiError } from '../../api/authApi';
import { useAuth } from '../../context/useAuth';
import { useNavigate } from 'react-router-dom';
import { resetUnauthorizedHandled } from '../../api/apiRequest';

// Mock API, but preserve the actual LoginApiError class.
vi.mock('../../api/authApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../api/authApi')>();

  return {
    ...actual,
    loginUser: vi.fn(),
  };
});

vi.mock('../../context/useAuth', () => ({
  useAuth: vi.fn(),
}));

vi.mock('react-router-dom', () => ({
  useNavigate: vi.fn(),
}));

vi.mock('../../api/apiRequest', () => ({
  resetUnauthorizedHandled: vi.fn(),
}));

const mockSetToken = vi.fn();
const mockNavigate = vi.fn();

const renderLoginPage = () => {
  vi.mocked(useAuth).mockReturnValue({
    token: null,
    userId: null,
    setToken: mockSetToken,
    logout: vi.fn(),
  });

  vi.mocked(useNavigate).mockReturnValue(mockNavigate);

  return render(<LoginPage />);
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('LoginPage', () => {
  // Test 1: Initial rendering
  it('should display login form fields and button', () => {
    renderLoginPage();

    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
  });

  // Test 2: Successful login
  it('should login successfully and redirect to stores', async () => {
    const user = userEvent.setup();

    vi.mocked(loginUser).mockResolvedValue({
      data: {
        token: 'test-jwt-token',
        message: 'Login successful',
        error: 'false',
      },
      statusCode: 200,
    });

    renderLoginPage();

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');

    await user.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(() => {
      expect(loginUser).toHaveBeenCalledWith({
        user_email: 'test@example.com',
        password: 'password123',
      });
    });

    expect(mockSetToken).toHaveBeenCalledWith('test-jwt-token');
    expect(resetUnauthorizedHandled).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('/stores');
  });

  // Test 3: Login API error
  it('should display the API error message when login fails', async () => {
    const user = userEvent.setup();

    vi.mocked(loginUser).mockRejectedValue(
      new LoginApiError('Invalid email or password', 401)
    );

    renderLoginPage();

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrongpassword');

    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid email or password'
    );

    expect(mockSetToken).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  // Test 4: Unexpected error
  it('should display a generic error for unexpected failures', async () => {
    const user = userEvent.setup();

    vi.mocked(loginUser).mockRejectedValue(
      new Error('Unexpected server error')
    );

    renderLoginPage();

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');

    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Something went wrong. Please try again.'
    );
  });

  // Test 5: Loading state
  it('should disable inputs and button while login is in progress', async () => {
    const user = userEvent.setup();

    let resolveLogin!: (value: {
      data: { token: string, message: string; error: string };
      statusCode: number;
    }) => void;

    vi.mocked(loginUser).mockReturnValue(
      new Promise((resolve) => {
        resolveLogin = resolve;
      })
    );

    renderLoginPage();

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');

    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(screen.getByRole('button', { name: 'Logging in...' })).toBeDisabled();
    expect(screen.getByLabelText('Email')).toBeDisabled();
    expect(screen.getByLabelText('Password')).toBeDisabled();

    resolveLogin({
      data: { token: 'test-jwt-token', message: 'Login successful', error: 'false' },
      statusCode: 200,
    });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Login' })).toBeEnabled();
    });
  });

  // Test 6: Required field validation
  it('should not submit when required fields are empty', async () => {
    renderLoginPage();

    const emailInput = screen.getByLabelText('Email');

    expect(emailInput).toBeRequired();
    expect(screen.getByLabelText('Password')).toBeRequired();

    expect(loginUser).not.toHaveBeenCalled();
  });

  // Test 7: Invalid email validation
  it('should not submit when email format is invalid', async () => {
    const user = userEvent.setup();

    renderLoginPage();

    await user.type(screen.getByLabelText('Email'), 'invalid-email');
    await user.type(screen.getByLabelText('Password'), 'password123');

    await user.click(screen.getByRole('button', { name: 'Login' }));

    expect(screen.getByLabelText('Email')).toBeInvalid();
    expect(loginUser).not.toHaveBeenCalled();
  });
});
