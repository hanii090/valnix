import { auth, redirectToSignIn } from '@clerk/nextjs/server';

export default async function AuthRedirect() {
  const { userId } = await auth();
  
  if (userId) {
    redirect('/dashboard');
  } else {
    redirectToSignIn();
  }
}
