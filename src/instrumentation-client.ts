// Client-side global error listeners to help catch and log unexpected runtime issues
// without triggering opaque "Application error" messages.
if (typeof window !== 'undefined') {
  window.addEventListener('error', (e) => {
    if (process.env.NODE_ENV !== 'production') {
      console.error('[GlobalErrorListener]', e.error || e.message)
    }
    // Check for Supabase configuration errors and provide helpful guidance
    if (e.error?.message?.includes('supabaseKey is required') || 
        e.error?.message?.includes('Supabase configuration is missing')) {
      console.error('❌ Supabase Configuration Error: Please ensure your environment variables are properly set:')
      console.error('  - NEXT_PUBLIC_SUPABASE_URL')
      console.error('  - NEXT_PUBLIC_SUPABASE_ANON_KEY')
    }
  })
  window.addEventListener('unhandledrejection', (e) => {
    if (process.env.NODE_ENV !== 'production') {
      console.error('[GlobalPromiseRejection]', e.reason)
    }
    // Check for Supabase configuration errors in promise rejections
    if (e.reason?.message?.includes('supabaseKey is required') || 
        e.reason?.message?.includes('Supabase configuration is missing')) {
      console.error('❌ Supabase Configuration Error: Please ensure your environment variables are properly set:')
      console.error('  - NEXT_PUBLIC_SUPABASE_URL')
      console.error('  - NEXT_PUBLIC_SUPABASE_ANON_KEY')
    }
  })
}
// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

// Initialize Sentry only in the browser to avoid calling unsupported client-only APIs in RSC phase.
if (typeof window !== 'undefined') {
  Sentry.init({
    dsn: "https://662a7af2f45b8ac627c9db89d0ce2af6@o4509671340507136.ingest.us.sentry.io/4509846023045120",
    tracesSampleRate: 1,
    enableLogs: process.env.NODE_ENV !== 'production',
    debug: false,
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;