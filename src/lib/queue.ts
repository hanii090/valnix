/* eslint-disable @typescript-eslint/no-explicit-any */
interface QueuedRequest {
  id: string
  userId: string
  toolName: string
  userInput: string
  quality: string
  priority: number
  timestamp: number
  resolve: (value: any) => void
  reject: (error: any) => void
  retries: number
  maxRetries: number
}

interface QueueOptions {
  maxConcurrent?: number
  maxQueueSize?: number
  defaultTimeout?: number
  retryDelay?: number
}

class RequestQueue {
  private queue: QueuedRequest[] = []
  private processing = new Set<string>()
  private maxConcurrent: number
  private maxQueueSize: number
  private defaultTimeout: number
  private retryDelay: number

  constructor(options: QueueOptions = {}) {
    this.maxConcurrent = options.maxConcurrent || 5
    this.maxQueueSize = options.maxQueueSize || 100
    this.defaultTimeout = options.defaultTimeout || 30000 // 30 seconds
    this.retryDelay = options.retryDelay || 1000 // 1 second
  }

  async enqueue<T>(
    userId: string,
    toolName: string,
    userInput: string,
    quality: string,
    processor: () => Promise<T>,
    priority: number = 1
  ): Promise<T> {
    return new Promise((resolve, reject) => {
      const requestId = `${userId}_${toolName}_${Date.now()}_${Math.random()}`

      // Check queue size limit
      if (this.queue.length >= this.maxQueueSize) {
        reject(new Error('Queue is full. Please try again later.'))
        return
      }

      const request: QueuedRequest = {
        id: requestId,
        userId,
        toolName,
        userInput,
        quality,
        priority,
        timestamp: Date.now(),
        resolve,
        reject,
        retries: 0,
        maxRetries: 3
      }

      // Insert based on priority (higher priority first)
      const insertIndex = this.queue.findIndex(r => r.priority < priority)
      if (insertIndex === -1) {
        this.queue.push(request)
      } else {
        this.queue.splice(insertIndex, 0, request)
      }

      // Set timeout
      setTimeout(() => {
        this.removeFromQueue(requestId)
        reject(new Error('Request timeout'))
      }, this.defaultTimeout)

      // Try to process immediately
      this.processNext(processor)
    })
  }

  private async processNext<T>(processor: () => Promise<T>): Promise<void> {
    if (this.processing.size >= this.maxConcurrent || this.queue.length === 0) {
      return
    }

    const request = this.queue.shift()
    if (!request) return

    this.processing.add(request.id)

    try {
      const result = await processor()
      request.resolve(result)
    } catch (error) {
      if (request.retries < request.maxRetries) {
        request.retries++
        
        // Re-queue with delay
        setTimeout(() => {
          this.queue.unshift(request)
          this.processNext(processor)
        }, this.retryDelay * Math.pow(2, request.retries)) // Exponential backoff
      } else {
        request.reject(error)
      }
    } finally {
      this.processing.delete(request.id)
      
      // Process next in queue
      this.processNext(processor)
    }
  }

  private removeFromQueue(requestId: string): void {
    const index = this.queue.findIndex(r => r.id === requestId)
    if (index !== -1) {
      this.queue.splice(index, 1)
    }
  }

  getQueueStats(): {
    queueLength: number
    processing: number
    maxConcurrent: number
    avgWaitTime: number
  } {
    const now = Date.now()
    const avgWaitTime = this.queue.length > 0
      ? this.queue.reduce((sum, r) => sum + (now - r.timestamp), 0) / this.queue.length
      : 0

    return {
      queueLength: this.queue.length,
      processing: this.processing.size,
      maxConcurrent: this.maxConcurrent,
      avgWaitTime
    }
  }

  getUserPosition(userId: string): number {
    return this.queue.findIndex(r => r.userId === userId) + 1
  }

  cancelUserRequests(userId: string): number {
    const initialLength = this.queue.length
    this.queue = this.queue.filter(r => {
      if (r.userId === userId) {
        r.reject(new Error('Request cancelled'))
        return false
      }
      return true
    })
    return initialLength - this.queue.length
  }
}

// Global queue instance
export const requestQueue = new RequestQueue({
  maxConcurrent: 3, // Process 3 requests simultaneously
  maxQueueSize: 50, // Max 50 requests in queue
  defaultTimeout: 60000, // 60 second timeout
  retryDelay: 2000 // 2 second retry delay
})

// Rate limiting by user
class RateLimiter {
  private userLimits = new Map<string, { count: number; resetTime: number }>()
  private globalLimit = new Map<string, { count: number; resetTime: number }>()

  checkUserLimit(userId: string, limit: number = 10, windowMs: number = 60000): boolean {
    const now = Date.now()
    const userLimit = this.userLimits.get(userId)

    if (!userLimit || now > userLimit.resetTime) {
      this.userLimits.set(userId, { count: 1, resetTime: now + windowMs })
      return true
    }

    if (userLimit.count >= limit) {
      return false
    }

    userLimit.count++
    return true
  }

  checkGlobalLimit(limit: number = 100, windowMs: number = 60000): boolean {
    const now = Date.now()
    const key = 'global'
    const globalLimit = this.globalLimit.get(key)

    if (!globalLimit || now > globalLimit.resetTime) {
      this.globalLimit.set(key, { count: 1, resetTime: now + windowMs })
      return true
    }

    if (globalLimit.count >= limit) {
      return false
    }

    globalLimit.count++
    return true
  }

  getUserRemainingRequests(userId: string, limit: number = 10): number {
    const userLimit = this.userLimits.get(userId)
    if (!userLimit || Date.now() > userLimit.resetTime) {
      return limit
    }
    return Math.max(0, limit - userLimit.count)
  }

  getUserResetTime(userId: string): number | null {
    const userLimit = this.userLimits.get(userId)
    return userLimit ? userLimit.resetTime : null
  }
}

export const rateLimiter = new RateLimiter()

// Enhanced error handling with specific error types
export class QueueError extends Error {
  constructor(
    message: string,
    public code: string,
    public retryAfter?: number
  ) {
    super(message)
    this.name = 'QueueError'
  }
}

export class RateLimitError extends QueueError {
  constructor(retryAfter: number) {
    super('Rate limit exceeded', 'RATE_LIMIT_EXCEEDED', retryAfter)
  }
}

export class QueueFullError extends QueueError {
  constructor() {
    super('Queue is full', 'QUEUE_FULL')
  }
}

export class TimeoutError extends QueueError {
  constructor() {
    super('Request timeout', 'TIMEOUT')
  }
}
