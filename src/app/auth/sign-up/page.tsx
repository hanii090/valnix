"use client"

import { SignUp } from '@clerk/nextjs'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import * as Sentry from '@sentry/nextjs'
import { PLAN_LIMITS } from '@/lib/constants'
import { AuthSidePanel } from '@/components/auth/AuthSidePanel'
import ClerkLoader from '@/components/auth/ClerkLoader'

export default function SignUpPage() {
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

	const free = PLAN_LIMITS.free
	const upgradeCopy = [
		'Higher daily limits',
		'Advanced pitch tools',
		'Detailed competitor insights',
		'Priority support'
	]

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
							Start Your Business Journey
						</h1>
						<p className="text-muted-foreground text-balance max-w-xl">
							Create your free account and get 5 AI generations to start building your business plan
						</p>
					</div>
					<div className="w-full max-w-md mb-10">
						<SignUp 
							afterSignUpUrl={redirectPath}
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
									headertitle: 'text-foreground',
									headersubtitle: 'text-muted-foreground',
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
					<div className="grid md:grid-cols-2 gap-6 max-w-3xl w-full">
						<div className="p-5 rounded-xl border border-white/10 bg-white/5 backdrop-blur-lg">
							<h3 className="text-sm font-semibold mb-3">Free Includes</h3>
							<ul className="space-y-2 text-muted-foreground text-sm">
								<li className="flex items-start"><span className="w-2 h-2 bg-brand rounded-full mr-3 mt-1" />{free.dailyLimit} AI generations / day</li>
								<li className="flex items-start"><span className="w-2 h-2 bg-brand rounded-full mr-3 mt-1" />Access to {free.allowedTools.length} core tools</li>
								<li className="flex items-start"><span className="w-2 h-2 bg-brand rounded-full mr-3 mt-1" />PDF export capability</li>
								<li className="flex items-start"><span className="w-2 h-2 bg-brand rounded-full mr-3 mt-1" />Community support</li>
							</ul>
						</div>
						<div className="p-5 rounded-xl border border-white/10 bg-white/5 backdrop-blur-lg">
							<h3 className="text-sm font-semibold mb-3">Upgrade Later For</h3>
							<ul className="space-y-2 text-muted-foreground text-sm">
								{upgradeCopy.map(item => (
									<li key={item} className="flex items-start"><span className="w-2 h-2 bg-brand rounded-full mr-3 mt-1" />{item}</li>
								))}
							</ul>
						</div>
					</div>
				</div>
				<AuthSidePanel />
			</div>
		</main>
	);
}
