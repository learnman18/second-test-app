import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import StoreCard from '../components/StoreCard';

describe('StoreCard component', () => {
  it('should display store information', () => {
    render(
      <StoreCard
        storeId={1}
        storeName="ABC"
        location="Mumbai"
        totalProducts={50}
        onDelete={() => { }}
        isDeleting={false}
        deleteDisabled={false}
      />
    );

    expect(
      screen.getByRole('heading', { name: 'ABC' })
    ).toBeInTheDocument();

    expect(screen.getByText('Location: Mumbai')).toBeInTheDocument();
  });

  it('should display product messages based on total products', () => {
    render(
      <StoreCard
        storeId={1}
        storeName="ABC"
        location="Mumbai"
        totalProducts={150}
        onDelete={() => { }}
        isDeleting={false}
        deleteDisabled={false}
      />
    );

    expect(screen.getByText('Products available')).toBeInTheDocument();
    expect(screen.getByText('High inventory')).toBeInTheDocument();
  });
  it('should display no products message when totalProducts is zero', () => {
    render(
      <StoreCard
        storeId={1}
        storeName="ABC"
        location="Mumbai"
        totalProducts={0}
        onDelete={() => { }}
        isDeleting={false}
        deleteDisabled={false}
      />
    );

    expect(screen.getByText('No products available')).toBeInTheDocument();
    expect(screen.queryByText('Products available')).not.toBeInTheDocument();
    expect(screen.queryByText('High inventory')).not.toBeInTheDocument();
  });

  it('should call onDelete with the correct storeId when Delete is clicked', async () => {
    const onDeleteMock = vi.fn();

    const user = userEvent.setup();

    render(
      <StoreCard
        storeId={10}
        storeName="ABC"
        location="Mumbai"
        totalProducts={50}
        onDelete={onDeleteMock}
        isDeleting={false}
        deleteDisabled={false}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(onDeleteMock).toHaveBeenCalledTimes(1);
    expect(onDeleteMock).toHaveBeenCalledWith(10);
  });

  it('should disable the Delete button when deleteDisabled is true', () => {
    render(
      <StoreCard
        storeId={10}
        storeName="ABC"
        location="Mumbai"
        totalProducts={50}
        onDelete={() => { }}
        isDeleting={false}
        deleteDisabled={true}
      />
    );

    expect(
      screen.getByRole('button', { name: 'Delete' })
    ).toBeDisabled();
  });

  it('should display Deleting when isDeleting is true', () => {
    render(
      <StoreCard
        storeId={10}
        storeName="ABC"
        location="Mumbai"
        totalProducts={50}
        onDelete={() => { }}
        isDeleting={true}
        deleteDisabled={false}
      />
    );

    expect(
      screen.getByRole('button', { name: 'Deleting...' })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole('button', { name: 'Delete' })
    ).not.toBeInTheDocument();
  });
});