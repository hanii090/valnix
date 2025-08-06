import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { BillingManagement } from '@/components/billing/BillingManagement'

export default async function BillingPage() {
  const user = await currentUser()

  if (!user) {
    redirect('/auth/sign-in')
  }

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Billing & Usage
            </h1>
            <p className="text-muted-foreground">
              Manage your subscription, view usage stats, and update billing information.
            </p>
          </div>

          {/* Billing Management */}
          <BillingManagement />
        </div>
      </main>
      <Footer />
    </>
  )
}
