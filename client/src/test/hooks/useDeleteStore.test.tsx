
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

import { useDeleteStore } from '../../hooks/useDeleteStore';
import { deleteStore } from '../../api/storeApi';
import { useAuth } from '../../context/useAuth';
import { storeKeys } from '../../queryKeys/storeKeys';

vi.mock('../../api/storeApi', () => ({
  deleteStore: vi.fn(),
}));

vi.mock('../../context/useAuth', () => ({
  useAuth: vi.fn(),
}));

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

describe('useDeleteStore', () => {
  // Test 1: Successful deletion
  it('should delete a store successfully', async () => {
    vi.mocked(useAuth).mockReturnValue({
      token: 'test-token',
      userId: 10,
      setToken: vi.fn(),
      logout: vi.fn(),
    });

    vi.mocked(deleteStore).mockResolvedValue(undefined);

    const queryClient = createTestQueryClient();

    const { result } = renderHook(() => useDeleteStore(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync(1);
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(deleteStore).toHaveBeenCalledWith(1, 'test-token');
    expect(result.current.data).toBeUndefined();
  });

  // Test 2: API failure
  it('should handle API failure', async () => {
    vi.mocked(useAuth).mockReturnValue({
      token: 'test-token',
      userId: 10,
      setToken: vi.fn(),
      logout: vi.fn(),
    });

    vi.mocked(deleteStore).mockRejectedValue(
      new Error('Failed to delete store')
    );

    const queryClient = createTestQueryClient();

    const { result } = renderHook(() => useDeleteStore(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      try {
        await result.current.mutateAsync(1);
      } catch {
        // Expected rejection
      }
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error?.message).toBe(
      'Failed to delete store'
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

    const { result } = renderHook(() => useDeleteStore(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      try {
        await result.current.mutateAsync(1);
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

    expect(deleteStore).not.toHaveBeenCalled();
  });

  // Test 4: Query invalidation after successful deletion
  it('should invalidate store list queries after successful deletion', async () => {
    vi.mocked(useAuth).mockReturnValue({
      token: 'test-token',
      userId: 10,
      setToken: vi.fn(),
      logout: vi.fn(),
    });

    vi.mocked(deleteStore).mockResolvedValue(undefined);

    const queryClient = createTestQueryClient();

    const invalidateSpy = vi.spyOn(
      queryClient,
      'invalidateQueries'
    );

    const { result } = renderHook(() => useDeleteStore(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync(1);
    });

    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: storeKeys.lists(10),
    });
  });

  // Test 5: Missing userId
  it('should not invalidate queries when userId is missing', async () => {
    vi.mocked(useAuth).mockReturnValue({
      token: 'test-token',
      userId: null,
      setToken: vi.fn(),
      logout: vi.fn(),
    });

    vi.mocked(deleteStore).mockResolvedValue(undefined);

    const queryClient = createTestQueryClient();

    const invalidateSpy = vi.spyOn(
      queryClient,
      'invalidateQueries'
    );

    const { result } = renderHook(() => useDeleteStore(), {
      wrapper: createWrapper(queryClient),
    });

    await act(async () => {
      await result.current.mutateAsync(1);
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(invalidateSpy).not.toHaveBeenCalled();
  });
});
