import { createHash } from 'crypto'

interface CacheEntry {
  data: unknown
  timestamp: number
  expiresAt: number
  hits: number
}

interface CacheOptions {
  ttl?: number // Time to live in milliseconds
  maxSize?: number // Maximum number of entries
}

class MemoryCache {
  private cache = new Map<string, CacheEntry>()
  private maxSize: number
  private defaultTTL: number

  constructor(options: CacheOptions = {}) {
    this.maxSize = options.maxSize || 1000
    this.defaultTTL = options.ttl || 5 * 60 * 1000 // 5 minutes default
  }

  private generateKey(input: string, toolName: string, quality: string): string {
    const payload = `${toolName}:${quality}:${input}`
    return createHash('sha256').update(payload).digest('hex')
  }

  private cleanup(): void {
    const now = Date.now()
    const entries = Array.from(this.cache.entries())
    
    // Remove expired entries
    for (const [key, entry] of entries) {
      if (now > entry.expiresAt) {
        this.cache.delete(key)
      }
    }

    // If still over limit, remove least recently used
    if (this.cache.size > this.maxSize) {
      const sortedEntries = entries
        .sort((a, b) => a[1].timestamp - b[1].timestamp)
        .slice(0, this.cache.size - this.maxSize)
      
      for (const [key] of sortedEntries) {
        this.cache.delete(key)
      }
    }
  }

  set(input: string, toolName: string, quality: string, data: unknown, ttl?: number): void {
    const key = this.generateKey(input, toolName, quality)
    const now = Date.now()
    const expiresAt = now + (ttl || this.defaultTTL)

    this.cache.set(key, {
      data,
      timestamp: now,
      expiresAt,
      hits: 0
    })

    this.cleanup()
  }

  get(input: string, toolName: string, quality: string): unknown | null {
    const key = this.generateKey(input, toolName, quality)
    const entry = this.cache.get(key)

    if (!entry) {
      return null
    }

    const now = Date.now()
    if (now > entry.expiresAt) {
      this.cache.delete(key)
      return null
    }

    // Update hit count and timestamp for LRU
    entry.hits++
    entry.timestamp = now
    this.cache.set(key, entry)

    return entry.data
  }

  has(input: string, toolName: string, quality: string): boolean {
    const key = this.generateKey(input, toolName, quality)
    const entry = this.cache.get(key)
    
    if (!entry) return false
    
    const now = Date.now()
    if (now > entry.expiresAt) {
      this.cache.delete(key)
      return false
    }

    return true
  }

  clear(): void {
    this.cache.clear()
  }

  getStats(): { size: number; maxSize: number; hitRate: number } {
    const entries = Array.from(this.cache.values())
    const totalHits = entries.reduce((sum, entry) => sum + entry.hits, 0)
    const totalEntries = entries.length

    return {
      size: totalEntries,
      maxSize: this.maxSize,
      hitRate: totalEntries > 0 ? totalHits / totalEntries : 0
    }
  }
}

// Global cache instance
export const responseCache = new MemoryCache({
  ttl: 15 * 60 * 1000, // 15 minutes
  maxSize: 500 // Store up to 500 responses
})

// Similarity checking for cache hits
export function calculateSimilarity(str1: string, str2: string): number {
  const words1 = str1.toLowerCase().split(/\s+/)
  const words2 = str2.toLowerCase().split(/\s+/)
  
  const allWords = new Set([...words1, ...words2])
  const intersection = words1.filter(word => words2.includes(word))
  
  return intersection.length / allWords.size
}

// Enhanced cache with similarity matching
export function findSimilarCachedResponse(
  input: string, 
  toolName: string, 
  quality: string, 
  threshold: number = 0.8
): unknown | null {
  const entries = Array.from(responseCache['cache'].entries())
  
  for (const [key, entry] of entries) {
    if (key.includes(`${toolName}:${quality}:`)) {
      // Extract original input from cache metadata if available
      // This would require storing the original input in the cache entry
      // For now, we'll use a simple approach
      const entryData = entry.data as { metadata?: { userInput?: string } }
      const similarity = calculateSimilarity(input, entryData.metadata?.userInput || '')
      
      if (similarity >= threshold) {
        entry.hits++
        entry.timestamp = Date.now()
        return entry.data
      }
    }
  }
  
  return null
}

// Cache warming for popular requests
export async function warmCache(requests: Array<{ input: string; toolName: string; quality: string }>) {
  // This would be called periodically to pre-populate cache with common requests
  // Implementation would depend on your specific analytics and usage patterns
  console.log(`Warming cache with ${requests.length} requests`)
}
