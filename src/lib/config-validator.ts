/**
 * Configuration Validator
 * Provides runtime validation and health checks for the application configuration
 */

interface ConfigStatus {
  isValid: boolean
  errors: string[]
  warnings: string[]
}

interface ServiceStatus {
  name: string
  status: 'healthy' | 'degraded' | 'down'
  message: string
}

export class ConfigValidator {
  private static instance: ConfigValidator
  
  static getInstance(): ConfigValidator {
    if (!ConfigValidator.instance) {
      ConfigValidator.instance = new ConfigValidator()
    }
    return ConfigValidator.instance
  }

  /**
   * Validate all application configuration
   */
  validateAll(): ConfigStatus {
    const errors: string[] = []
    const warnings: string[] = []

    // Check required environment variables
    const requiredEnvVars = [
      'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
      'CLERK_SECRET_KEY',
      'NEXT_PUBLIC_SUPABASE_URL',
      'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      'SUPABASE_SERVICE_ROLE_KEY',
      'OPENROUTER_API_KEY',
      'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY',
      'STRIPE_SECRET_KEY',
      'STRIPE_WEBHOOK_SECRET',
      'NEXT_PUBLIC_APP_URL'
    ]

    for (const envVar of requiredEnvVars) {
      const value = process.env[envVar]
      if (!value) {
        errors.push(`Missing required environment variable: ${envVar}`)
      } else if (value.includes('replace_me') || value.includes('your_') || value.includes('replace')) {
        warnings.push(`Environment variable ${envVar} appears to contain placeholder value`)
      }
    }

    // Check optional but important env vars
    const optionalEnvVars = [
      'STRIPE_STARTER_MONTHLY_PRICE_ID',
      'STRIPE_STARTER_YEARLY_PRICE_ID',
      'STRIPE_PRO_MONTHLY_PRICE_ID',
      'STRIPE_PRO_YEARLY_PRICE_ID',
      // Legacy keys to detect and help migrate
      'STRIPE_PREMIUM_MONTHLY_PRICE_ID',
      'STRIPE_PREMIUM_YEARLY_PRICE_ID',
      'ADMIN_USER_ID'
    ]

    for (const envVar of optionalEnvVars) {
      const value = process.env[envVar]
      if (!value || value.includes('replace_me') || value.includes('your_')) {
        warnings.push(`${envVar} not properly configured - related functionality may be limited`)
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    }
  }

  /**
   * Check service health
   */
  async checkServiceHealth(): Promise<ServiceStatus[]> {
    const services: ServiceStatus[] = []

    // Check Stripe
    try {
      const stripeHealthy = process.env.STRIPE_SECRET_KEY && 
                           !process.env.STRIPE_SECRET_KEY.includes('replace_me')
      services.push({
        name: 'Stripe',
        status: stripeHealthy ? 'healthy' : 'degraded',
        message: stripeHealthy ? 'Configured correctly' : 'Billing functionality limited - check Stripe configuration'
      })
    } catch {
      services.push({
        name: 'Stripe',
        status: 'down',
        message: 'Stripe configuration invalid'
      })
    }

    // Check Clerk Auth
    try {
      const clerkHealthy = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && 
                          process.env.CLERK_SECRET_KEY &&
                          !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.includes('replace_me')
      services.push({
        name: 'Clerk Auth',
        status: clerkHealthy ? 'healthy' : 'down',
        message: clerkHealthy ? 'Authentication configured correctly' : 'Authentication not configured'
      })
    } catch {
      services.push({
        name: 'Clerk Auth',
        status: 'down',
        message: 'Authentication configuration invalid'
      })
    }

    // Check Supabase
    try {
      const supabaseHealthy = process.env.NEXT_PUBLIC_SUPABASE_URL && 
                             process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
                             process.env.SUPABASE_SERVICE_ROLE_KEY
      services.push({
        name: 'Supabase Database',
        status: supabaseHealthy ? 'healthy' : 'down',
        message: supabaseHealthy ? 'Database configured correctly' : 'Database not configured'
      })
    } catch {
      services.push({
        name: 'Supabase Database',
        status: 'down',
        message: 'Database configuration invalid'
      })
    }

    // Check OpenRouter AI
    try {
      const openrouterHealthy = process.env.OPENROUTER_API_KEY && 
                               !process.env.OPENROUTER_API_KEY.includes('replace_me')
      services.push({
        name: 'OpenRouter AI',
        status: openrouterHealthy ? 'healthy' : 'down',
        message: openrouterHealthy ? 'AI service configured correctly' : 'AI generation will not work'
      })
    } catch {
      services.push({
        name: 'OpenRouter AI',
        status: 'down',
        message: 'AI service configuration invalid'
      })
    }

    return services
  }

  /**
   * Generate configuration report for admin
   */
  async generateReport(): Promise<{
    configStatus: ConfigStatus
    serviceHealth: ServiceStatus[]
    recommendations: string[]
  }> {
    const configStatus = this.validateAll()
    const serviceHealth = await this.checkServiceHealth()
    const recommendations: string[] = []

    // Generate recommendations based on issues
    if (configStatus.errors.length > 0) {
      recommendations.push('Fix critical configuration errors before deploying to production')
    }

    if (configStatus.warnings.some(w => w.includes('STRIPE'))) {
      recommendations.push('Configure Stripe price IDs to enable billing functionality')
    }

    if (configStatus.warnings.some(w => w.includes('ADMIN_USER_ID'))) {
      recommendations.push('Set ADMIN_USER_ID to enable admin dashboard access')
    }

    if (serviceHealth.some(s => s.status === 'down')) {
      recommendations.push('Address service configuration issues to ensure full functionality')
    }

    return {
      configStatus,
      serviceHealth,
      recommendations
    }
  }
}

// Export convenience function
export const validateConfig = () => ConfigValidator.getInstance().validateAll()
export const checkServiceHealth = () => ConfigValidator.getInstance().checkServiceHealth()
