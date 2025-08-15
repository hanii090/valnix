import { NextResponse } from 'next/server'

// Legacy redirect for old /sign-in links -> canonical /auth/sign-in
export function GET(request: Request) {
  const url = new URL(request.url)
  const redirectUrl = url.searchParams.get('redirect_url')
  const dest = redirectUrl ? `/auth/sign-in?redirect_url=${encodeURIComponent(redirectUrl)}` : '/auth/sign-in'
  return NextResponse.redirect(dest, 308)
}
