/**
 * Enhanced error handling and logging system
 */

export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public metadata?: Record<string, unknown>
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export class ValidationError extends AppError {
  constructor(message: string, field?: string) {
    super(message, 'VALIDATION_ERROR', 400, { field })
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(message, 'AUTHENTICATION_ERROR', 401)
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Access denied') {
    super(message, 'AUTHORIZATION_ERROR', 403)
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Resource not found') {
    super(message, 'NOT_FOUND', 404)
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Rate limit exceeded', retryAfter?: number) {
    super(message, 'RATE_LIMIT', 429, { retryAfter })
  }
}

export class ExternalServiceError extends AppError {
  constructor(service: string, message: string = 'External service error') {
    super(`${service}: ${message}`, 'EXTERNAL_SERVICE_ERROR', 502, { service })
  }
}

/**
 * Error logger with structured logging
 */
interface LogContext {
  userId?: string
  requestId?: string
  url?: string
  userAgent?: string
  ip?: string
  metadata?: Record<string, unknown>
  code?: string
  statusCode?: number
}

export class ErrorLogger {
  private static instance: ErrorLogger
  
  static getInstance(): ErrorLogger {
    if (!ErrorLogger.instance) {
      ErrorLogger.instance = new ErrorLogger()
    }
    return ErrorLogger.instance
  }

  log(error: Error | AppError, context: LogContext = {}) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: 'error',
      message: error.message,
      name: error.name,
      stack: error.stack,
      context,
      ...(error instanceof AppError && {
        code: error.code,
        statusCode: error.statusCode,
        metadata: error.metadata,
      }),
    }

    // In production, you might want to send this to an external service
    if (process.env.NODE_ENV === 'production') {
      // TODO: Send to logging service (e.g., Sentry, LogRocket, etc.)
      console.error('ERROR:', JSON.stringify(logEntry, null, 2))
    } else {
      console.error('ERROR:', logEntry)
    }

    // In severe cases, you might want to notify administrators
    if (error instanceof AppError && error.statusCode >= 500) {
      this.notifyAdministrators(logEntry)
    }
  }

  private notifyAdministrators(logEntry: unknown) {
    // TODO: Implement admin notification (email, Slack, etc.)
    console.log('CRITICAL ERROR - Admin notification:', logEntry)
  }
}

/**
 * API Response helpers
 */
import { NextResponse } from 'next/server'

export function createErrorResponse(error: Error | AppError, context?: LogContext) {
  // Log the error
  ErrorLogger.getInstance().log(error, context)

  // Create appropriate response
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: error.message,
        code: error.code,
        ...(error.metadata && { metadata: error.metadata }),
      },
      { status: error.statusCode }
    )
  }

  // Generic error response
  return NextResponse.json(
    {
      error: process.env.NODE_ENV === 'development' 
        ? error.message 
        : 'Internal server error',
      code: 'INTERNAL_ERROR',
    },
    { status: 500 }
  )
}

export function createSuccessResponse<T>(data: T, metadata?: Record<string, unknown>) {
  return NextResponse.json({
    success: true,
    data,
    ...(metadata && { metadata }),
  })
}

/**
 * Async error wrapper for API routes
 */
export function withErrorHandling<T extends unknown[], R>(
  handler: (...args: T) => Promise<R>
) {
  return async (...args: T): Promise<R> => {
    try {
      return await handler(...args)
    } catch (error) {
      if (error instanceof AppError) {
        throw error
      }
      throw new AppError(
        error instanceof Error ? error.message : 'Unknown error',
        'INTERNAL_ERROR',
        500
      )
    }
  }
}

/**
 * Database error handler
 */
export function handleDatabaseError(error: unknown): AppError {
  // Handle common database errors
  if (typeof error === 'object' && error !== null) {
    const dbError = error as { code?: string; message?: string }
    
    switch (dbError.code) {
      case '23505': // Unique violation
        return new ValidationError('This record already exists')
      case '23503': // Foreign key violation
        return new ValidationError('Referenced record does not exist')
      case '23514': // Check violation
        return new ValidationError('Invalid data provided')
      case 'PGRST116': // Row Level Security
        return new AuthorizationError('Access denied to this resource')
      default:
        return new AppError(
          dbError.message || 'Database operation failed',
          'DATABASE_ERROR',
          500
        )
    }
  }

  return new AppError('Database operation failed', 'DATABASE_ERROR', 500)
}

/**
 * Request validation helpers
 */
export function validateRequiredFields<T extends Record<string, unknown>>(
  data: T,
  requiredFields: (keyof T)[]
): void {
  const missingFields = requiredFields.filter(field => 
    data[field] === undefined || data[field] === null || data[field] === ''
  )

  if (missingFields.length > 0) {
    throw new ValidationError(
      `Missing required fields: ${missingFields.join(', ')}`,
      missingFields[0] as string
    )
  }
}

export function validateStringLength(
  value: string,
  field: string,
  min?: number,
  max?: number
): void {
  if (min !== undefined && value.length < min) {
    throw new ValidationError(`${field} must be at least ${min} characters long`, field)
  }
  if (max !== undefined && value.length > max) {
    throw new ValidationError(`${field} must be no more than ${max} characters long`, field)
  }
}

export function validateEmail(email: string): void {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    throw new ValidationError('Invalid email format', 'email')
  }
}

export function validateUrl(url: string, field: string = 'url'): void {
  try {
    new URL(url)
  } catch {
    throw new ValidationError(`Invalid ${field} format`, field)
  }
}
