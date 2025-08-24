/**
 * Environment variable validation and configuration
 * Ensures all required environment variables are present at runtime
 */

interface EnvironmentVariables {
  // Clerk Auth
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: string
  CLERK_SECRET_KEY: string
  CLERK_WEBHOOK_SECRET: string
  
  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: string
  NEXT_PUBLIC_SUPABASE_ANON_KEY: string
  SUPABASE_SERVICE_ROLE_KEY: string
  
  // OpenRouter AI
  OPENROUTER_API_KEY: string
  
  // Stripe
  STRIPE_SECRET_KEY: string
  STRIPE_WEBHOOK_SECRET: string
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: string
  
  // App
  NEXT_PUBLIC_APP_URL: string
  NEXT_PUBLIC_DEFAULT_CURRENCY?: string
  
  // Optional
  ADMIN_USER_ID?: string
  NODE_ENV: string
}

function validateEnvVar(name: string, value: string | undefined, required = true): string {
  if (required && (!value || value.includes('replace_me'))) {
    throw new Error(`Missing or invalid environment variable: ${name}. Please set a valid value.`)
  }
  return value || ''
}

function validateEnvironment(): EnvironmentVariables {
  return {
    // Clerk Auth
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: validateEnvVar('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY', process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY),
    CLERK_SECRET_KEY: validateEnvVar('CLERK_SECRET_KEY', process.env.CLERK_SECRET_KEY),
    CLERK_WEBHOOK_SECRET: validateEnvVar('CLERK_WEBHOOK_SECRET', process.env.CLERK_WEBHOOK_SECRET),
    
    // Supabase
    NEXT_PUBLIC_SUPABASE_URL: validateEnvVar('NEXT_PUBLIC_SUPABASE_URL', process.env.NEXT_PUBLIC_SUPABASE_URL),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: validateEnvVar('NEXT_PUBLIC_SUPABASE_ANON_KEY', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    SUPABASE_SERVICE_ROLE_KEY: validateEnvVar('SUPABASE_SERVICE_ROLE_KEY', process.env.SUPABASE_SERVICE_ROLE_KEY),
    
    // OpenRouter AI
    OPENROUTER_API_KEY: validateEnvVar('OPENROUTER_API_KEY', process.env.OPENROUTER_API_KEY),
    
    // Stripe
    STRIPE_SECRET_KEY: validateEnvVar('STRIPE_SECRET_KEY', process.env.STRIPE_SECRET_KEY),
    STRIPE_WEBHOOK_SECRET: validateEnvVar('STRIPE_WEBHOOK_SECRET', process.env.STRIPE_WEBHOOK_SECRET),
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: validateEnvVar('NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY', process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY),
    
    // App
    NEXT_PUBLIC_APP_URL: validateEnvVar('NEXT_PUBLIC_APP_URL', process.env.NEXT_PUBLIC_APP_URL),
    NEXT_PUBLIC_DEFAULT_CURRENCY: validateEnvVar('NEXT_PUBLIC_DEFAULT_CURRENCY', process.env.NEXT_PUBLIC_DEFAULT_CURRENCY, false),
    
    // Optional
    ADMIN_USER_ID: validateEnvVar('ADMIN_USER_ID', process.env.ADMIN_USER_ID, false),
    NODE_ENV: process.env.NODE_ENV || 'development',
  }
}

// Validate environment on module load
let env: EnvironmentVariables
try {
  env = validateEnvironment()
} catch (error) {
  console.error('Environment validation failed:', error)
  if (process.env.NODE_ENV === 'production') {
    process.exit(1)
  }
  // In development, continue with partial env
  env = {} as EnvironmentVariables
}

export { env }
export type { EnvironmentVariables }

/**
 * Runtime environment check
 */
export function isProduction(): boolean {
  return env.NODE_ENV === 'production'
}

export function isDevelopment(): boolean {
  return env.NODE_ENV === 'development'
}

/**
 * Check if all required environment variables are available
 */
export function isEnvironmentValid(): boolean {
  try {
    validateEnvironment()
    return true
  } catch {
    return false
  }
}
