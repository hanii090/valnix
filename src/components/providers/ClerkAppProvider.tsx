"use client"
import { ClerkProvider } from '@clerk/nextjs'
import React from 'react'

export function ClerkAppProvider({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      {...(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? { publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY } : {})}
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
      {children}
    </ClerkProvider>
  )
}
