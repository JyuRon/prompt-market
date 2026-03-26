"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, ShoppingCart, User, Menu, X } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { useAuth } from "@/lib/auth/AuthContext";
import { useCartContext } from "@/lib/context/CartContext";

export function Header() {
  const t = useTranslations("Header");
  const { isLoggedIn, currentUser, login, logout } = useAuth();
  const { count: cartItemCount } = useCartContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    }
    if (isProfileOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isProfileOpen]);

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

          <nav className="hidden md:flex items-center space-x-4">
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

                <div ref={profileRef} className="relative">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-foreground"
                    onClick={() => setIsProfileOpen((prev) => !prev)}
                  >
                    <User className="h-5 w-5" />
                  </Button>

                  {isProfileOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 rounded-md border border-border bg-popover py-1 shadow-lg">
                      <div className="px-3 py-2 text-sm text-muted-foreground">
                        {currentUser?.nickname}
                      </div>
                      <div className="mx-1 my-1 h-px bg-border" />
                      <Link
                        href="/profile"
                        onClick={() => setIsProfileOpen(false)}
                        className="block px-3 py-2 text-sm text-popover-foreground hover:bg-accent transition-colors"
                      >
                        {t("profile")}
                      </Link>
                      {currentUser?.is_admin && (
                        <Link
                          href="/admin/prompts"
                          onClick={() => setIsProfileOpen(false)}
                          className="block px-3 py-2 text-sm text-popover-foreground hover:bg-accent transition-colors"
                        >
                          {t("adminPrompts")}
                        </Link>
                      )}
                      <Link
                        href="/purchase-history"
                        onClick={() => setIsProfileOpen(false)}
                        className="block px-3 py-2 text-sm text-popover-foreground hover:bg-accent transition-colors"
                      >
                        {t("purchaseHistory")}
                      </Link>
                      <div className="mx-1 my-1 h-px bg-border" />
                      <button
                        onClick={() => {
                          logout();
                          setIsProfileOpen(false);
                        }}
                        className="block w-full text-left px-3 py-2 text-sm text-popover-foreground hover:bg-accent transition-colors"
                      >
                        {t("logout")}
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  onClick={() => login(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {t("login")}
                </Button>
                <Button onClick={() => login(false)}>{t("signup")}</Button>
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
                  <button
                    onClick={() => {
                      logout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="block w-full text-left px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
                  >
                    {t("logout")}
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      login(false);
                      setIsMobileMenuOpen(false);
                    }}
                    className="block w-full text-left px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
                  >
                    {t("login")}
                  </button>
                  <button
                    onClick={() => {
                      login(false);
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
