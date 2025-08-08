// Legacy hook placeholder. Clerk is used for auth; this hook is deprecated.
export function useAuth() {
  return {
    user: null,
    loading: false,
    error: null,
    signIn: async () => false,
    signUp: async () => false,
    signOut: async () => undefined,
    isAuthenticated: false,
  }
}
