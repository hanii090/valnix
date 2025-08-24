export const DEFAULT_AFTER_LOGIN = "/dashboard";

export function safeRedirect(raw?: string | null): string {
  if (!raw) return DEFAULT_AFTER_LOGIN;

  try {
    const decoded = decodeURIComponent(raw);

    // Block external links
    if (decoded.startsWith("http://") || decoded.startsWith("https://")) {
      return DEFAULT_AFTER_LOGIN;
    }

    // Must start with "/"
    if (!decoded.startsWith("/")) return DEFAULT_AFTER_LOGIN;

    // Prevent loops into auth pages
    if (decoded.startsWith("/auth")) return DEFAULT_AFTER_LOGIN;

    return decoded;
  } catch {
    return DEFAULT_AFTER_LOGIN;
  }
}