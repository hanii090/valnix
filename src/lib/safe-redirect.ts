/**
 * Utility functions to safely handle redirect URLs and prevent infinite loops
 */

/**
 * Server-side helper to safely determine redirect URL and prevent infinite loops
 */
export function getSafeRedirectUrl(returnTo?: string): string | null {
  if (!returnTo) return null;
  
  try {
    // If the returnTo URL is the same as the current auth path, ignore it
    if (returnTo.startsWith('/auth/sign-in') || returnTo.startsWith('/auth/sign-up')) {
      return null;
    }
    
    // If the returnTo URL is the same as the current path, ignore it
    if (returnTo === '/auth') {
      return null;
    }
    
    // Ensure the URL is valid and doesn't create loops
    const url = new URL(returnTo, 'http://localhost'); // Use dummy base for validation
    if (url.pathname.startsWith('/auth/')) {
      return null;
    }
    
    return returnTo;
  } catch {
    // If URL parsing fails, ignore the redirect
    return null;
  }
}

/**
 * Client-side helper to safely determine redirect URL and prevent infinite loops
 */
export function getSafeClientRedirectUrl(url: string | null, fallback: string = "/dashboard"): string {
  if (!url) return fallback;
  
  try {
    // If the redirect URL would create a loop back to auth pages, fallback to dashboard
    if (url.includes("/auth/sign-in") || url.includes("/auth/sign-up") || url.includes("/auth")) {
      return fallback;
    }
    
    // Ensure the URL is valid and doesn't create loops
    const parsed = new URL(url, window.location.origin);
    if (parsed.pathname.startsWith("/auth/")) {
      return fallback;
    }
    
    return url;
  } catch {
    // If URL parsing fails, fallback to dashboard
    return fallback;
  }
}

/**
 * Check if a path would create a redirect loop
 */
export function wouldCreateRedirectLoop(path: string): boolean {
  return path.startsWith('/auth/') || 
         path.startsWith('/sign-in') || 
         path.startsWith('/sign-up') ||
         path === '/auth';
}

/**
 * Get a safe redirect URL for auth pages
 */
export function getSafeAuthRedirectUrl(currentPath: string, targetPath?: string): string {
  // If we're already on an auth page, redirect to dashboard instead
  if (wouldCreateRedirectLoop(currentPath)) {
    return '/dashboard';
  }
  
  // If target path would create a loop, use dashboard
  if (targetPath && wouldCreateRedirectLoop(targetPath)) {
    return '/dashboard';
  }
  
  // Safe to use target path or current path
  return targetPath || currentPath;
}