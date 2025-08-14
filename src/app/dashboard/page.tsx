import { auth } from '@clerk/nextjs/server'
import { redirectToSignIn } from '@/lib/auth-redirect'
import { DashboardClient } from '@/components/dashboard/DashboardClient'

export default async function DashboardPage() {
  const { userId } = await auth()
  if (!userId) redirectToSignIn()
  return (
    <main className="min-h-screen bg-background">
      <DashboardClient />
    </main>
  )
}
