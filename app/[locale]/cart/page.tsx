"use client";

import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trash2, ShoppingCart, ArrowRight } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useAuth } from "@/lib/auth/AuthContext";
import { useCartContext } from "@/lib/context/CartContext";
import { toast } from "sonner";

export default function CartPage() {
  const t = useTranslations("Cart");
  const tt = useTranslations("Toast");
  const tc = useTranslations("Common");
  const { isLoggedIn } = useAuth();
  const {
    itemsWithPrompt,
    count,
    totalPrice,
    removeFromCart,
    clearCart,
    checkout,
    isLoading,
  } = useCartContext();
  const router = useRouter();

  const handleCheckout = async () => {
    const success = await checkout();
    if (success) {
      toast.success(tt("paymentComplete"));
      router.push("/purchase-history");
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <ShoppingCart className="h-16 w-16 mx-auto mb-6 text-muted-foreground" />
          <h1 className="text-2xl font-bold mb-4">{t("loginTitle")}</h1>
          <p className="text-muted-foreground mb-8">{t("loginDescription")}</p>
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

        {count === 0 ? (
          <div className="text-center py-20">
            <ShoppingCart className="h-16 w-16 mx-auto mb-6 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-4">{t("empty")}</h2>
            <p className="text-muted-foreground mb-8">{t("emptyHint")}</p>
            <Button asChild>
              <Link href="/prompts">{t("browse")}</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex justify-between items-center mb-4">
                <p className="text-sm text-muted-foreground">
                  {t("totalItems", { count })}
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-red-500"
                  onClick={() => clearCart()}
                >
                  {t("clearAll")}
                </Button>
              </div>

              {itemsWithPrompt.map((item) => {
                if (!item.prompt) return null;
                const p = item.prompt;
                return (
                  <div
                    key={item.prompt_id}
                    className="flex items-center gap-4 bg-card rounded-lg p-4"
                  >
                    <div className="w-20 h-20 rounded-md overflow-hidden bg-muted shrink-0">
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
                          by {p.author.nickname}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-semibold">
                        {p.price === 0
                          ? tc("free")
                          : `${tc("currency")}${p.price.toLocaleString()}`}
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-red-500"
                        onClick={() => removeFromCart(p.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-24 bg-card rounded-lg p-6 space-y-4">
                <h3 className="font-semibold text-lg">{t("summaryTitle")}</h3>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>{t("itemCount")}</span>
                  <span>{t("countItems", { count })}</span>
                </div>
                <div className="border-t border-border pt-4">
                  <div className="flex justify-between font-bold text-lg">
                    <span>{t("totalAmount")}</span>
                    <span>
                      {tc("currency")}
                      {totalPrice.toLocaleString()}
                    </span>
                  </div>
                </div>
                <Button className="w-full" size="lg" onClick={handleCheckout}>
                  {t("checkout")}
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
