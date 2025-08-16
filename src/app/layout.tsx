import type { Metadata } from "next";
import { Sora, Space_Grotesk } from "next/font/google";
import { ClerkProvider } from '@clerk/nextjs';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Navbar } from '@/components/layout/Navbar';
import { ToastProvider } from '@/components/ui/toast';
import { UsageLimitsProvider } from '@/components/providers/UsageLimitsProvider';
import ClerkLoader from '@/components/auth/ClerkLoader';
import { Footer } from '@/components/layout/Footer';
import "./globals.css";

// Distinctive, modern font pairing
// - Sora for body copy (clean, geometric sans)
// - Space Grotesk for display headings (unique, tech-forward)
const sora = Sora({
  subsets: ["latin"],
  variable: "--app-font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--app-font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: {
    default: 'Valnix — AI Business Planning for Founders',
    template: '%s — Valnix',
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
    title: 'Valnix — AI Business Planning',
    description: 'AI-powered tools to plan, validate, and grow your startup.',
    siteName: 'Valnix',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Valnix — AI Business Planning',
    description: 'AI-powered tools to plan, validate, and grow your startup.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
  <ClerkProvider
  {...(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? { publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY } : {})}
  routerPush={(to)=>{ if (typeof window !== 'undefined') window.location.assign(to) }}
  routerReplace={(to)=>{ if (typeof window !== 'undefined') window.location.replace(to) }}
      appearance={{
        variables: {
          colorPrimary: 'var(--color-brand)',
          colorText: 'var(--foreground)',
          colorBackground: 'var(--background)',
          colorInputBackground: 'var(--background)',
          colorInputText: 'var(--foreground)'
        },
        elements: {
          card: 'bg-card border border-border shadow-lg',
          headerTitle: 'text-foreground',
          headerSubtitle: 'text-muted-foreground',
          socialButtonsBlockButton: 'bg-background border border-border text-foreground hover:bg-accent',
          formButtonPrimary: 'bg-brand hover:bg-brand/90 text-white',
          formFieldInput: 'bg-background border border-border text-foreground',
          formFieldLabel: 'text-foreground',
          footerActionLink: 'text-brand hover:text-brand/80',
        }
      }}
    >
      <html lang="en" className="dark">
        <body className={`${sora.variable} ${spaceGrotesk.variable} font-sans antialiased bg-background text-foreground`}>
          <ClerkLoader />
          <ErrorBoundary>
            <ToastProvider>
              <UsageLimitsProvider>
              <Navbar />
              <div className="min-h-screen pt-16 flex flex-col">
                <main className="flex-1">
                  {children}
                </main>
                <Footer />
              </div>
              </UsageLimitsProvider>
            </ToastProvider>
          </ErrorBoundary>
        </body>
      </html>
    </ClerkProvider>
  );
}
