import { getTranslations } from "next-intl/server";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

export default async function PrivacyPage() {
  const t = await getTranslations("Privacy");

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <h1 className="text-3xl font-bold mb-8">{t("title")}</h1>

        <nav className="mb-8 p-4 bg-card rounded-lg">
          <h2 className="font-semibold mb-2 text-sm text-muted-foreground">
            {t("toc")}
          </h2>
          <ul className="space-y-1 text-sm">
            <li>
              <a
                href="#1"
                className="text-muted-foreground hover:text-foreground"
              >
                {t("s1nav")}
              </a>
            </li>
            <li>
              <a
                href="#2"
                className="text-muted-foreground hover:text-foreground"
              >
                {t("s2nav")}
              </a>
            </li>
            <li>
              <a
                href="#3"
                className="text-muted-foreground hover:text-foreground"
              >
                {t("s3nav")}
              </a>
            </li>
            <li>
              <a
                href="#4"
                className="text-muted-foreground hover:text-foreground"
              >
                {t("s4nav")}
              </a>
            </li>
            <li>
              <a
                href="#5"
                className="text-muted-foreground hover:text-foreground"
              >
                {t("s5nav")}
              </a>
            </li>
            <li>
              <a
                href="#6"
                className="text-muted-foreground hover:text-foreground"
              >
                {t("s6nav")}
              </a>
            </li>
          </ul>
        </nav>

        <div className="prose prose-neutral dark:prose-invert max-w-none space-y-8">
          <section id="1">
            <h2 className="text-xl font-bold mb-3">{t("s1h")}</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              {t("s1intro")}
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>{t("s1l1")}</li>
              <li>{t("s1l2")}</li>
              <li>{t("s1l3")}</li>
              <li>{t("s1l4")}</li>
            </ul>
          </section>

          <section id="2">
            <h2 className="text-xl font-bold mb-3">{t("s2h")}</h2>
            <p className="text-muted-foreground leading-relaxed">{t("s2p")}</p>
          </section>

          <section id="3">
            <h2 className="text-xl font-bold mb-3">{t("s3h")}</h2>
            <p className="text-muted-foreground leading-relaxed">{t("s3p")}</p>
          </section>

          <section id="4">
            <h2 className="text-xl font-bold mb-3">{t("s4h")}</h2>
            <p className="text-muted-foreground leading-relaxed">{t("s4p")}</p>
          </section>

          <section id="5">
            <h2 className="text-xl font-bold mb-3">{t("s5h")}</h2>
            <p className="text-muted-foreground leading-relaxed">{t("s5p")}</p>
          </section>

          <section id="6">
            <h2 className="text-xl font-bold mb-3">{t("s6h")}</h2>
            <p className="text-muted-foreground leading-relaxed">{t("s6p")}</p>
          </section>
        </div>

        <div className="text-sm text-muted-foreground mt-12">
          {t("updated")}
        </div>
      </div>

      <Footer />
    </div>
  );
}
