
import { Link } from 'react-router-dom';
import { useUserProfile } from '../hooks/useUserProfile';
import { useState, useEffect } from 'react';
import { useUploadProfileImage } from '../hooks/useUploadProfileImage';

const ProfilePage = () => {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const uploadMutation = useUploadProfileImage();
  const { data: user, isPending, isError, error } = useUserProfile();

  //1. createObjectURL() creates a temporary browser URL. We'll clean it up in the next step to avoid memory leaks.
  //2. URL.createObjectURL() creates a browser-managed resource. If we don't release it, repeated image selections can leave unnecessary resources in memory.
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleImageUpload = () => {
    if (!selectedImage) return;

    // Backend currently allows images up to 2 MB.
    if (selectedImage.size > 2 * 1024 * 1024) {
      alert('Image size must be less than 2 MB');
      return;
    }

    uploadMutation.mutate(selectedImage, {
      onSuccess: () => {
        setSelectedImage(null);
      },
    });
  };

  const handleCancelImage = () => {
    setSelectedImage(null);
    setPreviewUrl(null);
  };

  if (isPending) {
    return <p>Loading profile...</p>;
  }

  if (isError) {
    return <p>{error.message || 'Unable to load profile.'}</p>;
  }

  if (!user) {
    return <p>Profile not found.</p>;
  }

  return (
    <section>
      <h2>My Profile</h2>
      <div>
        <Link to="/stores">Back to Stores</Link>
      </div>
      <div>
        {user.profileImageUrl ? (
          <img
            src={previewUrl || user.profileImageUrl || '/default-profile.png'}
            alt={`${user.user_name}'s profile`}
            className='profile-image'
            width="120"
            height="120"
            style={{ objectFit: 'cover', borderRadius: '50%' }}
          />
        ) : (
          <div style={{
            width: '120px',
            height: '120px',
            borderRadius: '50%',
            background: '#e5e7eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            No Image
          </div>
        )}
        <div>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const file = event.target.files?.[0];

              if (file) {
                setSelectedImage(file);
                setPreviewUrl(URL.createObjectURL(file)); //We'll use the browser's URL.createObjectURL() API. It creates a temporary URL for a locally selected file, allowing React to display the image before sending it to the backend.
              }
              event.target.value = '';
            }}
            disabled={uploadMutation.isPending}
          />

          <button
            type="button"
            onClick={handleImageUpload}
            disabled={!selectedImage || uploadMutation.isPending}
          >
            {uploadMutation.isPending ? 'Uploading...' : 'Upload Profile Image'}
          </button>
          {selectedImage && (
            <button
              type="button"
              onClick={handleCancelImage}
              disabled={uploadMutation.isPending}
            >
              Cancel
            </button>
          )}
        </div>

        {uploadMutation.isError && (
          <p role="alert">
            {uploadMutation.error.message}
          </p>
        )}

        {uploadMutation.isSuccess && (
          <p>Profile image updated successfully!</p>
        )}
        <h3>{user.user_name}</h3>
        <p>Email: {user.user_email}</p>
        <p>Role: {user.user_role}</p>
        <p>Total stores: {user._count.stores}</p>
      </div>

      <h3>My Stores</h3>

      {user.stores.length === 0 ? (
        <p>You haven't created any stores yet.</p>
      ) : (
        <ul>
          {user.stores.map((store) => (
            <li key={store.store_id}>
              <strong>{store.store_name}</strong>
              <p>Location: {store.location}</p>
              <p>Email: {store.store_email || 'Not provided'}</p>
            </li>
          ))}
        </ul>
      )}


    </section>
  );
};

export default ProfilePage;
