'use client'

import React, { Component, ErrorInfo, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { AlertTriangle, RefreshCw, Home, Bug } from 'lucide-react'
import { getSafeAuthRedirectUrl } from '@/lib/safe-redirect';

interface Props {
  children: ReactNode
  fallback?: ReactNode
  onError?: (error: Error, errorInfo: ErrorInfo) => void
}

interface State {
  hasError: boolean
  error?: Error | undefined
  errorInfo?: ErrorInfo | undefined
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
    
    // Get more context about the error
    const errorDetails = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      name: error.name,
      time: new Date().toISOString(),
      url: typeof window !== 'undefined' ? window.location.href : '',
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    }
    
  // Preserve the error state so fallback renders; do NOT reset to non-error here.
  // (Previous logic cleared the error immediately, preventing fallback UI and letting Next show a generic page.)
  this.setState({ hasError: true, error, errorInfo })

    // Check for auth-related errors
    const isAuthError = 
      error.message.includes('authentication') || 
      error.message.includes('unauthorized') || 
      error.message.includes('sign in') ||
      error.message.includes('auth') ||
      error.stack?.includes('clerk') ||
      errorInfo.componentStack?.includes('auth')
    
    // Auto redirect if it's an auth error
    if (isAuthError && typeof window !== 'undefined') {
      console.log('Auth error detected, will redirect to login in 3 seconds...')
      setTimeout(() => {
        // Prevent redirect loops by checking if current path would create a loop
        const currentPath = window.location.pathname;
        const safeRedirectUrl = getSafeAuthRedirectUrl(currentPath);
        
        if (safeRedirectUrl === '/dashboard') {
          // If we're already on an auth page, redirect to dashboard instead
          window.location.href = '/dashboard';
        } else {
          // Safe redirect with current path as redirect_url
          window.location.href = `/auth/sign-in?redirect_url=${encodeURIComponent(safeRedirectUrl)}`
        }
      }, 3000)
    }

    // Call optional error callback
    this.props.onError?.(error, errorInfo)

    // In production, you might want to log this to an error reporting service
    if (process.env.NODE_ENV === 'production') {
      try {
        // Log error to console in structured format
        console.error('VALNIX ERROR:', JSON.stringify(errorDetails))
        
        // Optional: Send to error reporting service if implemented
        // sendErrorToReportingService(errorDetails)
      } catch (loggingError) {
        console.error('Error while logging error:', loggingError)
      }
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false })
  }

  private handleReload = () => {
    window.location.reload()
  }

  private handleHome = () => {
    window.location.href = '/'
  }

  public render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback
      }

      // Check for specific error types to provide better guidance
      const isAuthError = this.state.error?.message?.includes('authentication') || 
                          this.state.error?.message?.includes('unauthorized') || 
                          this.state.error?.message?.includes('sign in') ||
                          this.state.error?.stack?.includes('clerk') ||
                          this.state.errorInfo?.componentStack?.includes('auth');
      
      const isNetworkError = this.state.error?.message?.includes('network') || 
                            this.state.error?.message?.includes('fetch') ||
                            this.state.error?.message?.includes('timeout') ||
                            this.state.error?.message?.includes('connect');
                            
      const isTimeoutError = this.state.error?.message?.includes('timeout') ||
                            this.state.error?.message?.includes('timed out');
      
      let errorTitle = 'Something went wrong';
      let errorMessage = 'We\'re sorry! An unexpected error occurred. Please try refreshing the page or return to the homepage.';
      const errorIcon = <AlertTriangle size={32} className="text-red-600" />;
      let errorBgColor = 'bg-red-100';
      
      if (isAuthError) {
        errorTitle = 'Authentication Required';
        errorMessage = 'You need to sign in to access this page. Redirecting to login page...';
        errorBgColor = 'bg-amber-100';
      } else if (isNetworkError) {
        errorTitle = 'Network Connection Issue';
        errorMessage = 'There was a problem connecting to the server. Please check your internet connection and try again.';
        errorBgColor = 'bg-orange-100';
      } else if (isTimeoutError) {
        errorTitle = 'Request Timeout';
        errorMessage = 'The server is taking too long to respond. This could be due to high traffic or connectivity issues.';
        errorBgColor = 'bg-orange-100';
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4">
          <Card className="w-full max-w-md p-6 text-center">
            <div className="flex justify-center mb-4">
              <div className={`p-3 ${errorBgColor} rounded-full`}>
                {errorIcon}
              </div>
            </div>
            
            <h2 className="text-xl font-semibold text-foreground mb-2">
              {errorTitle}
            </h2>
            
            <p className="text-muted-foreground mb-6">
              {errorMessage}
            </p>

            {/* Error Details (Development Only) */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="text-left mb-6 p-3 bg-gray-50 rounded-lg text-xs">
                <summary className="font-medium cursor-pointer mb-2">
                  <Bug size={14} className="inline mr-1" />
                  Error Details (Dev Only)
                </summary>
                <div className="space-y-2">
                  <div>
                    <strong>Error:</strong> {this.state.error.message}
                  </div>
                  <div>
                    <strong>Error Name:</strong> {this.state.error.name}
                  </div>
                  <div>
                    <strong>Stack:</strong>
                    <pre className="mt-1 whitespace-pre-wrap text-xs overflow-auto max-h-32">
                      {this.state.error.stack}
                    </pre>
                  </div>
                  {this.state.errorInfo && (
                    <div>
                      <strong>Component Stack:</strong>
                      <pre className="mt-1 whitespace-pre-wrap text-xs overflow-auto max-h-32">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </div>
                  )}
                </div>
              </details>
            )}

            <div className="flex flex-col gap-3">
              <Button 
                onClick={this.handleReset} 
                className="w-full"
                variant="default"
              >
                <RefreshCw size={16} className="mr-2" />
                Try Again
              </Button>
              
              <div className="flex gap-2">
                <Button 
                  onClick={this.handleReload} 
                  variant="outline" 
                  className="flex-1"
                >
                  <RefreshCw size={14} className="mr-2" />
                  Refresh Page
                </Button>
                
                <Button 
                  onClick={this.handleHome} 
                  variant="outline" 
                  className="flex-1"
                >
                  <Home size={14} className="mr-2" />
                  Go Home
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )
    }

    return this.props.children
  }
}

// Hook version for functional components
export const useErrorHandler = () => {
  const handleError = (error: Error) => {
    console.error('Error caught by useErrorHandler:', error)
    
    // In production, send to error reporting service
    if (process.env.NODE_ENV === 'production') {
      // TODO: Send to error reporting service
    }
  }

  return { handleError }
}
