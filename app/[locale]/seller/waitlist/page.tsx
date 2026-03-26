"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckCircle } from "lucide-react";
import { useRepository } from "@/lib/context/RepositoryContext";
import { PROMPT_CATEGORIES } from "@/types";
import { toast } from "sonner";

export default function SellerWaitlistPage() {
  const t = useTranslations("Seller");
  const tt = useTranslations("Toast");
  const { sellerWaitlistRepo } = useRepository();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [introduction, setIntroduction] = useState("");

  const toggleCategory = (cat: string) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      toast.error(tt("sellerRequired"));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error(tt("sellerEmail"));
      return;
    }
    if (categories.length === 0) {
      toast.error(tt("sellerCategory"));
      return;
    }

    setIsSubmitting(true);

    const alreadySubmitted = await sellerWaitlistRepo.hasSubmitted(email);
    if (alreadySubmitted) {
      toast.error(tt("sellerDuplicate"));
      setIsSubmitting(false);
      return;
    }

    await sellerWaitlistRepo.create({
      name: name.trim(),
      email: email.trim(),
      portfolio_url: portfolioUrl.trim(),
      categories,
      introduction: introduction.trim(),
    });

    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center max-w-lg">
          <CheckCircle className="h-16 w-16 mx-auto mb-6 text-green-500" />
          <h1 className="text-3xl font-bold mb-4">{t("successTitle")}</h1>
          <p className="text-muted-foreground">{t("successBody")}</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-3xl font-bold mb-4">{t("title")}</h1>
        <p className="text-muted-foreground mb-8">{t("subtitle")}</p>

        <form
          onSubmit={handleSubmit}
          className="bg-card rounded-lg p-6 space-y-6"
        >
          <div>
            <Label htmlFor="name">{t("name")}</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="email">{t("email")}</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="portfolio">{t("portfolio")}</Label>
            <Input
              id="portfolio"
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1"
            />
          </div>

          <div>
            <Label>{t("categories")}</Label>
            <div className="grid grid-cols-2 gap-3 mt-2">
              {PROMPT_CATEGORIES.map((cat) => (
                <label
                  key={cat}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Checkbox
                    checked={categories.includes(cat)}
                    onCheckedChange={() => toggleCategory(cat)}
                  />
                  <span className="text-sm">{cat}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="introduction">{t("introduction")}</Label>
            <Textarea
              id="introduction"
              value={introduction}
              onChange={(e) => setIntroduction(e.target.value)}
              rows={4}
              placeholder={t("introPlaceholder")}
              className="mt-1"
            />
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? t("submitting") : t("submit")}
          </Button>
        </form>
      </div>

      <Footer />
    </div>
  );
}
