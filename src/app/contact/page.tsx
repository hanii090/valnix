import { Card } from '@/components/ui/card'

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 lg:px-8 py-12">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground">Contact</h1>
          <p className="text-muted-foreground mt-2">We&apos;d love to hear from you.</p>
        </div>
        <Card className="p-8 max-w-2xl mx-auto">
          <p className="text-sm text-muted-foreground">
            Email us at <a className="text-primary underline" href="mailto:support@valnix.com">support@valnix.com</a>
          </p>
        </Card>
      </div>
    </main>
  )
}
