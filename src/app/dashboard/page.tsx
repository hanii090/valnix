import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { DashboardClient } from '@/components/dashboard/DashboardClient'

export default async function DashboardPage() {
  const user = await currentUser()
  if (!user) redirect('/auth/sign-in')
  return (
    <main className="min-h-screen bg-background">
      <DashboardClient />
    </main>
  )
}
