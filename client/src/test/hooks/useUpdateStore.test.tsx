
import { renderHook, waitFor, act } from '@testing-library/react';
import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';

import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from 'vitest';

import { useUpdateStore } from '../../hooks/useUpdateStore';
import { updateStore } from '../../api/storeApi';
import { useAuth } from '../../context/useAuth';
import { storeKeys } from '../../queryKeys/storeKeys';

vi.mock('../../api/storeApi', () => ({
  updateStore: vi.fn(),
}));

vi.mock('../../context/useAuth', () => ({
  useAuth: vi.fn(),
}));

const mockStoreData = {
  store_name: 'Updated ABC Store',
  store_email: 'updated@test.com',
  location: 'Pune',
};

const mockResponse = {
  message: 'Store updated successfully',
  store_id: 1,
  store_name: 'ABC Store',
  store_email: 'abc@test.com',
  location: 'Mumbai',
  user: {
    user_id: 10,
    user_name: 'John Doe',
    user_email: 'john@test.com',
  },
};

const createWrapper = (queryClient: QueryClient) => {
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
      mutations: {
        retry: false,
      },
    },
  });

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useUpdateStore', () => {
  // Test 1: Successful store update
  it('should update a store successfully', async () => {
    vi.mocked(useAuth).mockReturnValue({
      token: 'test-token',
      userId: 10,
      setToken: vi.fn(),
      logout: vi.fn(),
    });

    vi.mocked(updateStore).mockResolvedValue(mockResponse);

    const queryClient = createTestQueryClient();

    const { result } = renderHook(() => useUpdateStore(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        id: 1,
        storeData: mockStoreData,
      });
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(updateStore).toHaveBeenCalledWith(
      1,
      mockStoreData,
      'test-token'
    );

    expect(result.current.data).toEqual(mockResponse);
  });

  // Test 2: API failure
  it('should handle API failure', async () => {
    vi.mocked(useAuth).mockReturnValue({
      token: 'test-token',
      userId: 10,
      setToken: vi.fn(),
      logout: vi.fn(),
    });

    vi.mocked(updateStore).mockRejectedValue(
      new Error('Failed to update store')
    );

    const queryClient = createTestQueryClient();

    const { result } = renderHook(() => useUpdateStore(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      try {
        await result.current.mutateAsync({
          id: 1,
          storeData: mockStoreData,
        });
      } catch {
        // Expected rejection
      }
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe(
      'Failed to update store'
    );
  });

  // Test 3: Missing authentication token
  it('should throw an error when token is missing', async () => {
    vi.mocked(useAuth).mockReturnValue({
      token: null,
      userId: 10,
      setToken: vi.fn(),
      logout: vi.fn(),
    });

    const queryClient = createTestQueryClient();

    const { result } = renderHook(() => useUpdateStore(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      try {
        await result.current.mutateAsync({
          id: 1,
          storeData: mockStoreData,
        });
      } catch {
        // Expected rejection
      }
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe(
      'Authentication token is required'
    );

    expect(updateStore).not.toHaveBeenCalled();
  });

  // Test 4: Query invalidation after successful update
  it('should invalidate store list queries after successful update', async () => {
    vi.mocked(useAuth).mockReturnValue({
      token: 'test-token',
      userId: 10,
      setToken: vi.fn(),
      logout: vi.fn(),
    });

    vi.mocked(updateStore).mockResolvedValue(mockResponse);

    const queryClient = createTestQueryClient();

    const invalidateSpy = vi.spyOn(
      queryClient,
      'invalidateQueries'
    );

    const { result } = renderHook(() => useUpdateStore(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        id: 1,
        storeData: mockStoreData,
      });
    });

    await waitFor(() => {
      expect(invalidateSpy).toHaveBeenCalledWith({
        queryKey: storeKeys.lists(10),
      });
    });
  });

  // Test 5: No invalidation when userId is missing
  it('should not invalidate queries when userId is missing', async () => {
    vi.mocked(useAuth).mockReturnValue({
      token: 'test-token',
      userId: null,
      setToken: vi.fn(),
      logout: vi.fn(),
    });

    vi.mocked(updateStore).mockResolvedValue(mockResponse);

    const queryClient = createTestQueryClient();

    const invalidateSpy = vi.spyOn(
      queryClient,
      'invalidateQueries'
    );

    const { result } = renderHook(() => useUpdateStore(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync({
        id: 1,
        storeData: mockStoreData,
      });
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(invalidateSpy).not.toHaveBeenCalled();
  });
});
