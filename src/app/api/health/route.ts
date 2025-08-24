import { NextResponse } from 'next/server'

export async function GET() {
  const healthcheck = {
    uptime: process.uptime(),
    message: 'OK',
    timestamp: Date.now(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.npm_package_version || '1.0.0',
    checks: {
      database: 'OK', // You can add actual DB checks here
      redis: 'OK',    // You can add actual Redis checks here
      external: 'OK'  // You can add external service checks here
    }
  }
  
  try {
    return NextResponse.json(healthcheck)
  } catch (error) {
    healthcheck.message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(healthcheck, { status: 503 })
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
