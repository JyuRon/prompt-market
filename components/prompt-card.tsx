"use client";

import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Prompt } from "@/types";

function highlightText(text: string, query?: string): ReactNode {
  if (!query?.trim()) return text;

  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);

  if (parts.length === 1) return text;

  return parts.map((part, i) =>
    regex.test(part) ? (
      <mark key={i} className="bg-yellow-400/30 text-inherit rounded-sm px-0.5">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

interface PromptCardProps {
  prompt: Prompt;
  isFavorited?: boolean;
  isInCart?: boolean;
  searchQuery?: string;
  onAddToCart?: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
}

export function PromptCard({
  prompt,
  isFavorited = false,
  isInCart = false,
  searchQuery,
  onAddToCart,
  onToggleFavorite,
}: PromptCardProps) {
  const t = useTranslations("PromptCard");
  const tc = useTranslations("Common");
  const {
    id,
    title,
    description,
    price,
    category,
    rating,
    review_count,
    author,
    image_urls,
  } = prompt;
  const thumbnail = image_urls[0] ?? null;

  return (
    <Card className="group hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="p-0">
        <div className="relative aspect-video bg-muted rounded-t-lg overflow-hidden">
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
              <span className="text-muted-foreground text-sm">
                {t("preview")}
              </span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            className={`absolute top-2 right-2 h-8 w-8 ${
              isFavorited ? "text-red-500" : "text-foreground"
            } hover:text-red-500`}
            onClick={(e) => {
              e.preventDefault();
              onToggleFavorite?.(id);
            }}
          >
            <Heart className={`h-4 w-4 ${isFavorited ? "fill-current" : ""}`} />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <Badge variant="secondary" className="text-xs">
            {category}
          </Badge>
          <div className="flex items-center space-x-1">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span className="text-xs text-muted-foreground">
              {rating} ({review_count.toLocaleString()})
            </span>
          </div>
        </div>

        <Link href={`/prompt/${id}`}>
          <h3 className="font-semibold text-sm mb-2 line-clamp-2 hover:text-primary transition-colors">
            {highlightText(title, searchQuery)}
          </h3>
        </Link>

        <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
          {highlightText(description, searchQuery)}
        </p>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>by {author.nickname}</span>
          <span className="font-semibold text-foreground">
            {price === 0
              ? tc("free")
              : `${tc("currency")}${price.toLocaleString()}`}
          </span>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button
          className="w-full"
          size="sm"
          variant={isInCart ? "secondary" : "default"}
          disabled={isInCart}
          onClick={(e) => {
            e.preventDefault();
            onAddToCart?.(id);
          }}
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          {isInCart ? t("inCart") : t("addToCart")}
        </Button>
      </CardFooter>
    </Card>
  );
}
