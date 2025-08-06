import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

export default function AuthRedirect() {
  const { userId } = auth();
  
  if (userId) {
    redirect('/dashboard');
  } else {
    redirect('/auth/sign-in');
  }
}
