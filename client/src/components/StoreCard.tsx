
interface StoreCardProps {
  storeId: number;
  storeName: string;
  location: string;
  totalProducts: number;
  onDelete: (id: number) => void;
  isDeleting: boolean;
  deleteDisabled: boolean;
}

const StoreCard = ({
  storeId,
  storeName,
  location,
  totalProducts,
  onDelete,
  isDeleting,
  deleteDisabled,
}: StoreCardProps) => {
  return (
    <article className="store-card">
      <div className="store-card-header">
        <h3>{storeName}</h3>
        <span className="store-id">#{storeId}</span>
      </div>

      <div className="store-card-details">
        <p>
          <strong>Location:</strong> {location}
        </p>

        <p>
          <strong>Products:</strong>{' '}
          {totalProducts > 0
            ? `${totalProducts} products available`
            : 'No products available'}
        </p>

        {totalProducts > 100 && (
          <span className="store-inventory-badge">
            High inventory
          </span>
        )}
      </div>

      <div className="store-actions">
        <button
          type="button"
          className="store-button store-button-danger"
          onClick={() => onDelete(storeId)}
          disabled={deleteDisabled}
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </article>
  );
};

export default StoreCard;
