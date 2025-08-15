import { NextResponse } from 'next/server'

// Legacy redirect for old /sign-up links -> canonical /auth/sign-up
export function GET(request: Request) {
  const url = new URL(request.url)
  const redirectUrl = url.searchParams.get('redirect_url')
  const dest = redirectUrl ? `/auth/sign-up?redirect_url=${encodeURIComponent(redirectUrl)}` : '/auth/sign-up'
  return NextResponse.redirect(dest, 308)
}
