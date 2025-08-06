import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { DashboardClient } from '@/components/dashboard/DashboardClient'

export default async function DashboardPage() {
  const user = await currentUser()

  if (!user) {
    redirect('/auth/sign-in')
  }

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <DashboardClient />
      </main>
      <Footer />
    </>
  )
}
