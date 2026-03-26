"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Eye, Download, Star } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthContext";
import { useRepository } from "@/lib/context/RepositoryContext";
import type { Prompt, PromptCategory } from "@/types";
import { PROMPT_CATEGORIES } from "@/types";
import { toast } from "sonner";

const EMPTY_FORM = {
  title: "",
  description: "",
  price: 0,
  prompt_text: "",
  image_urls: "",
  tags: "",
  category: "AI Art" as PromptCategory,
};

export default function AdminPromptsPage() {
  const t = useTranslations("Admin");
  const tt = useTranslations("Toast");
  const tc = useTranslations("Common");
  const { isLoggedIn, currentUser } = useAuth();
  const { promptRepo } = useRepository();
  const router = useRouter();

  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (isLoggedIn && !currentUser?.is_admin) {
      router.push("/");
    }
  }, [isLoggedIn, currentUser, router]);

  useEffect(() => {
    loadPrompts();
  }, [promptRepo]);

  async function loadPrompts() {
    const all = await promptRepo.search({});
    setPrompts(all);
  }

  if (!isLoggedIn || !currentUser?.is_admin) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-bold mb-4">{t("accessDenied")}</h1>
          <p className="text-muted-foreground">{t("adminOnly")}</p>
        </div>
        <Footer />
      </div>
    );
  }

  const totalViews = prompts.reduce((s, p) => s + p.view_count, 0);
  const totalDownloads = prompts.reduce((s, p) => s + p.download_count, 0);
  const avgRating =
    prompts.length > 0
      ? (prompts.reduce((s, p) => s + p.rating, 0) / prompts.length).toFixed(1)
      : "0";

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (prompt: Prompt) => {
    setEditingId(prompt.id);
    setForm({
      title: prompt.title,
      description: prompt.description,
      price: prompt.price,
      prompt_text: prompt.prompt_text,
      image_urls: prompt.image_urls.join(", "),
      tags: prompt.tags.join(", "),
      category: prompt.category,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      title: form.title,
      description: form.description,
      price: Number(form.price),
      prompt_text: form.prompt_text,
      image_urls: form.image_urls
        .split(",")
        .map((u) => u.trim())
        .filter(Boolean),
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      category: form.category,
      rating: 0,
      review_count: 0,
      download_count: 0,
      view_count: 0,
      file_url: null,
      is_published: true,
      author: {
        id: currentUser.id,
        nickname: currentUser.nickname,
        avatar_url: null,
      },
    };

    if (editingId) {
      await promptRepo.update(editingId, data);
      toast.success(tt("promptUpdated"));
    } else {
      await promptRepo.create(data);
      toast.success(tt("promptCreated"));
    }
    setIsDialogOpen(false);
    loadPrompts();
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("confirmDelete"))) return;
    await promptRepo.delete(id);
    toast.success(tt("promptDeleted"));
    loadPrompts();
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">{t("title")}</h1>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleOpenCreate}>
                <Plus className="h-4 w-4 mr-2" />
                {t("newPrompt")}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingId ? t("modalEdit") : t("modalCreate")}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>{t("labelTitle")}</Label>
                  <Input
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    required
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>{t("labelDescription")}</Label>
                  <Textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    required
                    className="mt-1"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>{t("labelPrice")}</Label>
                    <Input
                      type="number"
                      min={0}
                      value={form.price}
                      onChange={(e) =>
                        setForm({ ...form, price: Number(e.target.value) })
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>{t("labelCategory")}</Label>
                    <Select
                      value={form.category}
                      onValueChange={(v) =>
                        setForm({ ...form, category: v as PromptCategory })
                      }
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PROMPT_CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label>{t("labelBody")}</Label>
                  <Textarea
                    value={form.prompt_text}
                    onChange={(e) =>
                      setForm({ ...form, prompt_text: e.target.value })
                    }
                    required
                    rows={6}
                    className="mt-1 font-mono text-sm"
                  />
                </div>
                <div>
                  <Label>{t("labelImages")}</Label>
                  <Input
                    value={form.image_urls}
                    onChange={(e) =>
                      setForm({ ...form, image_urls: e.target.value })
                    }
                    placeholder="https://example.com/img1.jpg, https://..."
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>{t("labelTags")}</Label>
                  <Input
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                    placeholder={t("tagsPlaceholder")}
                    className="mt-1"
                  />
                </div>
                <Button type="submit" className="w-full">
                  {editingId ? t("submitEdit") : t("submitCreate")}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-card rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">{prompts.length}</div>
            <div className="text-sm text-muted-foreground">
              {t("statTotal")}
            </div>
          </div>
          <div className="bg-card rounded-lg p-4 text-center">
            <div className="text-2xl font-bold flex items-center justify-center gap-1">
              <Eye className="h-5 w-5" /> {totalViews.toLocaleString()}
            </div>
            <div className="text-sm text-muted-foreground">
              {t("statViews")}
            </div>
          </div>
          <div className="bg-card rounded-lg p-4 text-center">
            <div className="text-2xl font-bold flex items-center justify-center gap-1">
              <Download className="h-5 w-5" /> {totalDownloads.toLocaleString()}
            </div>
            <div className="text-sm text-muted-foreground">
              {t("statDownloads")}
            </div>
          </div>
          <div className="bg-card rounded-lg p-4 text-center">
            <div className="text-2xl font-bold flex items-center justify-center gap-1">
              <Star className="h-5 w-5 text-yellow-400" /> {avgRating}
            </div>
            <div className="text-sm text-muted-foreground">
              {t("statRating")}
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4">{t("thTitle")}</th>
                  <th className="text-left p-4">{t("thCategory")}</th>
                  <th className="text-right p-4">{t("thPrice")}</th>
                  <th className="text-right p-4">{t("thRating")}</th>
                  <th className="text-right p-4">{t("thViews")}</th>
                  <th className="text-right p-4">{t("thActions")}</th>
                </tr>
              </thead>
              <tbody>
                {prompts.map((prompt) => (
                  <tr
                    key={prompt.id}
                    className="border-b border-border hover:bg-accent/50"
                  >
                    <td className="p-4 font-medium max-w-xs truncate">
                      {prompt.title}
                    </td>
                    <td className="p-4">
                      <Badge variant="secondary" className="text-xs">
                        {prompt.category}
                      </Badge>
                    </td>
                    <td className="p-4 text-right">
                      {prompt.price === 0
                        ? tc("free")
                        : `${tc("currency")}${prompt.price.toLocaleString()}`}
                    </td>
                    <td className="p-4 text-right">{prompt.rating}</td>
                    <td className="p-4 text-right">
                      {prompt.view_count.toLocaleString()}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleOpenEdit(prompt)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-500 hover:text-red-400"
                          onClick={() => handleDelete(prompt.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
