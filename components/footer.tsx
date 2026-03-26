"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function Footer() {
  const t = useTranslations("Footer");
  const year = new Date().getFullYear();

  return (
    <footer className="py-16 border-t border-border">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-bold text-lg mb-4">PromptMarket</h3>
            <p className="text-muted-foreground">{t("tagline")}</p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">{t("service")}</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <Link
                  href="/prompts"
                  className="hover:text-foreground transition-colors"
                >
                  {t("buyPrompts")}
                </Link>
              </li>
              <li>
                <Link
                  href="/seller/waitlist"
                  className="hover:text-foreground transition-colors"
                >
                  {t("sellerApply")}
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">{t("support")}</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <Link
                  href="/prompts"
                  className="hover:text-foreground transition-colors"
                >
                  {t("help")}
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">{t("legal")}</h4>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <Link
                  href="/terms"
                  className="hover:text-foreground transition-colors"
                >
                  {t("terms")}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-foreground transition-colors"
                >
                  {t("privacy")}
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border mt-12 pt-8 text-center text-muted-foreground">
          <p>{t("copyright", { year })}</p>
        </div>
      </div>
    </footer>
  );
}
