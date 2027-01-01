import { useMutation } from '@tanstack/react-query';
import { changeMyPassword } from '../api/userApi';
import { useAuth } from '../context/useAuth';

export const useChangePassword = () => {
  const { token } = useAuth();

  return useMutation({
    mutationFn: (payload: {
      currentPassword: string;
      newPassword: string;
    }) => {
      if (!token) {
        throw new Error('User is not authenticated');
      }

      return changeMyPassword(token, payload);
    },
  });
};