
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';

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
  afterEach,
} from 'vitest';

import StoresPages from '../../pages/StoresPages';
import { getStores, deleteStore } from '../../api/storeApi';
import { useAuth } from '../../context/useAuth';

// Mock API functions
vi.mock('../../api/storeApi', () => ({
  getStores: vi.fn(),
  deleteStore: vi.fn(),
  updateStore: vi.fn(),
}));

// Mock authentication context
vi.mock('../../context/useAuth', () => ({
  useAuth: vi.fn(),
}));

// Mock edit form because this suite focuses on the Stores page.
vi.mock('../../components/StoreEditForm', () => ({
  StoreEditForm: () => <div>Edit Store</div>,
}));

const mockStore1 = {
  store_id: 1,
  store_name: 'ABC',
  store_email: 'abc@test.com',
  location: 'Mumbai',
  user: {
    user_id: 10,
    user_name: 'John Doe',
    user_email: 'john@test.com',
  },
};

const mockStore2 = {
  store_id: 2,
  store_name: 'XYZ',
  store_email: 'xyz@test.com',
  location: 'Pune',
  user: {
    user_id: 10,
    user_name: 'John Doe',
    user_email: 'john@test.com',
  },
};

const createPaginatedResponse = (
  data: typeof mockStore1[],
  page = 1,
  total = data.length,
  totalPages = 1
) => ({
  data,
  pagination: {
    page,
    limit: 1,
    total,
    totalPages,
  },
});

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });

const renderStoresPage = () => {
  const queryClient = createQueryClient();

  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );

  return {
    ...render(<StoresPages />, { wrapper }),
    queryClient,
  };
};

beforeEach(() => {
  vi.clearAllMocks();

  vi.mocked(useAuth).mockReturnValue({
    token: 'test-token',
    userId: 10,
    setToken: vi.fn(),
    logout: vi.fn(),
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('StoresPages', () => {
  // Test 1: Loading state
  it('should display loading message while fetching stores', () => {
    vi.mocked(getStores).mockReturnValue(
      new Promise(() => { })
    );

    renderStoresPage();

    expect(screen.getByText('Loading stores...')).toBeInTheDocument();
  });

  // Test 2: Missing authentication token
  it('should display an error when authentication token is missing', () => {
    vi.mocked(useAuth).mockReturnValue({
      token: null,
      userId: null,
      setToken: vi.fn(),
      logout: vi.fn(),
    });

    renderStoresPage();

    expect(
      screen.getByRole('alert')
    ).toHaveTextContent('Authentication token is required');

    expect(getStores).not.toHaveBeenCalled();
  });

  // Test 3: API error
  it('should display an error when fetching stores fails', async () => {
    vi.mocked(getStores).mockRejectedValue(
      new Error('Failed to fetch stores')
    );

    renderStoresPage();

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Failed to fetch stores');
  });

  // Test 4: Empty stores list
  it('should display an empty message when no stores exist', async () => {
    vi.mocked(getStores).mockResolvedValue(
      createPaginatedResponse([], 1, 0, 0)
    );

    renderStoresPage();

    expect(
      await screen.findByText(
        'No stores found. Create your first store!'
      )
    ).toBeInTheDocument();
  });

  // Test 5: Display stores
  it('should display stores fetched from the API', async () => {
    vi.mocked(getStores).mockResolvedValue(
      createPaginatedResponse([mockStore1])
    );

    renderStoresPage();

    expect(
      await screen.findByText('ABC')
    ).toBeInTheDocument();

    expect(
      screen.getByText((content, element) =>
        element?.tagName === 'P' &&
        content.includes('Mumbai')
      )
    ).toBeInTheDocument();

    expect(
      screen.getByText('Page 1 of 1 | Total stores: 1')
    ).toBeInTheDocument();

    expect(getStores).toHaveBeenCalledWith(
      'test-token',
      1,
      1,
      expect.any(AbortSignal)
    );
  });

  // Test 6: Pagination
  it('should fetch the next page when Next is clicked', async () => {
    const user = userEvent.setup();

    vi.mocked(getStores)
      .mockResolvedValueOnce(
        createPaginatedResponse([mockStore1], 1, 2, 2)
      )
      .mockResolvedValueOnce(
        createPaginatedResponse([mockStore2], 2, 2, 2)
      );

    renderStoresPage();

    expect(
      await screen.findByText('ABC')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(
      await screen.findByText('XYZ')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Page 2 of 2 | Total stores: 2')
    ).toBeInTheDocument();

    expect(getStores).toHaveBeenLastCalledWith(
      'test-token',
      2,
      1,
      expect.any(AbortSignal)
    );
  });

  // Test 7: Cancel delete confirmation
  it('should not delete a store when confirmation is cancelled', async () => {
    const user = userEvent.setup();

    vi.mocked(getStores).mockResolvedValue(
      createPaginatedResponse([mockStore1])
    );

    const confirmSpy = vi
      .spyOn(window, 'confirm')
      .mockReturnValue(false);

    renderStoresPage();

    await screen.findByText('ABC');

    await user.click(
      screen.getByRole('button', { name: /delete/i })
    );

    expect(confirmSpy).toHaveBeenCalledWith(
      'Are you sure you want to delete this store?'
    );

    expect(deleteStore).not.toHaveBeenCalled();
  });

  // Test 8: Successful deletion and list refresh
  it('should delete a store and refresh the stores list', async () => {
    const user = userEvent.setup();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    vi.mocked(getStores)
      .mockResolvedValueOnce(
        createPaginatedResponse([mockStore1])
      )
      .mockResolvedValueOnce(
        createPaginatedResponse([], 1, 0, 0)
      );

    vi.mocked(deleteStore).mockResolvedValue(undefined);

    renderStoresPage();

    expect(
      await screen.findByText('ABC')
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /delete/i })
    );

    expect(deleteStore).toHaveBeenCalledWith(
      1,
      'test-token'
    );

    expect(
      await screen.findByText(
        'No stores found. Create your first store!'
      )
    ).toBeInTheDocument();

    expect(getStores).toHaveBeenCalledTimes(2);
  });

  // Test 9: Delete API failure
  it('should display an error when store deletion fails', async () => {
    const user = userEvent.setup();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    vi.mocked(getStores).mockResolvedValue(
      createPaginatedResponse([mockStore1])
    );

    vi.mocked(deleteStore).mockRejectedValue(
      new Error('Failed to delete store')
    );

    renderStoresPage();

    await screen.findByText('ABC');

    await user.click(
      screen.getByRole('button', { name: /delete/i })
    );

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Failed to delete store');

    expect(
      screen.getByText('ABC')
    ).toBeInTheDocument();
  });
  it('should not delete a store when deletion is cancelled', async () => {
    const user = userEvent.setup();

    vi.spyOn(window, 'confirm').mockReturnValue(false);

    vi.mocked(getStores).mockResolvedValue(createPaginatedResponse([mockStore1]));

    renderStoresPage();

    await screen.findByText('ABC');

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(window.confirm).toHaveBeenCalledWith(
      'Are you sure you want to delete this store?'
    );

    expect(deleteStore).not.toHaveBeenCalled();

    expect(screen.getByText('ABC')).toBeInTheDocument();
  });
  it('should delete a store and refetch the stores list', async () => {
    const user = userEvent.setup();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    vi.mocked(getStores)
      .mockResolvedValueOnce(createPaginatedResponse([mockStore1]))
      .mockResolvedValueOnce(createPaginatedResponse([]));

    vi.mocked(deleteStore).mockResolvedValue(undefined);

    renderStoresPage();

    await screen.findByText('ABC');

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(deleteStore).toHaveBeenCalledWith(1, 'test-token');

    expect(
      await screen.findByText(
        'No stores found. Create your first store!'
      )
    ).toBeInTheDocument();

    expect(getStores).toHaveBeenCalledTimes(2);
  });
  it('should delete a store and refetch the stores list', async () => {
    const user = userEvent.setup();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    vi.mocked(getStores)
      .mockResolvedValueOnce(createPaginatedResponse([mockStore1]))
      .mockResolvedValueOnce(createPaginatedResponse([]));

    vi.mocked(deleteStore).mockResolvedValue(undefined);

    renderStoresPage();

    await screen.findByText('ABC');

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(deleteStore).toHaveBeenCalledWith(1, 'test-token');

    expect(
      await screen.findByText('No stores found. Create your first store!')
    ).toBeInTheDocument();

    expect(getStores).toHaveBeenCalledTimes(2);
  });
  it('should display an error when store deletion fails', async () => {
    const user = userEvent.setup();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    vi.mocked(getStores).mockResolvedValue(createPaginatedResponse([mockStore1]));

    vi.mocked(deleteStore).mockRejectedValue(
      new Error('Failed to delete store')
    );

    renderStoresPage();

    await screen.findByText('ABC');

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent('Failed to delete store');

    expect(screen.getByText('ABC')).toBeInTheDocument();
  });
  it('should fetch and display the next page when Next is clicked', async () => {
    const user = userEvent.setup();

    const mockPaginatedResponse = {
      data: [mockStore1],
      pagination: {
        page: 1,
        limit: 1,
        total: 2,
        totalPages: 2,
      },
    };

    const secondPageResponse = {
      data: [
        {
          ...mockStore2,
          store_id: 2,
          store_name: 'XYZ',
        },
      ],
      pagination: {
        page: 2,
        limit: 1,
        total: 2,
        totalPages: 2,
      },
    };

    vi.mocked(getStores)
      .mockResolvedValueOnce(mockPaginatedResponse)
      .mockResolvedValueOnce(secondPageResponse);

    renderStoresPage();

    await screen.findByText('ABC');

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(await screen.findByText('XYZ')).toBeInTheDocument();

    expect(getStores).toHaveBeenCalledWith(
      'test-token',
      2,
      1,
      expect.any(AbortSignal)
    );

    expect(screen.getByText(/Page\s*2\s*of\s*2/)).toBeInTheDocument();
  });
  it('should open the edit form when Edit is clicked', async () => {
    const user = userEvent.setup();

    const mockPaginatedResponse = {
      data: [mockStore1],
      pagination: {
        page: 1,
        limit: 1,
        total: 2,
        totalPages: 2,
      },
    };
    vi.mocked(getStores).mockResolvedValue(mockPaginatedResponse);

    renderStoresPage();

    await screen.findByText('ABC');

    await user.click(screen.getByRole('button', { name: 'Edit' }));

    expect(screen.getByText('Edit Store')).toBeInTheDocument();
  });
});