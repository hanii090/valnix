"use client"

import { SignIn } from '@clerk/nextjs'
import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function SignInPage() {
	const searchParams = useSearchParams()
	const [redirectPath, setRedirectPath] = useState('/dashboard')
  
	useEffect(() => {
		const redirectUrl = searchParams.get('redirect_url')
		if (redirectUrl) {
			if (redirectUrl.startsWith('/') && !redirectUrl.startsWith('//')) {
				setRedirectPath(redirectUrl)
			}
		}
	}, [searchParams])

	return (
		<main className="min-h-screen bg-background">
				<div className="container mx-auto px-4 lg:px-8 py-12">
					<div className="flex flex-col items-center justify-center">
						<div className="text-center mb-8">
							<h1 className="text-4xl font-bold text-foreground mb-4">
								Welcome Back
							</h1>
							<p className="text-muted-foreground">
								Sign in to continue building your business plan with AI
							</p>
						</div>
            
						<div className="w-full max-w-md">
							<SignIn 
								redirectUrl={redirectPath}
								afterSignInUrl={redirectPath}
							/>
						</div>
					</div>
				</div>
			</main>
	)
}
