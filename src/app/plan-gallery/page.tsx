import { auth } from '@clerk/nextjs/server'
import { redirectToSignIn } from '@/lib/auth-redirect'
import { getSupabaseAdmin } from '@/lib/supabase'
import { canAccessPlanGallery, type PlanId } from '@/lib/plan'
import { PlanGalleryContent } from '@/components/gallery/PlanGalleryContent'
import { UpgradeBanner } from '@/components/gallery/UpgradeBanner'

export default async function PlanGalleryPage() {
  const { userId } = await auth()
  if (!userId) redirectToSignIn()

  // Get user's current plan
  const supabase = getSupabaseAdmin()
  const { data: subscription } = await supabase
    .from('subscription')
    .select('plan_name')
    .eq('user_id', userId)
    .single()

  const currentPlan = (subscription?.plan_name?.toLowerCase() || 'free') as PlanId
  const hasAccess = canAccessPlanGallery(currentPlan)

  if (!hasAccess) {
    return <UpgradeBanner />
  }

  return <PlanGalleryContent />
}
