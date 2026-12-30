
import { useQuery } from '@tanstack/react-query';
import { getUserProfile } from '../api/userApi';
import { useAuth } from '../context/useAuth';

export const useUserProfile = () => {
  const { token, userId } = useAuth();

  return useQuery({
    queryKey: ['userProfile', userId],
    queryFn: () => {
      if (!token || !userId) {
        throw new Error('User is not authenticated');
      }
      return getUserProfile(userId, token);
    },
    // queryFn: () => getUserProfile(userId!, token!), //above line could be written as this line as well.
    enabled: Boolean(token) && Boolean(userId),
    // enabled: !!token && !!userId, //above line could be written as this line as well.
    staleTime: 5 * 60 * 1000,
  });
};

/*
//shorthand of the above code is:

export const useUserProfile = () => {
  const { token, userId } = useAuth();

  return useQuery({
    queryKey: ['userProfile', userId],
    queryFn: () => getUserProfile(userId!, token!),
    enabled: !!token && !!userId,
    staleTime: 5 * 60 * 1000,
  });
};
*/
