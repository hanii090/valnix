import { auth } from '@clerk/nextjs/server'
import { redirectToSignIn } from '@/lib/auth-redirect'
import { getSupabaseAdmin } from '@/lib/supabase'
import { getUsageForUser } from '@/lib/usage'
import { getPlanDefinition } from '@/lib/plan'
import { DashboardContent } from '@/components/dashboard/DashboardContent'
import { ErrorBoundary } from '@/components/ErrorBoundary'

export default async function DashboardPage() {
  const { userId } = await auth()
  if (!userId) redirectToSignIn()

  try {
    // Get user's subscription and usage
    const supabase = getSupabaseAdmin()
    const [subscriptionResult, usageResult] = await Promise.all([
      supabase
        .from('subscription')
        .select('plan_name, stripe_customer_id, renew_at')
        .eq('user_id', userId)
        .single(),
      getUsageForUser(userId as string)
    ])

    const currentPlan = subscriptionResult.data?.plan_name?.toLowerCase() || 'free'
    const planDef = getPlanDefinition(currentPlan)
    const usage = usageResult

      return (
      <ErrorBoundary>
        <DashboardContent 
          currentPlan={currentPlan}
          planDefinition={planDef}
          usage={usage}
          subscription={subscriptionResult.data}
        />
      </ErrorBoundary>
    )
  } catch (error) {
    console.error('Dashboard error:', error)
    
    // Return a fallback dashboard with basic info
    return (
      <ErrorBoundary>
        <DashboardContent 
          currentPlan="free"
          planDefinition={getPlanDefinition('free')}
          usage={{ count: 0, plan: 'free' }}
          subscription={null}
        />
      </ErrorBoundary>
    )
  }
}
