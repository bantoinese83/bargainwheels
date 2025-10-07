'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Car,
  Search,
  User,
  LayoutDashboard,
  LogOut,
  Menu,
  List,
  Settings,
  LogIn,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from '@/components/ui/sheet';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Separator } from './ui/separator';
import { useUser, useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';


const navLinks = [
  { href: '/cars', label: 'Browse' },
  { href: '/list-car', label: 'List a Car' },
  { href: '/compare', label: 'Compare' },
];

export function Header() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const { user, isUserLoading } = useUser();
  const auth = useAuth();

  const handleLogout = async () => {
    await signOut(auth);
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        isScrolled || !['/', '/cars'].includes(pathname)
          ? "border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60"
          : "bg-gradient-to-b from-black/70 to-transparent"
    )}>
      <div className="container flex h-16 items-center">
        {/* Mobile Menu & Logo */}
        <div className="flex items-center md:hidden">
            <Sheet>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle Menu</span>
                </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[240px] bg-background">
                <nav className="flex flex-col gap-4 mt-8">
                    <Link href="/cars" className="flex items-center gap-2 mb-4">
                    <Car className="h-7 w-7 text-primary" />
                    <span className="font-bold text-xl">BargainWheels</span>
                    </Link>
                    {navLinks.map((link) => (
                    <Link
                        key={link.href}
                        href={link.href}
                        className={cn(
                        'text-lg font-medium transition-colors hover:text-primary',
                        pathname.startsWith(link.href)
                            ? 'text-primary'
                            : 'text-muted-foreground'
                        )}
                    >
                        {link.label}
                    </Link>
                    ))}
                     <Separator />
                     {user ? (
                        <>
                        <Link href="/dashboard" className="text-lg font-medium text-muted-foreground transition-colors hover:text-primary">Dashboard</Link>
                        <button onClick={handleLogout} className="text-lg font-medium text-muted-foreground transition-colors hover:text-primary text-left">Logout</button>
                        </>
                     ) : (
                        <Link href="/auth" className="text-lg font-medium text-muted-foreground transition-colors hover:text-primary">Login</Link>
                     )}
                </nav>
            </SheetContent>
            </Sheet>
        </div>
        
        {/* Desktop Logo */}
        <div className="hidden md:flex">
          <Link href="/cars" className="flex items-center gap-2">
            <Car className="h-7 w-7 text-primary" />
            <span className="font-bold text-xl">BargainWheels</span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex md:items-center md:gap-6 text-sm ml-8">
            {navLinks.map((link) => (
            <Link
                key={link.href}
                href={link.href}
                className={cn(
                'font-medium transition-colors hover:text-primary',
                pathname.startsWith(link.href)
                    ? 'text-foreground'
                    : 'text-muted-foreground'
                )}
            >
                {link.label}
            </Link>
            ))}
        </nav>

        {/* Search and User Menu */}
        <div className="flex flex-1 items-center justify-end gap-2 sm:gap-4">
          <div className="relative w-full max-w-xs hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search for cars..."
              className="pl-9 bg-secondary/50"
            />
          </div>
          
          {isUserLoading ? (
            <div className="h-10 w-10 rounded-full bg-secondary animate-pulse" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full">
                  <Avatar>
                    <AvatarImage src={user.photoURL ?? undefined} alt={user.displayName ?? user.email ?? 'user'} data-ai-hint="person avatar" />
                    <AvatarFallback>{user.email?.[0].toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <span className="sr-only">Toggle user menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>{user.displayName || user.email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    <span>Dashboard</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/listings">
                    <List className="mr-2 h-4 w-4" />
                    <span>My Listings</span>
                  </Link>
                </DropdownMenuItem>
                 <DropdownMenuItem asChild>
                  <Link href="/dashboard/settings">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
             <Button asChild>
                <Link href="/auth">
                  <LogIn className="mr-2" />
                  Login
                </Link>
              </Button>
          )}

        </div>
      </div>
    </header>
  );
}
