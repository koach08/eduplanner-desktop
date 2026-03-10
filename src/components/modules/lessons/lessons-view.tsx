import { useState } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, BookOpen, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { EntityLink } from "@/components/shared/entity-link";

const STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-gray-100 text-gray-700", PLANNED: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-green-100 text-green-700", CANCELLED: "bg-red-100 text-red-700",
};

interface LessonItem {
  id: string; title: string; description: string | null; objectives: string | null;
  materials: string | null; procedure: string | null; unitName: string | null;
  duration: number | null; date: Date | string | null; status: string;
  classId: string | null; class: { name: string; color: string | null } | null;
}
interface ClassItem { id: string; name: string; }

export function LessonsView({ classes, lessons, onRefresh }: { classes: ClassItem[]; lessons: LessonItem[]; onRefresh: () => void }) {
  const t = useTranslations("lessons");
  const ct = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const editingLesson = editingId ? lessons.find((l) => l.id === editingId) : null;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title") as string,
      classId: (formData.get("classId") as string) || undefined,
      objectives: formData.get("objectives") as string,
      materials: formData.get("materials") as string,
      procedure: formData.get("procedure") as string,
      unitName: formData.get("unitName") as string,
      duration: Number(formData.get("duration")) || undefined,
      date: (formData.get("date") as string) || undefined,
      status: formData.get("status") as string,
    };
    try {
      if (editingId) { await window.api.lessons.update(editingId, data); toast.success("Updated"); }
      else { await window.api.lessons.create(data); toast.success("Created"); }
      setOpen(false); setEditingId(null); onRefresh();
    } catch { toast.error("Error"); }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this lesson?")) return;
    await window.api.lessons.delete(id); toast.success("Deleted"); onRefresh();
  }

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditingId(null); }}>
        <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />{t("addLesson")}</Button></DialogTrigger>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingId ? ct("edit") : t("addLesson")}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>{t("lessonTitle")}</Label><Input name="title" required defaultValue={editingLesson?.title ?? ""} /></div>
              <div className="space-y-2">
                <Label>Class</Label>
                <select name="classId" className="w-full rounded-md border px-3 py-2 text-sm" defaultValue={editingLesson?.classId ?? ""}>
                  <option value="">--</option>
                  {classes.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2"><Label>{t("unit")}</Label><Input name="unitName" defaultValue={editingLesson?.unitName ?? ""} /></div>
              <div className="space-y-2"><Label>{t("duration")}</Label><Input name="duration" type="number" defaultValue={editingLesson?.duration ?? ""} /></div>
              <div className="space-y-2">
                <Label>{t("status")}</Label>
                <select name="status" className="w-full rounded-md border px-3 py-2 text-sm" defaultValue={editingLesson?.status ?? "DRAFT"}>
                  <option value="DRAFT">{t("draft")}</option><option value="PLANNED">{t("planned")}</option><option value="COMPLETED">{t("completed")}</option>
                </select>
              </div>
            </div>
            <div className="space-y-2"><Label>Date</Label><Input name="date" type="date" defaultValue={editingLesson?.date ? String(editingLesson.date).split("T")[0] : ""} /></div>
            <div className="space-y-2"><Label>{t("objectives")}</Label><Textarea name="objectives" rows={2} defaultValue={editingLesson?.objectives ?? ""} /></div>
            <div className="space-y-2"><Label>{t("materials")}</Label><Textarea name="materials" rows={2} defaultValue={editingLesson?.materials ?? ""} /></div>
            <div className="space-y-2"><Label>{t("procedure")}</Label><Textarea name="procedure" rows={3} defaultValue={editingLesson?.procedure ?? ""} /></div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>{ct("cancel")}</Button>
              <Button type="submit">{ct("save")}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {lessons.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
          <BookOpen className="mb-4 h-12 w-12" /><p>{t("noLessons")}</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {lessons.map((lesson) => (
            <Card key={lesson.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{lesson.title}</CardTitle>
                    <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                      {lesson.class && lesson.classId && (
                        <EntityLink moduleId="classes" to={`/classes/${lesson.classId}`} className="hover:underline">
                          {lesson.class.name}
                        </EntityLink>
                      )}
                      {lesson.unitName && <span>| {lesson.unitName}</span>}
                      {lesson.date && <span>| {new Date(lesson.date).toLocaleDateString()}</span>}
                      {lesson.duration && <span>| {lesson.duration}min</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={STATUS_COLORS[lesson.status] || ""}>{t(lesson.status.toLowerCase() as "draft")}</Badge>
                    <Button variant="ghost" size="icon" onClick={() => { setEditingId(lesson.id); setOpen(true); }}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(lesson.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </div>
              </CardHeader>
              {lesson.objectives && <CardContent className="pt-0"><p className="text-sm text-muted-foreground">{lesson.objectives}</p></CardContent>}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
