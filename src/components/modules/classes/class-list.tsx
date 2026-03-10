import { useState } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Pencil, Trash2, School, Users, BookOpen } from "lucide-react";
import { toast } from "sonner";
import { EntityLink } from "@/components/shared/entity-link";

const COLORS = [
  "#3b82f6", "#ef4444", "#22c55e", "#f59e0b", "#8b5cf6",
  "#ec4899", "#06b6d4", "#f97316",
];

interface ClassItem {
  id: string;
  name: string;
  subject: string | null;
  description: string | null;
  color: string | null;
  academicYear: string | null;
  term: string | null;
  _count: { enrollments: number; lessons: number };
}

export function ClassList({
  classes,
  onRefresh,
}: {
  classes: ClassItem[];
  onRefresh: () => void;
}) {
  const t = useTranslations("classes");
  const ct = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get("name") as string,
      subject: formData.get("subject") as string,
      description: formData.get("description") as string,
      color: selectedColor,
      academicYear: formData.get("academicYear") as string,
      term: formData.get("term") as string,
    };

    try {
      if (editingId) {
        await window.api.classes.update(editingId, data);
        toast.success("Updated");
      } else {
        await window.api.classes.create(data);
        toast.success("Created");
      }
      setOpen(false);
      setEditingId(null);
      onRefresh();
    } catch {
      toast.error("Error");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this class?")) return;
    await window.api.classes.delete(id);
    toast.success("Deleted");
    onRefresh();
  }

  function openEdit(cls: ClassItem) {
    setEditingId(cls.id);
    setSelectedColor(cls.color || COLORS[0]);
    setOpen(true);
  }

  const editingClass = editingId ? classes.find((c) => c.id === editingId) : null;

  return (
    <>
      <div className="flex items-center gap-3">
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditingId(null); }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              {t("addClass")}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? t("editClass") : t("addClass")}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>{t("name")}</Label>
                <Input name="name" required defaultValue={editingClass?.name ?? ""} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t("subject")}</Label>
                  <Input name="subject" defaultValue={editingClass?.subject ?? ""} />
                </div>
                <div className="space-y-2">
                  <Label>{t("color")}</Label>
                  <div className="flex gap-2">
                    {COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`h-8 w-8 rounded-full border-2 ${selectedColor === c ? "border-foreground" : "border-transparent"}`}
                        style={{ backgroundColor: c }}
                        onClick={() => setSelectedColor(c)}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t("academicYear")}</Label>
                  <Input name="academicYear" defaultValue={editingClass?.academicYear ?? ""} />
                </div>
                <div className="space-y-2">
                  <Label>{t("term")}</Label>
                  <Input name="term" defaultValue={editingClass?.term ?? ""} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>{t("description")}</Label>
                <Textarea name="description" defaultValue={editingClass?.description ?? ""} />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>{ct("cancel")}</Button>
                <Button type="submit">{ct("save")}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {classes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
          <School className="mb-4 h-12 w-12" />
          <p>{t("noClasses")}</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {classes.map((cls) => (
            <Card key={cls.id} className="relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: cls.color || COLORS[0] }} />
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">
                      <EntityLink moduleId="classes" to={`/classes/${cls.id}`} className="hover:underline">
                        {cls.name}
                      </EntityLink>
                    </CardTitle>
                    <CardDescription>{cls.subject || ""}</CardDescription>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(cls)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(cls.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" />{t("studentCount", { count: cls._count.enrollments })}</span>
                  <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" />{cls._count.lessons} lessons</span>
                </div>
                {(cls.academicYear || cls.term) && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    {[cls.academicYear, cls.term].filter(Boolean).join(" - ")}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
