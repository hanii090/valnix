'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Sparkles, User, LogOut } from 'lucide-react';
import { useNavbarAnimation } from '@/lib/gsap/animations';
import { useUser, useClerk } from '@clerk/nextjs';
import { isAdminClient } from '@/lib/admin-client';

export function Navbar() {
  const navRef = useNavbarAnimation();
  const { isSignedIn, user } = useUser();
  const { signOut } = useClerk();

  const handleSignOut = () => {
    signOut({ redirectUrl: '/' });
  };

  return (
    <nav
      ref={navRef}
      className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border"
    >
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-brand to-brand-light rounded-lg flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-brand-dark" />
            </div>
            <span className="text-xl font-bold text-foreground">Valnix</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {isSignedIn ? (
              <>
                <Link
                  href="/dashboard"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  href="/tools/competitor-analysis"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Tools
                </Link>
                <Link
                  href="/plan-gallery"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Gallery
                </Link>
                <Link
                  href="/billing"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Billing
                </Link>
                <Link
                  href="/account"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Account
                </Link>
                {/* Show admin link only for admin users */}
                {isAdminClient(user?.id) && (
                  <Link
                    href="/admin"
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Admin
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  href="/pricing"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Pricing
                </Link>
                <Link
                  href="/plan-gallery"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Gallery
                </Link>
                <Link
                  href="#features"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Features
                </Link>
              </>
            )}
          </div>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {isSignedIn ? (
              <>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <User className="w-4 h-4" />
                  <span>{user?.firstName || user?.emailAddresses?.[0]?.emailAddress || 'User'}</span>
                </div>
                <Button variant="ghost" size="sm" onClick={handleSignOut}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link href="/auth/sign-in">Sign In</Link>
                </Button>
                <Button asChild>
                  <Link href="/auth/sign-up">Start Free</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <div className="flex flex-col space-y-6 mt-8">
                {isSignedIn ? (
                  <>
                    <Link
                      href="/dashboard"
                      className="text-lg text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/tools/competitor-analysis"
                      className="text-lg text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Tools
                    </Link>
                    <Link
                      href="/plan-gallery"
                      className="text-lg text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Gallery
                    </Link>
                    <Link
                      href="/account"
                      className="text-lg text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Account
                    </Link>
                    <Link
                      href="/billing"
                      className="text-lg text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Billing
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/pricing"
                      className="text-lg text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Pricing
                    </Link>
                    <Link
                      href="/plan-gallery"
                      className="text-lg text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Gallery
                    </Link>
                    <Link
                      href="#features"
                      className="text-lg text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Features
                    </Link>
                  </>
                )}
                
                <div className="flex flex-col space-y-4 pt-6 border-t border-border">
                  {isSignedIn ? (
                    <>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <User className="w-4 h-4" />
                        <span>{user?.firstName || user?.emailAddresses?.[0]?.emailAddress || 'User'}</span>
                      </div>
                      <Button variant="ghost" onClick={handleSignOut}>
                        <LogOut className="w-4 h-4 mr-2" />
                        Sign Out
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="ghost" asChild>
                        <Link href="/auth/sign-in">Sign In</Link>
                      </Button>
                      <Button asChild>
                        <Link href="/auth/sign-up">Start Free</Link>
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}
