/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

function requireEnv(name: string): string {
  const v = process.env[name]
  if (!v) throw new Error(`Missing env var: ${name}`)
  return v
}

function safeRequireEnv(name: string): string | null {
  try {
    return requireEnv(name)
  } catch {
    return null
  }
}

// Lazy singletons (created on first use) to avoid executing during import on the client
let _publicClient: SupabaseClient | undefined
export function getSupabasePublic(): SupabaseClient {
  if (!_publicClient) {
    const url = safeRequireEnv('NEXT_PUBLIC_SUPABASE_URL')
    const anon = safeRequireEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY')
    
    // If environment variables are not available, return a placeholder client
    if (!url || !anon) {
      throw new Error('Supabase configuration is missing. Please ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables are set.')
    }
    
    _publicClient = createClient(url, anon)
  }
  return _publicClient
}

// Backwards-compatible named export expected by legacy code
// Create a proxy object that delays initialization until first property access
const createLazySupabaseProxy = (): SupabaseClient => {
  let _realClient: SupabaseClient | undefined
  
  return new Proxy({} as SupabaseClient, {
    get(target, prop) {
      if (!_realClient) {
        _realClient = getSupabasePublic()
      }
      const value = _realClient[prop as keyof SupabaseClient]
      return typeof value === 'function' ? value.bind(_realClient) : value
    }
  })
}

export const supabase = /** @deprecated use getSupabasePublic() */ createLazySupabaseProxy()

let _adminClient: SupabaseClient | undefined
export function getSupabaseAdmin(): SupabaseClient {
  if (typeof window !== 'undefined') {
    throw new Error('Supabase admin client should not be used in the browser')
  }
  if (!_adminClient) {
    const url = requireEnv('NEXT_PUBLIC_SUPABASE_URL')
    const service = requireEnv('SUPABASE_SERVICE_ROLE_KEY')
    _adminClient = createClient(url, service, {
      auth: { autoRefreshToken: false, persistSession: false }
    })
  }
  return _adminClient
}

// Database types
export interface Analysis {
  id: string
  user_id: string
  tool_name: string
  inputs: any
  markdown_output: string
  raw_json: any
  created_at: string
}

export interface Usage {
  user_id: string
  date: string
  count: number
  plan_tier: string
}

export interface Subscription {
  user_id: string
  // Legacy values: 'Starter', 'Business' map to 'Pro' and 'Plus' respectively in UI logic
  // Legacy values plus/business are normalized elsewhere; keep union but collapse in normalizePlan
  plan_name: 'Free' | 'Starter' | 'Pro' | 'Plus' | 'Business'
  renew_at?: string
  created_at: string
  updated_at: string
}

export interface PublicPlan {
  plan_id: string
  title: string
  category: string
  summary: string
  markdown_output: string
  created_by: string
  public_url: string
  created_at: string
}

export interface Referral {
  user_id: string
  referral_code: string
  referred_users: string[]
  created_at: string
}
