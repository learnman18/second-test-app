
import { Link } from 'react-router-dom';
import { useUserProfile } from '../hooks/useUserProfile';

const ProfilePage = () => {
  const { data: user, isPending, isError, error } = useUserProfile();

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
        {user.profile_image_url ? (
          <img
            src={user.profile_image_url}
            alt={`${user.user_name}'s profile`}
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
