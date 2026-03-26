"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Eye, ShoppingBag } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { useRepository } from "@/lib/context/RepositoryContext";
import type { Purchase, Prompt } from "@/types";

interface PurchaseWithPrompt extends Purchase {
  prompt: Prompt | null;
}

export default function PurchaseHistoryPage() {
  const t = useTranslations("PurchaseHistory");
  const tc = useTranslations("Common");
  const locale = useLocale();
  const { isLoggedIn, currentUser } = useAuth();
  const { purchaseRepo, promptRepo } = useRepository();
  const [purchases, setPurchases] = useState<PurchaseWithPrompt[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!currentUser) {
        setIsLoading(false);
        return;
      }
      const items = await purchaseRepo.getByUserId(currentUser.id);
      const withPrompts = await Promise.all(
        items.map(async (purchase) => ({
          ...purchase,
          prompt: await promptRepo.getById(purchase.prompt_id),
        })),
      );
      setPurchases(withPrompts);
      setIsLoading(false);
    }
    load();
  }, [currentUser, purchaseRepo, promptRepo]);

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">{t("loginTitle")}</h1>
          <p className="text-muted-foreground">{t("loginDescription")}</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">{t("title")}</h1>

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        ) : purchases.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingBag className="h-16 w-16 mx-auto mb-6 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-4">{t("emptyTitle")}</h2>
            <p className="text-muted-foreground mb-8">{t("emptyHint")}</p>
            <Button asChild>
              <Link href="/prompts">{t("browse")}</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {purchases.map((purchase) => {
              const p = purchase.prompt;
              if (!p) return null;
              return (
                <div
                  key={purchase.id}
                  className="flex items-center gap-4 bg-card rounded-lg p-4"
                >
                  <div className="w-16 h-16 rounded-md overflow-hidden bg-muted shrink-0">
                    {p.image_urls[0] ? (
                      <img
                        src={p.image_urls[0]}
                        alt={p.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                        No Image
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/prompt/${p.id}`}
                      className="font-semibold text-sm hover:text-primary line-clamp-1"
                    >
                      {p.title}
                    </Link>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-xs">
                        {p.category}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(purchase.created_at).toLocaleDateString(
                          locale === "ko" ? "ko-KR" : "en-US",
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-semibold text-sm">
                      {p.price === 0
                        ? tc("free")
                        : `${tc("currency")}${p.price.toLocaleString()}`}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      asChild
                    >
                      <Link href={`/prompt/${p.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                    {p.file_url && (
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Download className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
