// Client-side global error listeners to help catch and log unexpected runtime issues
// without triggering opaque "Application error" messages.
if (typeof window !== 'undefined') {
  window.addEventListener('error', (e) => {
    if (process.env.NODE_ENV !== 'production') {
      console.error('[GlobalErrorListener]', e.error || e.message)
    }
  })
  window.addEventListener('unhandledrejection', (e) => {
    if (process.env.NODE_ENV !== 'production') {
      console.error('[GlobalPromiseRejection]', e.reason)
    }
  })
}
// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: "https://662a7af2f45b8ac627c9db89d0ce2af6@o4509671340507136.ingest.us.sentry.io/4509846023045120",

  // Add optional integrations for additional features
  integrations: [
    Sentry.replayIntegration(),
  ],

  // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
  tracesSampleRate: 1,
  // Enable logs to be sent to Sentry
  enableLogs: true,

  // Define how likely Replay events are sampled.
  // This sets the sample rate to be 10%. You may want this to be 100% while
  // in development and sample at a lower rate in production
  replaysSessionSampleRate: 0.1,

  // Define how likely Replay events are sampled when an error occurs.
  replaysOnErrorSampleRate: 1.0,

  // Setting this option to true will print useful information to the console while you're setting up Sentry.
  debug: false,
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;