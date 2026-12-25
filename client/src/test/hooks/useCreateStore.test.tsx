import { renderHook, waitFor, act } from '@testing-library/react';
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';

import { describe, it, expect, vi, beforeEach } from 'vitest';

import { useCreateStore } from '../../hooks/useCreateStore';
import { createStore } from '../../api/storeApi';
import { useAuth } from '../../context/useAuth';
import { storeKeys } from '../../queryKeys/storeKeys';

vi.mock('../../api/storeApi', () => ({
  createStore: vi.fn(),
}));

vi.mock('../../context/useAuth', () => ({
  useAuth: vi.fn(),
}));

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useCreateStore hook', () => {
  it('should create a store successfully', async () => {
    const mockStoreData = {
      store_name: 'ABC Store',
      store_email: 'abc@test.com',
      location: 'Mumbai',
    };

    const mockResponse = {
      message: 'Store created successfully',
      store: {
        store_id: 1,
        store_name: 'ABC Store',
        store_email: 'abc@test.com',
        location: 'Mumbai',
        userId: 10,
      },
    };

    vi.mocked(useAuth).mockReturnValue({
      token: 'test-token',
      userId: 10,
      setToken: vi.fn(),
      logout: vi.fn(),
    });

    vi.mocked(createStore).mockResolvedValue(mockResponse);

    const { result } = renderHook(() => useCreateStore(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.mutateAsync(mockStoreData);
    });

    expect(createStore).toHaveBeenCalledWith(
      mockStoreData,
      'test-token'
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });
    expect(result.current.data).toEqual(mockResponse);
  });
  it('should handle store creation failure', async () => {
    const mockStoreData = {
      store_name: 'ABC Store',
      store_email: 'abc@test.com',
      location: 'Mumbai',
    };

    vi.mocked(useAuth).mockReturnValue({
      token: 'test-token',
      userId: 10,
      setToken: vi.fn(),
      logout: vi.fn(),
    });

    vi.mocked(createStore).mockRejectedValue(
      new Error('Failed to create store')
    );

    const { result } = renderHook(() => useCreateStore(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      try {
        await result.current.mutateAsync(mockStoreData);
      } catch {
        // Expected API failure.
      }
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe('Failed to create store');
  });
  it('should throw an error when authentication token is missing', async () => {
    const mockStoreData = {
      store_name: 'ABC Store',
      store_email: 'abc@test.com',
      location: 'Mumbai',
    };

    vi.mocked(useAuth).mockReturnValue({
      token: null,
      userId: 10,
      setToken: vi.fn(),
      logout: vi.fn(),
    });

    const { result } = renderHook(() => useCreateStore(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      try {
        await result.current.mutateAsync(mockStoreData);
      } catch {
        // Expected authentication error.
      }
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });
    expect(result.current.error?.message).toBe(
      'Authentication token is required'
    );

    expect(createStore).not.toHaveBeenCalled();
  });
  it('should invalidate store list queries after successful creation', async () => {
    const mockStoreData = {
      store_name: 'ABC Store',
      store_email: 'abc@test.com',
      location: 'Mumbai',
    };

    const mockResponse = {
      message: 'Store created successfully',
      store: {
        store_id: 1,
        store_name: 'ABC Store',
        store_email: 'abc@test.com',
        location: 'Mumbai',
        userId: 10,
      },
    };

    vi.mocked(useAuth).mockReturnValue({
      token: 'test-token',
      userId: 10,
      setToken: vi.fn(),
      logout: vi.fn(),
    });

    vi.mocked(createStore).mockResolvedValue(mockResponse);

    const queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });

    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );

    const { result } = renderHook(() => useCreateStore(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync(mockStoreData);
    });

    await waitFor(() => {
      expect(invalidateSpy).toHaveBeenCalledWith({
        queryKey: storeKeys.lists(10),
      });
    });
  });
})