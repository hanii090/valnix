import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { redirectToSignIn } from '@/lib/auth-redirect';

export default async function AuthRedirect() {
  const { userId } = await auth();
  
  if (userId) {
    redirect('/dashboard');
  } else {
    redirect('/sign-in');
  }
}
