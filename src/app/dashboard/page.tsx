import { auth } from '@clerk/nextjs/server'
import { redirectToSignIn } from '@/lib/auth-redirect'

export default async function DashboardPage() {
  const { userId } = await auth()
  if (!userId) redirectToSignIn()
  return (
    <main className="min-h-screen bg-background flex items-center justify-center">
      <p className="text-muted-foreground">Dashboard coming soon.</p>
    </main>
  )
}
