import type { Metadata } from "next";
import { ClerkAppProvider } from '@/components/providers/ClerkAppProvider'
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Navbar } from '@/components/layout/Navbar';
import { ToastProvider } from '@/components/ui/toast';
import { UsageLimitsProvider } from '@/components/providers/UsageLimitsProvider';
import ClerkLoader from '@/components/auth/ClerkLoader';
import { Footer } from '@/components/layout/Footer';
import "./globals.css";
import '@/instrumentation-client';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: {
    default: 'Valnix - AI Business Planning for Founders',
    template: 'Valnix',
  },
  description: 'Build winning business plans with AI. Get market analysis, financial projections, and strategic insights to validate and grow your startup.',
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon.ico',
    apple: '/favicon.ico',
  },
  openGraph: {
    type: 'website',
    url: '/',
    title: 'Valnix - AI Business Planning',
    description: 'AI-powered tools to plan, validate, and grow your startup.',
    siteName: 'Valnix',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Valnix - AI Business Planning',
    description: 'AI-powered tools to plan, validate, and grow your startup.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const dynamic = 'force-dynamic'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <style jsx global>{`
          :root {
            --font-display: 'Inter', system-ui, -apple-system, sans-serif;
            --font-sans: 'Inter', system-ui, -apple-system, sans-serif;
          }
        `}</style>
      </head>
      <body className="font-sans antialiased bg-background text-foreground">
        <ClerkAppProvider>
          <ClerkLoader />
          <ErrorBoundary>
            <ToastProvider>
              <UsageLimitsProvider>
                <Navbar />
                <div className="min-h-screen pt-16 flex flex-col">
                  <main className="flex-1">{children}</main>
                  <Footer />
                </div>
              </UsageLimitsProvider>
            </ToastProvider>
          </ErrorBoundary>
        </ClerkAppProvider>
      </body>
    </html>
  )
}
