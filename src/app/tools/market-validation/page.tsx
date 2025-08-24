import { auth } from '@clerk/nextjs/server'
import { redirectToSignIn } from '@/lib/auth-redirect'
import { MarketValidationTool } from '@/components/tools/MarketValidationTool'
import { ErrorBoundary } from '@/components/ErrorBoundary'

export default async function MarketValidationPage() {
  const { userId } = await auth()
  if (!userId) redirectToSignIn()

  return (
    <ErrorBoundary>
      <MarketValidationTool />
    </ErrorBoundary>
  )
}