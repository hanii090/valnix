import { useState, useCallback } from 'react';
import { AuthService, AuthError } from '@/services/auth/auth-service';
import { User } from '@/lib/types/auth';

export function useAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AuthError | null>(null);
  const [user, setUser] = useState<User | null>(AuthService.getInstance().getCurrentUser());

  const signIn = useCallback(async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      const { user, error } = await AuthService.getInstance().signIn(email, password);
      
      if (error) {
        setError(error);
        return false;
      }

      setUser(user);
      return true;
    } catch (err) {
      setError({
        code: 'UNEXPECTED_ERROR',
        message: err instanceof Error ? err.message : 'An unexpected error occurred',
      });
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      const { user, error } = await AuthService.getInstance().signUp(email, password);
      
      if (error) {
        setError(error);
        return false;
      }

      setUser(user);
      return true;
    } catch (err) {
      setError({
        code: 'UNEXPECTED_ERROR',
        message: err instanceof Error ? err.message : 'An unexpected error occurred',
      });
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      await AuthService.getInstance().signOut();
      setUser(null);
    } catch (err) {
      setError({
        code: 'SIGN_OUT_ERROR',
        message: err instanceof Error ? err.message : 'Failed to sign out',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    user,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    isAuthenticated: !!user,
  };
}
