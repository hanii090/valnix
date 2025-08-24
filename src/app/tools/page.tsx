import { auth } from '@clerk/nextjs/server'
import { redirectToSignIn } from '@/lib/auth-redirect'
import { ToolsOverview } from '@/components/tools/ToolsOverview'
import { ErrorBoundary } from '@/components/ErrorBoundary'

export default async function ToolsPage() {
  const { userId } = await auth()
  if (!userId) redirectToSignIn()

  return (
    <ErrorBoundary>
      <ToolsOverview />
    </ErrorBoundary>
  )
}
