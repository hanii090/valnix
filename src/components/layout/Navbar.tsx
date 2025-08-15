'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetClose } from '@/components/ui/sheet';
import { Menu, Sparkles, User, LogOut, ChevronDown } from 'lucide-react';
import { useNavbarAnimation } from '@/lib/gsap/animations';
import { useUser, useClerk } from '@clerk/nextjs';
import { isAdminClient } from '@/lib/admin-client';
import { useEffect, useState } from 'react';
import { PlanBadge } from '@/components/pricing/PlanBadge';

export function Navbar() {
  const navRef = useNavbarAnimation();
  const { isSignedIn, user } = useUser();
  const { signOut } = useClerk();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const pathname = usePathname();

  // Close any open user menu when route changes to avoid overlays blocking clicks
  useEffect(() => {
    // Close on route change only
    setShowUserMenu(false);
  }, [pathname]);

  // Close user menu with ESC key for accessibility
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowUserMenu(false);
    };
    if (showUserMenu) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showUserMenu]);

  const handleSignOut = () => {
    signOut({ redirectUrl: '/' });
  };

  return (
    <nav
      ref={navRef}
      className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/60 supports-[backdrop-filter]:bg-background/70"
    >
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo with Beta tag */}
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="w-8 h-8 bg-gradient-to-br from-brand to-brand-light rounded-lg flex items-center justify-center relative">
              <Sparkles className="w-5 h-5 text-brand-dark" />
            </div>
            <span className="text-xl font-bold text-foreground font-display flex items-center gap-2">
              Valnix
              <span className="text-[10px] uppercase tracking-wide px-1.5 py-0.5 rounded-md bg-brand/15 text-brand border border-brand/30 shadow-sm group-hover:bg-brand/25 transition-colors">Beta</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {isSignedIn ? (
              <>
                <Link
                  href="/dashboard"
                  className={`text-sm transition-colors hover:text-foreground ${pathname?.startsWith('/dashboard') ? 'text-foreground' : 'text-muted-foreground'}`}
                >
                  Dashboard
                </Link>
                <Link
                  href="/tools/competitor-analysis"
                  className={`text-sm transition-colors hover:text-foreground ${pathname?.startsWith('/tools') ? 'text-foreground' : 'text-muted-foreground'}`}
                >
                  Tools
                </Link>
                {/* Gallery disabled for now */}
                <Link
                  href="/billing"
                  className={`text-sm transition-colors hover:text-foreground ${pathname === '/billing' ? 'text-foreground' : 'text-muted-foreground'}`}
                >
                  Billing
                </Link>
                <Link
                  href="/account"
                  className={`text-sm transition-colors hover:text-foreground ${pathname === '/account' ? 'text-foreground' : 'text-muted-foreground'}`}
                >
                  Account
                </Link>
                {/* Show admin link only for admin users */}
                {isAdminClient(user?.id) && (
                  <Link
                    href="/admin"
                    className={`text-sm transition-colors hover:text-foreground ${pathname?.startsWith('/admin') ? 'text-foreground' : 'text-muted-foreground'}`}
                  >
                    Admin
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  href="/pricing"
                  className={`text-sm transition-colors hover:text-foreground ${pathname === '/pricing' ? 'text-foreground' : 'text-muted-foreground'}`}
                >
                  Pricing
                </Link>
                {/* Gallery disabled for now */}
                <Link href="/blog" className={`text-sm transition-colors hover:text-foreground ${pathname === '/blog' ? 'text-foreground' : 'text-muted-foreground'}`}>
                  Blog
                </Link>
              </>
            )}
          </div>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {isSignedIn ? (
              <>
                {/* Plan Badge */}
                <PlanBadge />
                
                <div className="relative">
                  <button 
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-2 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    <User className="w-4 h-4" />
                    <span className="max-w-32 truncate">
                      {user?.firstName || user?.emailAddresses?.[0]?.emailAddress?.split('@')[0] || 'User'}
                    </span>
                    <ChevronDown className="w-3 h-3" />
                  </button>
                
                {showUserMenu && (
                  <>
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setShowUserMenu(false)}
                    />
                    <div className="absolute right-0 top-full mt-2 w-56 bg-background/95 backdrop-blur border border-border rounded-lg shadow-lg z-20">
                      <div className="py-1">
                        <Link 
                          href="/account" 
                          className="block px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent"
                          onClick={() => setShowUserMenu(false)}
                        >
                          Account Settings
                        </Link>
                        <Link 
                          href="/billing" 
                          className="block px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent"
                          onClick={() => setShowUserMenu(false)}
                        >
                          Billing
                        </Link>
                        {isAdminClient(user?.id) && (
                          <Link 
                            href="/admin" 
                            className="block px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent"
                            onClick={() => setShowUserMenu(false)}
                          >
                            Admin Panel
                          </Link>
                        )}
                        <hr className="my-1 border-border" />
                        <button 
                          onClick={handleSignOut}
                          className="w-full text-left px-4 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-accent flex items-center"
                        >
                          <LogOut className="w-4 h-4 mr-2" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </>
                )}
                </div>
              </>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link href="/auth/sign-in">Sign In</Link>
                </Button>
                <Button asChild className="shadow-sm hover:shadow">
                  <Link href="/auth/sign-up">Start Free</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu */}
          <Sheet>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <span className="relative inline-flex">
                  <Menu className="w-5 h-5" />
                  {/* Optional badge/dot on mobile trigger */}
                  <span className="absolute -top-0.5 -right-0.5 block h-2 w-2 rounded-full bg-red-500" />
                </span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 sm:w-96 overflow-y-auto">
              <div className="flex flex-col space-y-6 mt-8 px-2">
                {isSignedIn ? (
                  <>
                    <SheetClose asChild>
                      <Link
                        href="/dashboard"
                        className="text-lg text-muted-foreground hover:text-foreground transition-colors text-left"
                      >
                        Dashboard
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        href="/tools/competitor-analysis"
                        className="text-lg text-muted-foreground hover:text-foreground transition-colors text-left"
                      >
                        Tools
                      </Link>
                    </SheetClose>
                    {/* Gallery disabled for now */}
                    {/* Hide explicit Account menu item in mobile body when signed in to avoid duplication with header section */}
                  </>
                ) : (
                  <>
                    <SheetClose asChild>
                      <Link
                        href="/pricing"
                        className="text-lg text-muted-foreground hover:text-foreground transition-colors text-left"
                      >
                        Pricing
                      </Link>
                    </SheetClose>
                    {/* Gallery disabled for now */}
                    <SheetClose asChild>
                      <Link
                        href="#features"
                        className="text-lg text-muted-foreground hover:text-foreground transition-colors text-left"
                      >
                        Features
                      </Link>
                    </SheetClose>
                  </>
                )}
                
                <div className="flex flex-col space-y-4 pt-6 border-t border-border">
                  {isSignedIn ? (
                    // Show user's name only (no duplicate Account entry)
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground text-left">
                        <User className="w-4 h-4" />
                        <span className="truncate">
                          {user?.firstName || user?.emailAddresses?.[0]?.emailAddress?.split('@')[0] || 'User'}
                        </span>
                      </div>
                      <SheetClose asChild>
                        <Button variant="ghost" onClick={handleSignOut} className="justify-start text-left">
                          <LogOut className="w-4 h-4 mr-2" />
                          Sign Out
                        </Button>
                      </SheetClose>
                    </div>
                  ) : (
                    // Show Account (auth) options when not logged in
                    <>
                      <SheetClose asChild>
                        <Button variant="ghost" asChild className="justify-start text-left">
                          <Link href="/auth/sign-in">Sign In</Link>
                        </Button>
                      </SheetClose>
                      <SheetClose asChild>
                        <Button asChild className="justify-start text-left">
                          <Link href="/auth/sign-up">Start Free</Link>
                        </Button>
                      </SheetClose>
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
