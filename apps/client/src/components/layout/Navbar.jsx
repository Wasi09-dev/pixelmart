// Top navigation bar. Sticky, blurred background (same as design).
// Login/Register pages and cart drawer come in later steps.
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, ShoppingCart, X } from "lucide-react";
import Logo from "./Logo";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import ThemeToggle from "@/components/theme/ThemeToggle";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/explore" },
  { label: "Creators", href: "/#creators" },
  { label: "Become a Seller", href: "/become-a-seller" },
  { label: "Dashboard", href: "/dashboard/buyer" },
];

export default function Navbar() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  // Logged-in user (null when signed out) - toggles Login/Register vs name + Sign out
  const { data: session } = authClient.useSession();
  const user = session?.user;

  // Real wishlist count (0 for guests), kept in sync by WishlistProvider
  const { count: cartCount } = useWishlist();

  function handleCartClick() {
    if (!user) {
      // Guest: register first, then continue to the wishlist page
      router.push(`/register?redirect=${encodeURIComponent("/dashboard/buyer/wishlist")}`);
    } else {
      router.push("/dashboard/buyer/wishlist");
    }
  }

  async function handleSignOut() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-[60] border-b border-border bg-surface/90 backdrop-blur-[14px]">
      <div className="mx-auto w-[min(1240px,100%-40px)]">
        <div className="flex h-[68px] items-center gap-7">
          <Logo />

          <nav className="mx-auto hidden gap-1 lg:flex" aria-label="Main">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="rounded-[10px] px-[13px] py-[9px] text-[15px] font-semibold text-muted hover:bg-surface2 hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2.5 lg:ml-0">
            <ThemeToggle />
            <button
              type="button"
              aria-label="Open wishlist"
              onClick={handleCartClick}
              className="relative grid h-[42px] w-[42px] place-items-center rounded-xl border border-border bg-surface hover:border-primary hover:text-primary"
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="absolute -right-[7px] -top-[7px] grid h-5 min-w-5 place-items-center rounded-full bg-coral px-[5px] text-[11px] font-extrabold text-white">
                {cartCount}
              </span>
            </button>

            {user ? (
              <>
                <span className="hidden max-w-[140px] truncate text-sm font-bold md:inline">{user.name}</span>
                <Button variant="ghost" size="sm" className="hidden sm:inline-flex" onClick={handleSignOut}>
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild size="sm" className="hidden sm:inline-flex">
                  <Link href="/register">Register</Link>
                </Button>
              </>
            )}

            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMenuOpen((open) => !open)}
              className="grid h-[42px] w-[42px] place-items-center rounded-xl border border-border bg-surface lg:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-border py-3 pb-4 lg:hidden" aria-label="Mobile">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="block rounded-[10px] px-2 py-3 font-bold hover:bg-surface2"
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <button
                type="button"
                onClick={async () => {
                  setMenuOpen(false);
                  await handleSignOut();
                }}
                className="block w-full rounded-[10px] px-2 py-3 text-left font-bold text-coral hover:bg-surface2"
              >
                Sign out ({user.name})
              </button>
            ) : (
              <>
                <Link href="/login" onClick={() => setMenuOpen(false)} className="block rounded-[10px] px-2 py-3 font-bold hover:bg-surface2">
                  Login
                </Link>
                <Link href="/register" onClick={() => setMenuOpen(false)} className="block rounded-[10px] px-2 py-3 font-bold hover:bg-surface2">
                  Register
                </Link>
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
