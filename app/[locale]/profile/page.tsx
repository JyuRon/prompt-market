"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { toast } from "sonner";

export default function ProfilePage() {
  const t = useTranslations("Profile");
  const tt = useTranslations("Toast");
  const { isLoggedIn, currentUser, updateProfile } = useAuth();
  const [nickname, setNickname] = useState(currentUser?.nickname || "");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (currentUser?.nickname) setNickname(currentUser.nickname);
  }, [currentUser]);

  if (!isLoggedIn || !currentUser) {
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (nickname.trim().length < 2) {
      toast.error(tt("nicknameMin"));
      return;
    }
    if (nickname.trim().length > 20) {
      toast.error(tt("nicknameMax"));
      return;
    }
    if (/[!@#$%^&*()+=\[\]{};':"\\|,.<>\/?]/.test(nickname)) {
      toast.error(tt("nicknameChars"));
      return;
    }

    setIsSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    updateProfile({ nickname: nickname.trim() });
    setIsSaving(false);
    toast.success(tt("profileSaved"));
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <h1 className="text-3xl font-bold mb-8">{t("title")}</h1>

        <div className="bg-card rounded-lg p-6">
          <div className="flex items-center gap-4 mb-8">
            <Avatar className="h-20 w-20">
              <AvatarFallback className="bg-muted text-2xl">
                <User className="h-8 w-8" />
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-semibold">{currentUser.nickname}</h2>
              <p className="text-sm text-muted-foreground">
                {currentUser.email}
              </p>
              {currentUser.is_admin && (
                <span className="text-xs text-yellow-500">
                  {t("adminBadge")}
                </span>
              )}
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            <div>
              <Label htmlFor="email" className="text-muted-foreground">
                {t("email")}
              </Label>
              <Input
                id="email"
                value={currentUser.email}
                disabled
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="nickname">{t("nickname")}</Label>
              <Input
                id="nickname"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={t("nicknamePlaceholder")}
                className="mt-1"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {t("nicknameHint")}
              </p>
            </div>

            <div>
              <Label className="text-muted-foreground">{t("avatar")}</Label>
              <div className="flex items-center gap-4 mt-1">
                <Button type="button" variant="outline" disabled>
                  {t("avatarUpload")}
                </Button>
              </div>
            </div>

            <Button type="submit" disabled={isSaving} className="w-full">
              {isSaving ? t("saving") : t("save")}
            </Button>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
}
