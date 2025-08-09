import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import { ClerkProvider } from '@clerk/nextjs';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import "./globals.css";

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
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
  <ClerkProvider publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}>
      <html lang="en" className="dark">
        <body className={`${figtree.variable} font-sans antialiased bg-background text-foreground`}>
          <ErrorBoundary>
            <Navbar />
            <div className="min-h-screen pt-16 flex flex-col">
              <main className="flex-1">
                {children}
              </main>
              <Footer />
            </div>
          </ErrorBoundary>
        </body>
      </html>
    </ClerkProvider>
  );
}
