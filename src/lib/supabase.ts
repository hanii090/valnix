/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Server-side client with service role key
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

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
