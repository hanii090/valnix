import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { PlanGallery } from '@/components/gallery/PlanGallery'

export default function PlanGalleryPage() {
  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen bg-background">
        <div className="container mx-auto px-4 lg:px-8 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Plan Gallery
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Discover successful business plans created with Valnix AI. 
              Get inspired and learn from real-world business strategies.
            </p>
          </div>

          {/* Gallery */}
          <PlanGallery showFilters={true} />

          {/* CTA Section */}
          <div className="mt-20 text-center">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-2xl p-8 max-w-2xl mx-auto">
              <h2 className="text-2xl font-bold text-foreground mb-4">
                Create Your Own Plan
              </h2>
              <p className="text-muted-foreground mb-6">
                Ready to build your business plan? Start with our AI-powered tools 
                and join the community of successful entrepreneurs.
              </p>
              <div className="flex gap-4 justify-center">
                <a 
                  href="/dashboard" 
                  className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Start Building
                </a>
                <a 
                  href="/pricing" 
                  className="inline-flex items-center px-6 py-3 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                >
                  View Pricing
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
