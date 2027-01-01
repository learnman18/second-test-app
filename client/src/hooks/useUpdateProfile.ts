import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateMyProfile } from '../api/userApi';
import { useAuth } from '../context/useAuth';
import type { UpdateProfileResponse } from '../api/userApi';

export const useUpdateProfile = () => {
  const { token, userId } = useAuth();
  const queryClient = useQueryClient();

  //Unlike useQuery(), which fetches data, useMutation() performs operations that change data on the server.
  return useMutation({
    mutationFn: (payload: { user_name: string; user_email: string; }) => {
      if (!token || !userId) {
        throw new Error('User is not authenticated');
      }
      return updateMyProfile(token, payload);
    },

    onSuccess: (response) => {
      queryClient.setQueryData(['userProfile', userId],
        (oldData: UpdateProfileResponse | undefined) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            ...response.user,
          };
        }
      );
    },
  });
};