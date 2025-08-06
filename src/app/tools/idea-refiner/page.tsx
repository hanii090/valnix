import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { IdeaRefinerClient } from '@/components/tools/IdeaRefinerClient'

export default async function IdeaRefinerPage() {
  const user = await currentUser()

  if (!user) {
    redirect('/auth/sign-in')
  }

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <IdeaRefinerClient />
      </main>
      <Footer />
    </>
  )
}
