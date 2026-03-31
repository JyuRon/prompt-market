"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { UserButton } from "@clerk/nextjs";
import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, ShoppingCart, Menu, X } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { useAuth } from "@/lib/auth/AuthContext";
import { useCartContext } from "@/lib/context/CartContext";

export function Header() {
  const t = useTranslations("Header");
  const { isLoggedIn, currentUser } = useAuth();
  const { count: cartItemCount } = useCartContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/prompts?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <span className="font-bold text-xl text-foreground">
              PromptMarket
            </span>
          </Link>

          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-md mx-8"
          >
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder={t("searchPlaceholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </form>

          <nav className="hidden md:flex items-center gap-3">
            <Link
              href="/prompts"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              {t("navPrompts")}
            </Link>

            <LocaleSwitcher />
            <ModeToggle />

            {isLoggedIn ? (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative text-muted-foreground hover:text-foreground"
                  asChild
                >
                  <Link href="/cart">
                    <ShoppingCart className="h-5 w-5" />
                    {cartItemCount > 0 && (
                      <Badge
                        variant="destructive"
                        className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                      >
                        {cartItemCount}
                      </Badge>
                    )}
                  </Link>
                </Button>

                <Link
                  href="/profile"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {t("profile")}
                </Link>
                <Link
                  href="/purchase-history"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  {t("purchaseHistory")}
                </Link>
                {currentUser?.is_admin && (
                  <Link
                    href="/admin/prompts"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {t("adminPrompts")}
                  </Link>
                )}

                <UserButton />
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  onClick={() => router.push("/auth/login")}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {t("login")}
                </Button>
                <Button onClick={() => router.push("/auth/signup")}>
                  {t("signup")}
                </Button>
              </>
            )}
          </nav>

          <div className="flex md:hidden items-center space-x-2">
            <LocaleSwitcher />
            <ModeToggle />
            {isLoggedIn && (
              <Button
                variant="ghost"
                size="icon"
                className="relative text-muted-foreground hover:text-foreground"
                asChild
              >
                <Link href="/cart">
                  <ShoppingCart className="h-5 w-5" />
                  {cartItemCount > 0 && (
                    <Badge
                      variant="destructive"
                      className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                    >
                      {cartItemCount}
                    </Badge>
                  )}
                </Link>
              </Button>
            )}
            {isLoggedIn && <UserButton />}
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border py-4">
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder={t("searchPlaceholder")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </form>

            <div className="space-y-2">
              <Link
                href="/prompts"
                className="block px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t("navPrompts")}
              </Link>

              {isLoggedIn ? (
                <>
                  <Link
                    href="/profile"
                    className="block px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {t("profile")}
                  </Link>
                  {currentUser?.is_admin && (
                    <Link
                      href="/admin/prompts"
                      className="block px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {t("adminPrompts")}
                    </Link>
                  )}
                  <Link
                    href="/purchase-history"
                    className="block px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {t("purchaseHistory")}
                  </Link>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      router.push("/auth/login");
                      setIsMobileMenuOpen(false);
                    }}
                    className="block w-full text-left px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
                  >
                    {t("login")}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      router.push("/auth/signup");
                      setIsMobileMenuOpen(false);
                    }}
                    className="block w-full text-left px-3 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md transition-colors"
                  >
                    {t("signup")}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
