import { auth } from '@clerk/nextjs/server'
import { redirectToSignIn } from '@/lib/auth-redirect'
import { PlanComparatorTool } from '@/components/tools/PlanComparatorTool'
import { ErrorBoundary } from '@/components/ErrorBoundary'

export default async function PlanComparatorPage() {
  const { userId } = await auth()
  if (!userId) redirectToSignIn()

  return (
    <ErrorBoundary>
      <PlanComparatorTool />
    </ErrorBoundary>
  )
}