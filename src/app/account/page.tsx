import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { BillingManagement } from '@/components/billing/BillingManagement'
import { AccountClient } from '@/components/account/AccountClient'

export default async function AccountPage() {
  const user = await currentUser()

  if (!user) {
    redirect('/auth/sign-in')
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="space-y-8">
            <div className="animate-fade-in">
              <AccountClient />
            </div>
            <div className="animate-slide-up">
              <BillingManagement />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
