import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

/**
 * Public routes are accessible without auth and won't trigger protect().
 * Auth pages are also public but signed-in users will be bounced to /dashboard.
 */
const isPublicRoute = createRouteMatcher([
  "/",             // landing
  "/pricing",      // pricing
  "/about",        // about
  "/blog(.*)",     // blog
  "/contact",      // contact
  "/terms",        // terms
  "/privacy",      // privacy
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/sso-callback(.*)",
  "/api/webhooks(/.*)?", // webhooks must stay public
  "/api/health(.*)",     // health checks
  "/api/pricing(.*)",    // pricing API
  "/api/stripe(/.*)?",   // Stripe webhooks and checkout
]);

/**
 * Routes that require authentication but don't need special handling
 */
const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/account(.*)",
  "/tools(.*)",
  "/plans(.*)",
  "/support(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  // DO NOT call currentUser() or anything async-heavy here. Edge only.
  const { userId } = await auth();
  const pathname = req.nextUrl.pathname;

  // Debug logging (only in development)
  if (process.env.NODE_ENV === 'development') {
    console.log(`[Middleware] ${req.method} ${pathname} - User: ${userId ? 'Authenticated' : 'Unauthenticated'}`);
  }

  // If user is signed in and tries to access sign-in/up, redirect to dashboard
  if (userId && (pathname.startsWith("/sign-in") || pathname.startsWith("/sign-up"))) {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Middleware] Redirecting authenticated user from ${pathname} to /dashboard`);
    }
    const url = new URL("/dashboard", req.url);
    return Response.redirect(url);
  }

  // If user is signed in and tries to access auth routes, redirect to dashboard
  if (userId && pathname.startsWith("/auth")) {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Middleware] Redirecting authenticated user from ${pathname} to /dashboard`);
    }
    const url = new URL("/dashboard", req.url);
    return Response.redirect(url);
  }

  // If user is signed in and tries to access sso-callback, redirect to dashboard
  if (userId && pathname.startsWith("/sso-callback")) {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Middleware] Redirecting authenticated user from ${pathname} to /dashboard`);
    }
    const url = new URL("/dashboard", req.url);
    return Response.redirect(url);
  }

  // Protect all non-public routes
  if (!isPublicRoute(req)) {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Middleware] Protecting route: ${pathname}`);
    }
    
    try {
      await auth.protect(); // throws 401 → framework handles redirect by Clerk
      if (process.env.NODE_ENV === 'development') {
        console.log(`[Middleware] Route protected successfully: ${pathname}`);
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.log(`[Middleware] Protection failed for ${pathname}:`, error);
      }
      
      // If protection fails, redirect to sign-in with return URL
      const signInUrl = new URL("/sign-in", req.url);
      signInUrl.searchParams.set("redirect_url", req.url);
      return Response.redirect(signInUrl);
    }
  } else {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Middleware] Public route accessed: ${pathname}`);
    }
  }

  // Otherwise, let the request through
  if (process.env.NODE_ENV === 'development') {
    console.log(`[Middleware] Request allowed through: ${pathname}`);
  }
});

// IMPORTANT: Narrow matcher to avoid static files and Next internals.
// Avoid capturing all routes blindly.
export const config = {
  matcher: [
    // Match all request paths except for the ones starting with:
    // - _next (static files)
    // - static files with extensions
    // - favicon and images
    "/((?!.+\\.(?:png|jpg|jpeg|gif|webp|ico|svg|css|js|map|txt)$|_next/|favicon.ico).*)",
    "/", // include root explicitly
  ],
};
