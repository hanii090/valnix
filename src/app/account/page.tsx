import { auth } from '@clerk/nextjs/server'
import { redirectToSignIn } from '@/lib/auth-redirect'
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
          <div className="animate-fade-in">
            <AccountClient />
          </div>
        </div>
      </div>
    </main>
  )
}
