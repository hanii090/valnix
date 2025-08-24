import { auth } from '@clerk/nextjs/server'
import { redirectToSignIn } from '@/lib/auth-redirect'
import { PitchGeneratorTool } from '@/components/tools/PitchGeneratorTool'
import { ErrorBoundary } from '@/components/ErrorBoundary'

export default async function PitchGeneratorPage() {
  const { userId } = await auth()
  if (!userId) redirectToSignIn()

  return (
    <ErrorBoundary>
      <PitchGeneratorTool />
    </ErrorBoundary>
  )
}