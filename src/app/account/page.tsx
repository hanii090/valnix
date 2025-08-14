import { auth } from '@clerk/nextjs/server'
import { redirectToSignIn } from '@/lib/auth-redirect'
import { BillingManagement } from '@/components/billing/BillingManagement'
import { AccountClient } from '@/components/account/AccountClient'

export default async function AccountPage() {
  const { userId } = await auth()

  if (!userId) {
    redirectToSignIn()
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
