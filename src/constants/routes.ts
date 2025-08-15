// Centralized route constants for public vs private access and navigation
export const PUBLIC_ROUTES = [
  '/',
  '/pricing',
  '/plans',
  '/blog',
  '/legal',
] as const;

export const PUBLIC_ROUTE_PREFIXES = [
  '/plans/',
  '/blog/',
  '/legal/',
] as const;

export const PRIVATE_ROUTES = [
  '/dashboard',
  '/account',
  '/tools',
] as const;

export const TOOL_ROUTE_PREFIX = '/tools/';

export type PublicRoute = typeof PUBLIC_ROUTES[number];
export type PrivateRoute = typeof PRIVATE_ROUTES[number];

export function isPublicPath(pathname: string) {
  if (PUBLIC_ROUTES.includes(pathname as PublicRoute)) return true;
  return PUBLIC_ROUTE_PREFIXES.some(p => pathname.startsWith(p));
}

export function isPrivatePath(pathname: string) {
  if (PRIVATE_ROUTES.includes(pathname as PrivateRoute)) return true;
  return pathname.startsWith(TOOL_ROUTE_PREFIX);
}
