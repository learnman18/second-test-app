
import { apiRequest } from './apiRequest';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export interface UserStore {
  store_id: number;
  store_name: string;
  store_email: string | null;
  location: string | null;
}
export interface UserProfile {
  user_id: number;
  user_name: string;
  user_email: string;
  user_role: string;
  profile_image: string | null;
  profileImageUrl: string | null;

  stores: UserStore[];

  _count: {
    stores: number;
  };
}
export const getUserProfile = async (userId: number, token: string): Promise<UserProfile> => {
  return apiRequest<UserProfile>(
    `${API_BASE_URL}/users/${userId}`,
    {
      method: 'GET',
      token,
    }
  );
};


export interface UploadProfileImageResponse {
  message: string;
  user: UserProfile;
  preSignedUrl: string;
}

export const uploadProfileImage = async (
  userId: number,
  token: string,
  image: File
): Promise<UploadProfileImageResponse> => {
  const formData = new FormData();

  formData.append('image', image);

  return apiRequest<UploadProfileImageResponse>(
    `${API_BASE_URL}/users/${userId}/profile-image`,
    {
      method: 'POST',
      token,
      body: formData,
    }
  );
};


export interface UpdateProfilePayload {
  user_name: string;
  user_email: string;
}

export interface UpdateProfileResponse {
  message: string;
  user: {
    user_id: number;
    user_name: string;
    user_email: string;
    user_role: string;
    profile_image: string | null;
  };
}

export const updateMyProfile = async (
  token: string,
  payload: UpdateProfilePayload
): Promise<UpdateProfileResponse> => {
  return apiRequest<UpdateProfileResponse>(
    `${API_BASE_URL}/users/me`,
    {
      method: 'PATCH',
      token,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }
  );
};

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface ChangePasswordResponse {
  message: string;
}

export const changeMyPassword = async (
  token: string,
  payload: ChangePasswordPayload
): Promise<ChangePasswordResponse> => {
  return apiRequest<ChangePasswordResponse>(
    `${API_BASE_URL}/users/me/password`,
    {
      method: 'PATCH',
      token,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }
  );
};