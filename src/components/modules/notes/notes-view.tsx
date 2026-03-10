import { useState } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Pin, Trash2, StickyNote } from "lucide-react";
import { toast } from "sonner";
import { EntityLink } from "@/components/shared/entity-link";

interface NoteLink {
  id: string;
  linkType: string;
  student?: { id: string; firstName: string; lastName: string } | null;
  class?: { id: string; name: string } | null;
  lesson?: { id: string; title: string } | null;
}

interface NoteItem {
  id: string;
  title: string | null;
  content: string;
  isPinned: boolean;
  updatedAt: Date | string;
  tags: { id: string; tag: string }[];
  links?: NoteLink[];
}

export function NotesView({ notes, onRefresh }: { notes: NoteItem[]; onRefresh: () => void }) {
  const t = useTranslations("notes");
  const ct = useTranslations("common");
  const [open, setOpen] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const tagsStr = formData.get("tags") as string;
    const data = {
      title: formData.get("title") as string,
      content: formData.get("content") as string,
      tags: tagsStr ? tagsStr.split(",").map((t) => t.trim()).filter(Boolean) : [],
    };
    try { await window.api.notes.create(data); toast.success("Created"); setOpen(false); onRefresh(); }
    catch { toast.error("Error"); }
  }

  async function togglePin(note: NoteItem) {
    await window.api.notes.update(note.id, { isPinned: !note.isPinned, content: note.content });
    onRefresh();
  }

  async function handleDelete(id: string) {
    await window.api.notes.delete(id); toast.success("Deleted"); onRefresh();
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />{t("addNote")}</Button></DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>{t("addNote")}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2"><Label>{t("noteTitle")}</Label><Input name="title" /></div>
            <div className="space-y-2"><Label>{t("content")}</Label><Textarea name="content" required rows={5} /></div>
            <div className="space-y-2"><Label>{t("tags")} (comma separated)</Label><Input name="tags" placeholder="important, meeting, follow-up" /></div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>{ct("cancel")}</Button>
              <Button type="submit">{ct("save")}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {notes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
          <StickyNote className="mb-4 h-12 w-12" /><p>{t("noNotes")}</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <Card key={note.id} className={note.isPinned ? "border-primary/50" : ""}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base">{note.title || t("noteTitle")}</CardTitle>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => togglePin(note)}>
                      <Pin className={`h-4 w-4 ${note.isPinned ? "text-primary fill-primary" : ""}`} />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(note.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-4 whitespace-pre-wrap">{note.content}</p>
                {note.links && note.links.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {note.links.map((link) => {
                      if (link.linkType === "STUDENT" && link.student) {
                        return (
                          <EntityLink key={link.id} moduleId="students" to={`/students/${link.student.id}`}>
                            <Badge variant="outline" className="text-xs cursor-pointer hover:bg-muted">
                              {link.student.lastName} {link.student.firstName}
                            </Badge>
                          </EntityLink>
                        );
                      }
                      if (link.linkType === "CLASS" && link.class) {
                        return (
                          <EntityLink key={link.id} moduleId="classes" to={`/classes/${link.class.id}`}>
                            <Badge variant="outline" className="text-xs cursor-pointer hover:bg-muted">
                              {link.class.name}
                            </Badge>
                          </EntityLink>
                        );
                      }
                      if (link.linkType === "LESSON" && link.lesson) {
                        return (
                          <Badge key={link.id} variant="outline" className="text-xs">
                            {link.lesson.title}
                          </Badge>
                        );
                      }
                      return null;
                    })}
                  </div>
                )}
                {note.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {note.tags.map((tag) => (<Badge key={tag.id} variant="secondary" className="text-xs">{tag.tag}</Badge>))}
                  </div>
                )}
                <p className="mt-2 text-xs text-muted-foreground">{new Date(note.updatedAt).toLocaleDateString()}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
