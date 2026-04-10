import { authService } from '../services/authService';
import type { AuthUser } from '../types/User';

interface UseAuthResult {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AuthUser | null;
}

/** Reads auth from localStorage each render so login updates immediately. */
export const useAuth = (): UseAuthResult => {
  const token = authService.getToken();
  const user = authService.getStoredUser();
  return {
    isAuthenticated: !!token,
    isLoading: false,
    user,
  };
};
