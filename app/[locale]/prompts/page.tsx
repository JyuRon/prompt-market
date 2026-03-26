"use client";

import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PromptCard } from "@/components/prompt-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Search } from "lucide-react";
import { useRepository } from "@/lib/context/RepositoryContext";
import { useAuth } from "@/lib/auth/AuthContext";
import { useCartContext } from "@/lib/context/CartContext";
import { useFavorites } from "@/hooks/useFavorites";
import type { Prompt, PromptCategory, SortOption } from "@/types";
import { PROMPT_CATEGORIES } from "@/types";
import { toast } from "sonner";

const ITEMS_PER_PAGE = 12;

export default function PromptsPage() {
  const t = useTranslations("Prompts");
  const tt = useTranslations("Toast");
  const searchParams = useSearchParams();
  const router = useRouter();
  const { promptRepo } = useRepository();
  const { isLoggedIn } = useAuth();
  const { addToCart, isInCart } = useCartContext();

  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { favorites, toggleFavorite } = useFavorites();

  const searchQuery = searchParams.get("search") || "";
  const categoryFilter =
    (searchParams.get("category") as PromptCategory) || undefined;
  const sortOption = (searchParams.get("sort") as SortOption) || "popular";
  const currentPage = Number(searchParams.get("page") || "1");

  const updateParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      });
      if (updates.page === undefined && !("page" in updates)) {
        params.set("page", "1");
      }
      router.push(`/prompts?${params.toString()}`);
    },
    [searchParams, router],
  );

  useEffect(() => {
    async function load() {
      setIsLoading(true);
      const results = await promptRepo.search({
        query: searchQuery || undefined,
        category: categoryFilter,
        sort: sortOption,
      });
      setPrompts(results);
      setIsLoading(false);
    }
    load();
  }, [promptRepo, searchQuery, categoryFilter, sortOption]);

  const totalPages = Math.ceil(prompts.length / ITEMS_PER_PAGE);
  const paginatedPrompts = prompts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const handleAddToCart = async (id: string) => {
    if (!isLoggedIn) {
      toast.error(tt("loginRequired"));
      return;
    }
    await addToCart(id);
    toast.success(tt("addedToCart"));
  };

  const [localSearch, setLocalSearch] = useState(searchQuery);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ search: localSearch || undefined, page: "1" });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">{t("title")}</h1>

        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <form onSubmit={handleSearchSubmit} className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("searchPlaceholder")}
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </form>

          <Select
            value={categoryFilter || "all"}
            onValueChange={(v) =>
              updateParams({ category: v === "all" ? undefined : v, page: "1" })
            }
          >
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder={t("category")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("categoryAll")}</SelectItem>
              {PROMPT_CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={sortOption}
            onValueChange={(v) => updateParams({ sort: v, page: "1" })}
          >
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder={t("sort")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="popular">{t("sortPopular")}</SelectItem>
              <SelectItem value="newest">{t("sortNewest")}</SelectItem>
              <SelectItem value="price_asc">{t("sortPriceAsc")}</SelectItem>
              <SelectItem value="price_desc">{t("sortPriceDesc")}</SelectItem>
              <SelectItem value="rating">{t("sortRating")}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : paginatedPrompts.length === 0 ? (
          <div className="text-center py-20">
            <div className="flex justify-center mb-6">
              <Search className="h-12 w-12 text-muted-foreground" />
            </div>
            {searchQuery ? (
              <p className="text-muted-foreground text-lg mb-2">
                {t("emptyForQuery", { query: searchQuery })}
              </p>
            ) : (
              <p className="text-muted-foreground text-lg mb-2">{t("empty")}</p>
            )}
            {categoryFilter && (
              <p className="text-muted-foreground text-sm mb-4">
                {t("categoryLabel", { category: categoryFilter })}
              </p>
            )}
            <p className="text-muted-foreground text-sm mb-6">
              {t("emptyHint")}
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setLocalSearch("");
                router.push("/prompts");
              }}
            >
              {t("resetFilters")}
            </Button>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-4">
              {t("totalCount", { count: prompts.length })}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {paginatedPrompts.map((prompt) => (
                <PromptCard
                  key={prompt.id}
                  prompt={prompt}
                  isFavorited={favorites.includes(prompt.id)}
                  isInCart={isInCart(prompt.id)}
                  searchQuery={searchQuery}
                  onAddToCart={handleAddToCart}
                  onToggleFavorite={toggleFavorite}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-12">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() =>
                    updateParams({ page: String(currentPage - 1) })
                  }
                >
                  {t("prev")}
                </Button>
                {Array.from({ length: totalPages }).map((_, i) => (
                  <Button
                    key={i}
                    variant={currentPage === i + 1 ? "default" : "outline"}
                    size="sm"
                    onClick={() => updateParams({ page: String(i + 1) })}
                  >
                    {i + 1}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    updateParams({ page: String(currentPage + 1) })
                  }
                >
                  {t("next")}
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}
