import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { ToolPageClient } from '@/components/tools/ToolPageClient'

export default async function PitchGeneratorPage() {
  const user = await currentUser()

  if (!user) {
    redirect('/auth/sign-in')
  }

  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <ToolPageClient toolName="pitch-generator" />
      </main>
      <Footer />
    </>
  )
}
