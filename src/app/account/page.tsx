import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { BillingManagement } from '@/components/billing/BillingManagement'

export default async function AccountPage() {
  const user = await currentUser()

  if (!user) {
    redirect('/auth/sign-in')
  }

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          <div className="max-w-4xl mx-auto">
            <BillingManagement />
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
