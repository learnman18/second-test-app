import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StoreEditForm } from '../../components/StoreEditForm';
import { useUpdateStore } from '../../hooks/useUpdateStore';
import type { CreateStoreData } from '../../api/storeApi';

vi.mock('../../hooks/useUpdateStore', () => ({
  useUpdateStore: vi.fn(),
}));

const mockInitialValues: CreateStoreData = {
  store_name: 'ABC Store',
  location: 'Mumbai',
  store_email: 'abc@example.com',
};

const mockMutate = vi.fn();

const createMockMutation = (overrides = {}) => ({
  mutate: mockMutate,
  data: undefined,
  variables: undefined,
  error: null,
  context: undefined,
  isError: false,
  isIdle: true,
  isPending: false,
  isSuccess: false,
  status: 'idle' as const,
  failureCount: 0,
  failureReason: null,
  isPaused: false,
  submittedAt: 0,
  mutateAsync: vi.fn(),
  reset: vi.fn(),
  ...overrides,
});

const renderStoreEditForm = (
  initialValues = mockInitialValues,
  onCancel = vi.fn(),
  onUpdated = vi.fn()
) => {
  vi.mocked(useUpdateStore).mockReturnValue(
    createMockMutation() as ReturnType<typeof useUpdateStore>
  );

  render(
    <StoreEditForm
      storeId={1}
      initialValues={initialValues}
      onCancel={onCancel}
      onUpdated={onUpdated}
    />
  );

  return { onCancel, onUpdated };
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('StoreEditForm', () => {
  // Test 1
  it('should display the initial store values', () => {
    renderStoreEditForm();

    expect(screen.getByLabelText('Store Name')).toHaveValue('ABC Store');
    expect(screen.getByLabelText('Location')).toHaveValue('Mumbai');
    expect(screen.getByLabelText('Store Email')).toHaveValue(
      'abc@example.com'
    );
  });

  // Test 2
  it('should update input values when the user types', async () => {
    const user = userEvent.setup();

    renderStoreEditForm();

    const storeNameInput = screen.getByLabelText('Store Name');

    await user.clear(storeNameInput);
    await user.type(storeNameInput, 'XYZ Store');

    expect(storeNameInput).toHaveValue('XYZ Store');
  });

  // Test 3
  it('should not submit when required fields are empty', async () => {
    const user = userEvent.setup();

    renderStoreEditForm();

    await user.clear(screen.getByLabelText('Store Name'));

    await user.click(
      screen.getByRole('button', { name: 'Update Store' })
    );

    expect(mockMutate).not.toHaveBeenCalled();
  });

  // Test 4
  it('should submit updated store data successfully', async () => {
    const user = userEvent.setup();

    const { onUpdated } = renderStoreEditForm();

    await user.clear(screen.getByLabelText('Store Name'));
    await user.type(screen.getByLabelText('Store Name'), 'XYZ Store');

    await user.clear(screen.getByLabelText('Location'));
    await user.type(screen.getByLabelText('Location'), 'Pune');

    await user.clear(screen.getByLabelText('Store Email'));
    await user.type(
      screen.getByLabelText('Store Email'),
      'xyz@example.com'
    );

    await user.click(
      screen.getByRole('button', { name: 'Update Store' })
    );

    expect(mockMutate).toHaveBeenCalledWith(
      {
        id: 1,
        storeData: {
          store_name: 'XYZ Store',
          location: 'Pune',
          store_email: 'xyz@example.com',
        },
      },
      expect.objectContaining({
        onSuccess: expect.any(Function),
      })
    );

    // Simulate successful mutation callback.
    const mutationOptions = mockMutate.mock.calls[0][1];
    mutationOptions.onSuccess();

    expect(onUpdated).toHaveBeenCalledTimes(1);
  });

  // Test 5
  it('should trim whitespace before submitting', async () => {
    const user = userEvent.setup();

    renderStoreEditForm();

    await user.clear(screen.getByLabelText('Store Name'));
    await user.type(screen.getByLabelText('Store Name'), '  XYZ Store  ');

    await user.click(
      screen.getByRole('button', { name: 'Update Store' })
    );

    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        storeData: expect.objectContaining({
          store_name: 'XYZ Store',
        }),
      }),
      expect.any(Object)
    );
  });

  // Test 6
  it('should display an error when the update fails', () => {
    vi.mocked(useUpdateStore).mockReturnValue(
      createMockMutation({
        isError: true,
        isIdle: false,
        status: 'error',
        error: new Error('Failed to update store'),
      }) as ReturnType<typeof useUpdateStore>
    );

    render(
      <StoreEditForm
        storeId={1}
        initialValues={mockInitialValues}
        onCancel={vi.fn()}
        onUpdated={vi.fn()}
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Failed to update store'
    );
  });

  // Test 7
  it('should call onCancel when Cancel is clicked', async () => {
    const user = userEvent.setup();

    const { onCancel } = renderStoreEditForm();

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(mockMutate).not.toHaveBeenCalled();
  });

  // Test 8
  it('should disable buttons and show Updating while mutation is pending', () => {
    vi.mocked(useUpdateStore).mockReturnValue({
      mutate: mockMutate,
      isPending: true,
      isError: false,
      isSuccess: false,
      error: null,
      data: undefined,
      context: undefined,
      isIdle: false,
      status: 'pending',
      variables: { id: 1, storeData: mockInitialValues },
      failureCount: 0,
      failureReason: null,
      isPaused: false,
      submittedAt: 0,
      mutateAsync: vi.fn(),
      reset: vi.fn(),
    } as ReturnType<typeof useUpdateStore>);

    render(
      <StoreEditForm
        storeId={1}
        initialValues={mockInitialValues}
        onCancel={vi.fn()}
        onUpdated={vi.fn()}
      />
    );

    expect(
      screen.getByRole('button', { name: 'Updating...' })
    ).toBeDisabled();

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
  });
  // Test 8
  it('should disable buttons and show Updating while mutation is pending', () => {
    vi.mocked(useUpdateStore).mockReturnValue(
      createMockMutation({
        isPending: true,
        isIdle: false,
        status: 'pending',
      }) as ReturnType<typeof useUpdateStore>
    );

    render(
      <StoreEditForm
        storeId={1}
        initialValues={mockInitialValues}
        onCancel={vi.fn()}
        onUpdated={vi.fn()}
      />
    );

    expect(
      screen.getByRole('button', { name: 'Updating...' })
    ).toBeDisabled();

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
  });
  it('should not submit when email format is invalid', async () => {
    const user = userEvent.setup();

    renderStoreEditForm();

    const emailInput = screen.getByLabelText('Store Email');

    await user.clear(emailInput);
    await user.type(emailInput, 'invalid-email');

    await user.click(
      screen.getByRole('button', { name: 'Update Store' })
    );

    expect(emailInput).toBeInvalid();
    expect(mockMutate).not.toHaveBeenCalled();
  });
});