
//react query mutation code to create store.


import { useState } from 'react';
import { useAuth } from '../context/useAuth';
import { useCreateStore } from '../hooks/useCreateStore';
import '../styles/Store.css';
import { Link } from 'react-router-dom';

interface StoreFormData {
  storeName: string;
  location: string;
  storeEmail: string;
}

const emptyForm: StoreFormData = {
  storeName: '',
  location: '',
  storeEmail: '',
};

const validateField = (name: keyof StoreFormData, value: string) => {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return name === 'storeEmail'
      ? 'Email is required.'
      : `${name === 'storeName' ? 'Store name' : 'Location'} is required.`;
  }

  if (
    name === 'storeEmail' &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)
  ) {
    return 'Enter a valid email address.';
  }

  return '';
};

const StoreFormComp = () => {
  // const { setToken } = useAuth();
  const { logout } = useAuth();
  const [storeForm, setStoreForm] = useState<StoreFormData>(emptyForm);
  const [storeFormError, setStoreFormError] = useState<StoreFormData>(emptyForm);

  const createStoreMutation = useCreateStore();

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = event.currentTarget;

    if (name !== 'storeName' && name !== 'location' && name !== 'storeEmail') return;

    setStoreForm((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setStoreFormError((previousErrors) => ({
      ...previousErrors,
      [name]: previousErrors[name] ? validateField(name, value) : '',
    }));
  };

  const handleSubmit = (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();

    const errors: StoreFormData = {
      storeName: validateField('storeName', storeForm.storeName),
      location: validateField('location', storeForm.location),
      storeEmail: validateField('storeEmail', storeForm.storeEmail),
    };

    setStoreFormError(errors);

    if (Object.values(errors).some(Boolean)) {
      return;
    }

    createStoreMutation.mutate( //this mutate is calling and passing the storeForm data to mutationFn inside useCreateStore
      {
        store_name: storeForm.storeName.trim(),
        location: storeForm.location.trim(),
        store_email: storeForm.storeEmail.trim(),
      },
      {
        onSuccess: () => {
          setStoreForm(emptyForm);
          setStoreFormError(emptyForm);
        },
      }
    );
  };


  return (
    <section className="store-page">
      <div className="store-header">
        <h2>Store Dashboard</h2>

        {/* here we were directly reseting the token value null so the user can be logged out, but now we have to reset the token as well as react query cache so we are using logout function  */}
        {/* <button type="button" onClick={() => setToken(null)}>Logout</button> */}
        <div>
          <Link to="/profile">My Profile</Link>
          <button
            type="button"
            className="store-button store-logout-button"
            onClick={logout}
          >
            Logout
          </button>
        </div>
      </div>

      <div className="store-form-card">
        <h3>Add New Store</h3>

        <form
          className="store-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="store-field">
            <label htmlFor="storeName">Store name</label>
            <input
              id="storeName"
              type="text"
              name="storeName"
              value={storeForm.storeName}
              placeholder="Enter store name"
              onChange={handleChange}
            />

            {storeFormError.storeName && (
              <p className="store-error" role="alert">
                {storeFormError.storeName}
              </p>
            )}
          </div>

          <div className="store-field">
            <label htmlFor="location">Location</label>
            <input
              id="location"
              type="text"
              name="location"
              value={storeForm.location}
              placeholder="Enter store location"
              onChange={handleChange}
            />

            {storeFormError.location && (
              <p className="store-error" role="alert">
                {storeFormError.location}
              </p>
            )}
          </div>

          <div className="store-field">
            <label htmlFor="storeEmail">Email</label>
            <input
              id="storeEmail"
              type="email"
              name="storeEmail"
              value={storeForm.storeEmail}
              placeholder="Enter store email"
              onChange={handleChange}
            />

            {storeFormError.storeEmail && (
              <p className="store-error" role="alert">
                {storeFormError.storeEmail}
              </p>
            )}
          </div>

          {createStoreMutation.isError && (
            <p className="store-error" role="alert">
              {createStoreMutation.error.message}
            </p>
          )}

          {createStoreMutation.isSuccess && (
            <p className="store-success" role="status">
              Store created successfully!
            </p>
          )}

          <button
            className="store-button"
            type="submit"
            disabled={createStoreMutation.isPending}
          >
            {createStoreMutation.isPending ? 'Creating...' : 'Add store'}
          </button>
        </form>
      </div>
    </section>
  );

};

export default StoreFormComp;



//normal react code to create the store.
/*
import { useState } from "react";
import { createStore } from '../api/storeApi'
import { useAuth } from '../context/useAuth'

interface StoreFormCompProps {
  onStoreCreated: () => void;
}

interface StoreFormData {
  storeName: string;
  location: string;
  storeEmail: string;
}

const emptyForm: StoreFormData = {
  storeName: "",
  location: "",
  storeEmail: "",
};

const validateField = (name: keyof StoreFormData, value: string) => {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return name === "storeEmail" ? "Email is required." : `${name === "storeName" ? "Store name" : "Location"} is required.`;
  }

  if (name === "storeEmail" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)) {
    return "Enter a valid email address.";
  }

  return "";
};

const StoreFormComp = ({ onStoreCreated }: StoreFormCompProps) => {
  const { token, setToken } = useAuth();
  const [storeForm, setStoreForm] = useState<StoreFormData>(emptyForm);
  const [storeFormError, setStoreFormError] = useState<StoreFormData>(emptyForm);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.currentTarget;
    if (name !== "storeName" && name !== "location" && name !== "storeEmail") {
      return;
    }

    setStoreForm((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setStoreFormError((previousErrors) => ({
      ...previousErrors,
      [name]: previousErrors[name] ? validateField(name, value) : "",
    }));
  };

  const handleSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setApiError('');

    const errors: StoreFormData = {
      storeName: validateField("storeName", storeForm.storeName),
      location: validateField("location", storeForm.location),
      storeEmail: validateField("storeEmail", storeForm.storeEmail),
    };
    setStoreFormError(errors);

    if (Object.values(errors).some(Boolean)) {
      return;
    }

    if (!token) {
      setApiError("Authentication required.");
      return;
    }

    console.log(storeForm);

    try {
      setIsLoading(true);

      const response = await createStore(storeForm, token);

      console.log('Store created:', response.store);

      setStoreForm(emptyForm);
      setStoreFormError(emptyForm);
      onStoreCreated();
    } catch (error) {
      setApiError(
        error instanceof Error ? error.message : 'Something went wrong'
      );
    } finally {
      setIsLoading(false);
    }


  };

  return (
    <div>
      <button onClick={() => setToken(null)}>
        Logout
      </button>
      <form onSubmit={handleSubmit} noValidate>
        {apiError && <p role="alert">{apiError}</p>}
        <label htmlFor="storeName">Store name</label>
        <input id='storeName' type="text" name="storeName" value={storeForm.storeName} placeholder="Enter store name" onChange={handleChange} />
        {storeFormError.storeName && <p role="alert">{storeFormError.storeName}</p>}
        <label htmlFor="location">Location</label>
        <input id="location" type="text" name="location" value={storeForm.location} placeholder="Enter store location" onChange={handleChange} />
        {storeFormError.location && <p role="alert">{storeFormError.location}</p>}
        <label htmlFor="storeEmail">Email</label>
        <input id="storeEmail" type="email" name="storeEmail" value={storeForm.storeEmail} placeholder="Enter store email" onChange={handleChange} />
        {storeFormError.storeEmail && <p role="alert">{storeFormError.storeEmail}</p>}
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Creating...' : 'Add store'}
        </button>
      </form>
    </div>
  );
};

export default StoreFormComp;
*/