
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
  profile_image_url: string | null;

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
