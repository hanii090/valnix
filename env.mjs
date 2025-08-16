import { z } from 'zod'

// Split server vs client prefixed vars
const serverSchema = z.object({
  CLERK_SECRET_KEY: z.string().min(1),
  CLERK_WEBHOOK_SECRET: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  OPENROUTER_API_KEY: z.string().min(1),
  ADMIN_USER_ID: z.string().optional(),
  ADMIN_USER_IDS: z.string().optional(),
  NODE_ENV: z.enum(['development','production','test']).default('development')
})

const clientSchema = z.object({
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string().min(1),
  NEXT_PUBLIC_CLERK_SIGN_IN_URL: z.string().min(1),
  NEXT_PUBLIC_CLERK_SIGN_UP_URL: z.string().min(1),
  NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL: z.string().min(1),
  NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL: z.string().min(1),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.string().min(1),
  NEXT_PUBLIC_DEFAULT_CURRENCY: z.string().optional(),
  NEXT_PUBLIC_CLERK_PRO_PLAN_ID: z.string().optional(),
  NEXT_PUBLIC_CLERK_PLUS_PLAN_ID: z.string().optional(),
  NEXT_PUBLIC_CLERK_STARTER_PLAN_ID: z.string().optional()
})

function safeParseAll(raw) {
  const server = serverSchema.safeParse(raw)
  const client = clientSchema.safeParse(raw)
  if (!server.success || !client.success) {
    const serverErr = server.success ? null : server.error.flatten().fieldErrors
    const clientErr = client.success ? null : client.error.flatten().fieldErrors
    throw new Error('Invalid environment variables' + JSON.stringify({ serverErr, clientErr }, null, 2))
  }
  return { server: server.data, client: client.data }
}

export const env = safeParseAll(process.env)

// Helper booleans
export const isProd = () => env.server.NODE_ENV === 'production'
export const isDev = () => env.server.NODE_ENV === 'development'
