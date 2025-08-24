import { auth } from '@clerk/nextjs/server'
import { redirectToSignIn } from '@/lib/auth-redirect'
import { CompetitorAnalysisTool } from '@/components/tools/CompetitorAnalysisTool'
import { ErrorBoundary } from '@/components/ErrorBoundary'

export default async function CompetitorAnalysisPage() {
  const { userId } = await auth()
  if (!userId) redirectToSignIn()

  return (
    <ErrorBoundary>
      <CompetitorAnalysisTool />
    </ErrorBoundary>
  )
}