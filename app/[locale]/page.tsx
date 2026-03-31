"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PromptCard } from "@/components/prompt-card";
import { Button } from "@/components/ui/button";
import { useRepository } from "@/lib/context/RepositoryContext";
import { toError } from "@/lib/supabase/errors";
import { useAuth } from "@/lib/auth/AuthContext";
import { useCartContext } from "@/lib/context/CartContext";
import { useFavorites } from "@/hooks/useFavorites";
import type { Prompt } from "@/types";
import { toast } from "sonner";

export default function HomePage() {
  const t = useTranslations("Home");
  const tt = useTranslations("Toast");
  const { promptRepo } = useRepository();
  const { isLoggedIn } = useAuth();
  const { addToCart, isInCart } = useCartContext();
  const [popularPrompts, setPopularPrompts] = useState<Prompt[]>([]);
  const { favorites, toggleFavorite } = useFavorites();

  useEffect(() => {
    async function load() {
      try {
        const results = await promptRepo.search({ sort: "rating" });
        setPopularPrompts(results.slice(0, 8));
      } catch (e) {
        console.error(e);
        toast.error(toError(e).message);
      }
    }
    load();
  }, [promptRepo]);

  const handleAddToCart = async (id: string) => {
    if (!isLoggedIn) {
      toast.error(tt("loginRequired"));
      return;
    }
    await addToCart(id);
    toast.success(tt("addedToCart"));
  };

  const handleToggleFavorite = toggleFavorite;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <section className="py-20 text-center">
        <div className="container mx-auto px-4">
          <h1 className="text-5xl font-bold mb-6 text-balance">
            {t("heroTitle1")}
            <br />
            {t("heroTitle2")}
          </h1>
          <p className="text-xl text-muted-foreground mb-12 text-pretty max-w-2xl mx-auto">
            {t("heroSubtitle")}
          </p>
          <div className="flex justify-center space-x-4">
            <Button size="lg" className="px-8" asChild>
              <Link href="/prompts">{t("ctaBrowse")}</Link>
            </Button>
            <Button variant="outline" size="lg" className="px-8" asChild>
              <Link href="/seller/waitlist">{t("ctaSeller")}</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-3xl font-bold">{t("popularTitle")}</h2>
            <Button
              variant="ghost"
              className="text-muted-foreground hover:text-foreground"
              asChild
            >
              <Link href="/prompts">{t("viewAll")}</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {popularPrompts.map((prompt) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                isFavorited={favorites.includes(prompt.id)}
                isInCart={isInCart(prompt.id)}
                onAddToCart={handleAddToCart}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">10,000+</div>
              <div className="text-muted-foreground">{t("statPrompts")}</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">5,000+</div>
              <div className="text-muted-foreground">{t("statUsers")}</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">98%</div>
              <div className="text-muted-foreground">
                {t("statSatisfaction")}
              </div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">24/7</div>
              <div className="text-muted-foreground">{t("statSupport")}</div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
