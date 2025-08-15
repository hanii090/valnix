"use client"

import { SignIn } from '@clerk/nextjs'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import * as Sentry from '@sentry/nextjs'
import { AuthSidePanel } from '@/components/auth/AuthSidePanel'
import ClerkLoader from '@/components/auth/ClerkLoader'

export default function SignInPage() {
	const searchParams = useSearchParams()
	const [redirectPath, setRedirectPath] = useState('/dashboard')
  
	useEffect(() => {
		try {
			const redirectUrl = searchParams.get('redirect_url')
			if (redirectUrl) {
				if (redirectUrl.startsWith('/') && !redirectUrl.startsWith('//')) {
					setRedirectPath(redirectUrl)
				}
			}
		} catch (err) {
			Sentry.captureException(err)
		}
	}, [searchParams])

	return (
		<main className="min-h-screen bg-background relative">
			<ClerkLoader />
			<div className="absolute inset-0 -z-10">
				<div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(247,164,0,0.12),transparent_60%)]" />
				<div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_70%,rgba(255,204,112,0.08),transparent_65%)]" />
			</div>
			<div className="container mx-auto px-4 lg:px-8 py-16 flex flex-col lg:flex-row lg:items-stretch gap-10">
				<div className="flex flex-col items-center justify-center flex-1">
					<div className="text-center mb-10">
						<h1 className="text-4xl font-bold bg-gradient-to-r from-brand to-brand-light bg-clip-text text-transparent mb-4">
							Welcome Back
						</h1>
						<p className="text-muted-foreground text-balance max-w-xl">
							Sign in to continue building your business plan with AI
						</p>
					</div>
					<div className="w-full max-w-md">
						<SignIn 
							afterSignInUrl={redirectPath}
							appearance={{
								variables: {
									colorPrimary: '#F7A400',
									colorText: 'var(--foreground)',
									colorBackground: 'transparent',
									colorInputBackground: 'rgba(255,255,255,0.04)',
									colorInputText: 'var(--foreground)'
								},
								elements: {
									card: 'backdrop-blur-xl bg-white/5 dark:bg-white/5 border border-white/10 shadow-xl rounded-2xl overflow-hidden relative before:absolute before:inset-x-0 before:bottom-0 before:h-16 before:bg-[repeating-linear-gradient(135deg,rgba(247,164,0,0.08)_0px,rgba(247,164,0,0.08)_2px,transparent_2px,transparent_6px)] before:pointer-events-none',
									headers: 'hidden',
									headerTitle: 'text-foreground',
									headerSubtitle: 'text-muted-foreground',
									formButtonPrimary: 'bg-gradient-to-r from-brand to-brand-light text-black font-medium hover:from-brand-light hover:to-brand focus:ring-2 focus:ring-brand/40',
									formFieldInput: 'bg-white/5 border border-white/10 focus:border-brand/60 focus:ring-0 placeholder:text-muted-foreground/50',
									socialButtonsBlockButton: 'bg-white/5 border border-white/10 hover:bg-white/10 backdrop-blur-sm',
									footerActionLink: 'text-brand hover:text-brand-light',
									dividerLine: 'bg-white/10',
									dividerText: 'text-muted-foreground'
								}
							}}
						/>
					</div>
				</div>
				<AuthSidePanel />
			</div>
		</main>
	)
}
