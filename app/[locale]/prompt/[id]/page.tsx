"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Star,
  ShoppingCart,
  Download,
  Copy,
  Eye,
  ArrowLeft,
  Lock,
} from "lucide-react";
import { useRepository } from "@/lib/context/RepositoryContext";
import { useAuth } from "@/lib/auth/AuthContext";
import { useCartContext } from "@/lib/context/CartContext";
import type { Prompt } from "@/types";
import { toast } from "sonner";

export default function PromptDetailPage() {
  const t = useTranslations("PromptDetail");
  const tt = useTranslations("Toast");
  const tc = useTranslations("Common");
  const tcp = useTranslations("PromptCard");
  const params = useParams();
  const router = useRouter();
  const { promptRepo, purchaseRepo } = useRepository();
  const { isLoggedIn, currentUser } = useAuth();
  const { addToCart, isInCart, buyNow } = useCartContext();

  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const promptId = params.id as string;

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      const data = await promptRepo.getById(promptId);
      if (!data) {
        setNotFound(true);
        setIsLoading(false);
        return;
      }
      setPrompt(data);

      if (currentUser) {
        const purchased = await purchaseRepo.hasUserPurchased(
          currentUser.id,
          promptId,
        );
        setHasPurchased(purchased);
      }
      setIsLoading(false);
    }
    load();
  }, [promptRepo, purchaseRepo, promptId, currentUser]);

  const handleAddToCart = async () => {
    if (!isLoggedIn) {
      toast.error(tt("loginRequired"));
      return;
    }
    await addToCart(promptId);
    toast.success(tt("addedToCart"));
  };

  const handleBuyNow = async () => {
    if (!isLoggedIn || !currentUser) {
      toast.error(tt("loginRequired"));
      return;
    }
    await buyNow(promptId);
    setHasPurchased(true);
    toast.success(tt("purchaseComplete"));
  };

  const handleCopyPrompt = () => {
    if (prompt?.prompt_text) {
      navigator.clipboard.writeText(prompt.prompt_text);
      toast.success(tt("copied"));
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/3" />
            <div className="h-64 bg-muted rounded" />
            <div className="h-4 bg-muted rounded w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl font-bold mb-4">404</h1>
          <p className="text-muted-foreground mb-8">{t("notFoundTitle")}</p>
          <Button onClick={() => router.push("/prompts")}>
            {t("backToList")}
          </Button>
        </div>
      </div>
    );
  }

  if (!prompt) return null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          className="mb-6 text-muted-foreground hover:text-foreground"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("back")}
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {prompt.image_urls.length > 0 && (
              <div className="aspect-video rounded-lg overflow-hidden bg-card">
                <img
                  src={prompt.image_urls[0]}
                  alt={prompt.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div>
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="secondary">{prompt.category}</Badge>
                {prompt.tags.map((tag) => (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>

              <h1 className="text-3xl font-bold mb-4">{prompt.title}</h1>

              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
                <span className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  {prompt.rating} ({prompt.review_count.toLocaleString()}{" "}
                  {tc("review")})
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="h-4 w-4" />
                  {prompt.view_count.toLocaleString()} {tc("views")}
                </span>
                <span className="flex items-center gap-1">
                  <Download className="h-4 w-4" />
                  {prompt.download_count.toLocaleString()} {tc("downloads")}
                </span>
              </div>

              <p className="text-muted-foreground mb-8">{prompt.description}</p>

              <div className="bg-card rounded-lg p-6">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  {hasPurchased ? (
                    t("promptBody")
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      {t("promptBodyLocked")}
                    </>
                  )}
                </h3>
                {hasPurchased ? (
                  <div>
                    <pre className="whitespace-pre-wrap text-sm text-muted-foreground bg-muted p-4 rounded-md mb-4 font-mono">
                      {prompt.prompt_text}
                    </pre>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleCopyPrompt}>
                        <Copy className="h-4 w-4 mr-2" />
                        {t("copy")}
                      </Button>
                      {prompt.file_url && (
                        <Button size="sm" variant="outline">
                          <Download className="h-4 w-4 mr-2" />
                          {t("downloadFile")}
                        </Button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="relative">
                    <div className="blur-sm select-none text-sm text-muted-foreground bg-muted p-4 rounded-md font-mono">
                      {prompt.prompt_text.slice(0, 100)}...
                      {"\n\n"}
                      {t("lockedHint")}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-card rounded-lg p-6 space-y-4">
              <div className="text-center">
                <div className="text-3xl font-bold mb-1">
                  {prompt.price === 0
                    ? tc("free")
                    : `${tc("currency")}${prompt.price.toLocaleString()}`}
                </div>
              </div>

              <div className="text-sm text-muted-foreground">
                <p>by {prompt.author.nickname}</p>
              </div>

              {hasPurchased ? (
                <div className="text-center text-green-500 font-semibold py-2">
                  {t("purchased")}
                </div>
              ) : (
                <div className="space-y-3">
                  <Button
                    className="w-full"
                    disabled={isInCart(promptId)}
                    onClick={handleAddToCart}
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    {isInCart(promptId) ? tcp("inCart") : tcp("addToCart")}
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={handleBuyNow}
                  >
                    {t("buyNow")}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
