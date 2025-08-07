import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { stripe } from '@/lib/stripe'
import { ConfigValidator } from '@/lib/config-validator'

interface HealthCheckResult {
  status: 'healthy' | 'degraded' | 'unhealthy'
  timestamp: string
  version: string
  services: {
    database: 'up' | 'down'
    auth: 'up' | 'down' 
    payments: 'up' | 'down'
    ai: 'up' | 'down'
  }
  config: {
    isValid: boolean
    criticalErrors: number
    warnings: number
  }
  uptime: number
}

const startTime = Date.now()

export async function GET() {
  try {
    const configValidator = ConfigValidator.getInstance()
    const configStatus = configValidator.validateAll()
    
    // Check services
    const services = {
      database: 'down' as 'up' | 'down',
      auth: 'down' as 'up' | 'down',
      payments: 'down' as 'up' | 'down',
      ai: 'down' as 'up' | 'down'
    }

    // Database check
    try {
      const { error } = await supabase.from('subscription').select('count').limit(1)
      services.database = error ? 'down' : 'up'
    } catch {
      services.database = 'down'
    }

    // Auth check (Clerk)
    try {
      services.auth = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? 'up' : 'down'
    } catch {
      services.auth = 'down'
    }

    // Payments check (Stripe)
    try {
      if (process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY.includes('replace_me')) {
        // Try a simple Stripe API call
        await stripe.prices.list({ limit: 1 })
        services.payments = 'up'
      }
    } catch {
      services.payments = 'down'
    }

    // AI check (OpenRouter)
    services.ai = process.env.OPENROUTER_API_KEY && !process.env.OPENROUTER_API_KEY.includes('replace_me') ? 'up' : 'down'

    // Determine overall status
    const servicesDown = Object.values(services).filter(status => status === 'down').length
    const hasCriticalErrors = configStatus.errors.length > 0
    
    let overallStatus: 'healthy' | 'degraded' | 'unhealthy'
    if (hasCriticalErrors || servicesDown >= 2) {
      overallStatus = 'unhealthy'
    } else if (servicesDown > 0 || configStatus.warnings.length > 0) {
      overallStatus = 'degraded'
    } else {
      overallStatus = 'healthy'
    }

    const result: HealthCheckResult = {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '0.1.0',
      services,
      config: {
        isValid: configStatus.isValid,
        criticalErrors: configStatus.errors.length,
        warnings: configStatus.warnings.length
      },
      uptime: Math.floor((Date.now() - startTime) / 1000)
    }

    // Return appropriate HTTP status
    const httpStatus = overallStatus === 'healthy' ? 200 : overallStatus === 'degraded' ? 200 : 503

    return NextResponse.json(result, { status: httpStatus })

  } catch (error) {
    console.error('Health check failed:', error)
    
    return NextResponse.json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Health check failed',
      uptime: Math.floor((Date.now() - startTime) / 1000)
    }, { status: 503 })
  }
}

// Support HEAD requests for simple uptime checks
export async function HEAD() {
  try {
    return new Response(null, { status: 200 })
  } catch {
    return new Response(null, { status: 503 })
  }
}
