import { auth } from '@clerk/nextjs/server'
import { redirectToSignIn } from '@/lib/auth-redirect'
import ToolsChat from '@/components/ToolsChat'
import { ErrorBoundary } from '@/components/ErrorBoundary'

export default async function ChatToolPage() {
  const { userId } = await auth()
  if (!userId) redirectToSignIn()

  return (
    <ErrorBoundary>
      <ToolsChat />
    </ErrorBoundary>
  )
}