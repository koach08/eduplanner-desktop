import { useState } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, CheckSquare } from "lucide-react";
import { toast } from "sonner";

const PRIORITY_COLORS: Record<string, string> = {
  LOW: "bg-gray-100 text-gray-700", MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700", URGENT: "bg-red-100 text-red-700",
};

interface TaskItem { id: string; title: string; description: string | null; status: string; priority: string; dueDate: Date | string | null; projectId: string | null; project: { name: string; color: string | null } | null; }
interface ProjectItem { id: string; name: string; color: string | null; }

export function TasksView({ tasks, projects, onRefresh }: { tasks: TaskItem[]; projects: ProjectItem[]; onRefresh: () => void }) {
  const t = useTranslations("tasks");
  const ct = useTranslations("common");
  const [open, setOpen] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      projectId: (formData.get("projectId") as string) || undefined,
      priority: formData.get("priority") as string,
      dueDate: (formData.get("dueDate") as string) || undefined,
    };
    try { await window.api.tasks.create(data); toast.success("Created"); setOpen(false); onRefresh(); }
    catch { toast.error("Error"); }
  }

  async function toggleDone(task: TaskItem) {
    const newStatus = task.status === "DONE" ? "TODO" : "DONE";
    await window.api.tasks.update(task.id, { status: newStatus });
    onRefresh();
  }

  async function handleDelete(id: string) {
    await window.api.tasks.delete(id); toast.success("Deleted"); onRefresh();
  }

  const todoTasks = tasks.filter((t) => t.status !== "DONE" && t.status !== "CANCELLED");
  const doneTasks = tasks.filter((t) => t.status === "DONE");

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />{t("addTask")}</Button></DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>{t("addTask")}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2"><Label>{t("taskTitle")}</Label><Input name="title" required /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t("priority")}</Label>
                <select name="priority" className="w-full rounded-md border px-3 py-2 text-sm" defaultValue="MEDIUM">
                  <option value="LOW">{t("low")}</option><option value="MEDIUM">{t("medium")}</option>
                  <option value="HIGH">{t("high")}</option><option value="URGENT">{t("urgent")}</option>
                </select>
              </div>
              <div className="space-y-2"><Label>{t("dueDate")}</Label><Input name="dueDate" type="date" /></div>
            </div>
            {projects.length > 0 && (
              <div className="space-y-2">
                <Label>{t("project")}</Label>
                <select name="projectId" className="w-full rounded-md border px-3 py-2 text-sm">
                  <option value="">--</option>
                  {projects.map((p) => (<option key={p.id} value={p.id}>{p.name}</option>))}
                </select>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>{ct("cancel")}</Button>
              <Button type="submit">{ct("save")}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
          <CheckSquare className="mb-4 h-12 w-12" /><p>{t("noTasks")}</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="space-y-1">
            {todoTasks.map((task) => (
              <div key={task.id} className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/50">
                <Checkbox checked={false} onCheckedChange={() => toggleDone(task)} />
                <div className="flex-1">
                  <p className="font-medium">{task.title}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {task.project && <span>{task.project.name}</span>}
                    {task.dueDate && <span>{new Date(task.dueDate).toLocaleDateString()}</span>}
                  </div>
                </div>
                <Badge className={PRIORITY_COLORS[task.priority] || ""}>{t(task.priority.toLowerCase() as "low")}</Badge>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(task.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
            ))}
          </div>
          {doneTasks.length > 0 && (
            <div className="space-y-1">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">{t("done")} ({doneTasks.length})</h3>
              {doneTasks.map((task) => (
                <div key={task.id} className="flex items-center gap-3 rounded-lg border p-3 opacity-60">
                  <Checkbox checked={true} onCheckedChange={() => toggleDone(task)} />
                  <p className="flex-1 line-through">{task.title}</p>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(task.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
