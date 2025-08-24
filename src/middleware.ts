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
]);

export default clerkMiddleware(async (auth, req) => {
  // DO NOT call currentUser() or anything async-heavy here. Edge only.
  const { userId } = await auth();
  const pathname = req.nextUrl.pathname;

  // If user is signed in and tries to access sign-in/up, redirect to dashboard
  if (userId && (pathname.startsWith("/sign-in") || pathname.startsWith("/sign-up"))) {
    const url = new URL("/dashboard", req.url);
    return Response.redirect(url);
  }

  // If user is signed in and tries to access auth routes, redirect to dashboard
  if (userId && pathname.startsWith("/auth")) {
    const url = new URL("/dashboard", req.url);
    return Response.redirect(url);
  }

  // If user is signed in and tries to access sso-callback, redirect to dashboard
  if (userId && pathname.startsWith("/sso-callback")) {
    const url = new URL("/dashboard", req.url);
    return Response.redirect(url);
  }

  // Protect all non-public routes
  if (!isPublicRoute(req)) {
    await auth.protect(); // throws 401 → framework handles redirect by Clerk
  }

  // Otherwise, let the request through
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
