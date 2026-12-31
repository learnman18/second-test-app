
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadProfileImage } from '../api/userApi';
import { useAuth } from '../context/useAuth';

export const useUploadProfileImage = () => {
  const { token, userId } = useAuth();
  const queryClient = useQueryClient();
  //Why useMutation - Uploading an image changes server data, so this is a mutation rather than a query.
  return useMutation({
    mutationFn: (image: File) => {
      if (!token || !userId) {
        throw new Error('User is not authenticated');
      }

      return uploadProfileImage(userId, token, image);
    },

    onSuccess: (response) => {
      //Why setQueryData? - After a successful upload, we immediately update the cached profile with the new image URL.
      queryClient.setQueryData(
        ['userProfile', userId],
        (oldData: typeof response.user | undefined) => {
          if (!oldData) return response.user;

          return {
            ...oldData,
            ...response.user,
            profileImageUrl: response.preSignedUrl,
          };
        }
      );
    },
  });
};
