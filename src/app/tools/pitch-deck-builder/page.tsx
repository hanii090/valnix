import { auth } from '@clerk/nextjs/server'
import { redirectToSignIn } from '@/lib/auth-redirect'
import { PitchDeckBuilderTool } from '@/components/tools/PitchDeckBuilderTool'
import { ErrorBoundary } from '@/components/ErrorBoundary'

export default async function PitchDeckBuilderPage() {
  const { userId } = await auth()
  if (!userId) redirectToSignIn()

  return (
    <ErrorBoundary>
      <PitchDeckBuilderTool />
    </ErrorBoundary>
  )
}