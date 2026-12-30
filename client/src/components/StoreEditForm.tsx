
import { useState } from 'react';
import { useUpdateStore } from '../hooks/useUpdateStore';
import type { CreateStoreData } from '../api/storeApi';

interface StoreEditFormProps {
  storeId: number;
  initialValues: CreateStoreData;
  onCancel: () => void;
  onUpdated: () => void;
}

export const StoreEditForm = ({
  storeId,
  initialValues,
  onCancel,
  onUpdated,
}: StoreEditFormProps) => {
  const [storeForm, setStoreForm] =
    useState<CreateStoreData>(initialValues);

  const updateStoreMutation = useUpdateStore();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setStoreForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    updateStoreMutation.mutate(
      {
        id: storeId,
        storeData: {
          store_name: storeForm.store_name.trim(),
          location: storeForm.location.trim(),
          store_email: storeForm.store_email.trim(),
        },
      },
      {
        onSuccess: () => {
          onUpdated();
        },
      }
    );
  };

  return (
    <div className="store-edit-card">
      <h3>Edit Store</h3>

      <form className="store-form" onSubmit={handleSubmit}>
        <div className="store-field">
          <label htmlFor="edit-store-name">Store Name</label>
          <input
            id="edit-store-name"
            name="store_name"
            value={storeForm.store_name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="store-field">
          <label htmlFor="edit-location">Location</label>
          <input
            id="edit-location"
            name="location"
            value={storeForm.location}
            onChange={handleChange}
            required
          />
        </div>

        <div className="store-field">
          <label htmlFor="edit-store-email">Store Email</label>
          <input
            id="edit-store-email"
            name="store_email"
            type="email"
            value={storeForm.store_email}
            onChange={handleChange}
          />
        </div>

        {updateStoreMutation.isError && (
          <p className="store-error" role="alert">
            {updateStoreMutation.error.message}
          </p>
        )}

        {updateStoreMutation.isSuccess && (
          <p className="store-success" role="status">
            Store updated successfully!
          </p>
        )}

        <div className="store-actions">
          <button
            className="store-button"
            type="submit"
            disabled={updateStoreMutation.isPending}
          >
            {updateStoreMutation.isPending
              ? 'Updating...'
              : 'Update Store'}
          </button>

          <button
            className="store-button store-button-secondary"
            type="button"
            onClick={onCancel}
            disabled={updateStoreMutation.isPending}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};
