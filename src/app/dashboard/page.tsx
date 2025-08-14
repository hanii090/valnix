import { auth, redirectToSignIn } from '@clerk/nextjs/server'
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
