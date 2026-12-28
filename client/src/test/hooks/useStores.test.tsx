import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { useStores } from '../../hooks/useStores';
import { getStores } from '../../api/storeApi';

vi.mock('../../api/storeApi', () => ({
  getStores: vi.fn(),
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

describe('useStores hook', () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch stores successfully', async () => {
    const mockResponse = {
      data: [
        {
          store_id: 1,
          store_name: 'ABC',
          store_email: 'abc@test.com',
          location: 'Mumbai',
          user: {
            user_id: 10,
            user_name: 'John',
            user_email: 'john@test.com',
          },
        },
      ],
      pagination: {
        page: 1,
        limit: 5,
        total: 1,
        totalPages: 1,
      },
    };

    vi.mocked(getStores).mockResolvedValue(mockResponse);

    const { result } = renderHook(
      () => useStores('test-token', 10, 1, 5),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toEqual(mockResponse);
  });
  it('should call getStores with the correct arguments', async () => {
    vi.mocked(getStores).mockResolvedValue({
      data: [],
      pagination: {
        page: 2,
        limit: 10,
        total: 0,
        totalPages: 0,
      },
    });

    const { result } = renderHook(
      () => useStores('test-token', 10, 2, 10),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getStores).toHaveBeenCalledWith(
      'test-token',
      2,
      10,
      expect.any(AbortSignal)
    );
  });
  it('should not fetch stores when token is missing', () => {
    const { result } = renderHook(
      () => useStores('', 10, 1, 5),
      { wrapper: createWrapper() }
    );

    expect(result.current.fetchStatus).toBe('idle'); //because the token is missing, the query remains idle.
    expect(getStores).not.toHaveBeenCalled();
  });
  it('should not fetch stores when userId is missing', () => {
    const { result } = renderHook(
      () => useStores('test-token', null, 1, 5),
      { wrapper: createWrapper() }
    );

    expect(result.current.fetchStatus).toBe('idle');
    expect(getStores).not.toHaveBeenCalled();
  });
  it('should handle API errors', async () => {
    vi.mocked(getStores).mockRejectedValue(
      new Error('Failed to fetch stores')
    );

    const { result } = renderHook(
      () => useStores('test-token', 10, 1, 5),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.error?.message).toBe('Failed to fetch stores');
  });
});