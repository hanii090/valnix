export interface User {
  id: string;
  email: string;
  name?: string | null;
  avatarUrl?: string | null;
}

export interface AuthError {
  code: string;
  message: string;
}

export interface AuthResponse {
  user: User | null;
  error: AuthError | null;
}

export class AuthService {
  private static instance: AuthService;
  private currentUser: User | null = null;

  private constructor() {}

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  async signIn(email: string, password: string): Promise<AuthResponse> {
    try {
  // TODO: Integrate with Clerk's signIn if this client service is kept.
  // Prefer using @clerk/nextjs directly in components and server routes.
      const response = await fetch('/api/auth/sign-in', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      this.currentUser = data.user;
      return { user: data.user, error: null };
    } catch (error) {
      return {
        user: null,
        error: {
          code: 'AUTH_ERROR',
          message: error instanceof Error ? error.message : 'Authentication failed',
        },
      };
    }
  }

  async signUp(email: string, password: string): Promise<AuthResponse> {
    try {
  // TODO: Integrate with Clerk's signUp if this client service is kept.
  // Prefer using @clerk/nextjs directly in components and server routes.
      const response = await fetch('/api/auth/sign-up', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      this.currentUser = data.user;
      return { user: data.user, error: null };
    } catch (error) {
      return {
        user: null,
        error: {
          code: 'AUTH_ERROR',
          message: error instanceof Error ? error.message : 'Registration failed',
        },
      };
    }
  }

  async signOut(): Promise<void> {
    // Here we'll integrate with Clerk's signOut
    await fetch('/api/auth/sign-out', { method: 'POST' });
    this.currentUser = null;
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  isAuthenticated(): boolean {
    return this.currentUser !== null;
  }
}
