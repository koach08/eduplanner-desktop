import { useState } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

const TYPE_COLORS: Record<string, string> = {
  EVENT: "bg-blue-100 text-blue-700", BLOCK: "bg-purple-100 text-purple-700",
  REMINDER: "bg-yellow-100 text-yellow-700", DEADLINE: "bg-red-100 text-red-700",
};

interface PlannerEvent {
  id: string; title: string; description: string | null; date: Date | string;
  startTime: string | null; endTime: string | null; isAllDay: boolean;
  eventType: string; color: string | null; isCompleted: boolean;
  class: { name: string; color: string | null } | null;
}
interface ClassItem { id: string; name: string; }

export function PlannerView({ events, classes, onRefresh }: { events: PlannerEvent[]; classes: ClassItem[]; onRefresh: () => void }) {
  const t = useTranslations("planner");
  const ct = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);

  const todayEvents = events.filter((e) => String(e.date).split("T")[0] === selectedDate);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      date: formData.get("date") as string,
      startTime: (formData.get("startTime") as string) || undefined,
      endTime: (formData.get("endTime") as string) || undefined,
      eventType: formData.get("eventType") as string,
      classId: (formData.get("classId") as string) || undefined,
    };
    try { await window.api.planner.create(data); toast.success("Created"); setOpen(false); onRefresh(); }
    catch { toast.error("Error"); }
  }

  async function toggleComplete(event: PlannerEvent) {
    await window.api.planner.update(event.id, { isCompleted: !event.isCompleted }); onRefresh();
  }

  async function handleDelete(id: string) {
    await window.api.planner.delete(id); toast.success("Deleted"); onRefresh();
  }

  function navigateDay(offset: number) {
    const d = new Date(selectedDate); d.setDate(d.getDate() + offset);
    setSelectedDate(d.toISOString().split("T")[0]);
  }

  const isToday = selectedDate === new Date().toISOString().split("T")[0];

  return (
    <>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" onClick={() => navigateDay(-1)}><ChevronLeft className="h-4 w-4" /></Button>
          <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="w-44" />
          <Button variant="outline" size="icon" onClick={() => navigateDay(1)}><ChevronRight className="h-4 w-4" /></Button>
          {!isToday && <Button variant="outline" size="sm" onClick={() => setSelectedDate(new Date().toISOString().split("T")[0])}>{t("today")}</Button>}
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />{t("addEvent")}</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{t("addEvent")}</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2"><Label>{t("eventTitle")}</Label><Input name="title" required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>{t("date")}</Label><Input name="date" type="date" required defaultValue={selectedDate} /></div>
                <div className="space-y-2">
                  <Label>Type</Label>
                  <select name="eventType" className="w-full rounded-md border px-3 py-2 text-sm">
                    <option value="EVENT">{t("event")}</option><option value="BLOCK">{t("block")}</option>
                    <option value="REMINDER">{t("reminder")}</option><option value="DEADLINE">{t("deadline")}</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>{t("startTime")}</Label><Input name="startTime" type="time" /></div>
                <div className="space-y-2"><Label>{t("endTime")}</Label><Input name="endTime" type="time" /></div>
              </div>
              {classes.length > 0 && (
                <div className="space-y-2">
                  <Label>Class</Label>
                  <select name="classId" className="w-full rounded-md border px-3 py-2 text-sm">
                    <option value="">--</option>
                    {classes.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
                  </select>
                </div>
              )}
              <div className="space-y-2"><Label>Description</Label><Textarea name="description" rows={2} /></div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>{ct("cancel")}</Button>
                <Button type="submit">{ct("save")}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <h2 className="text-lg font-semibold">
        {new Date(selectedDate + "T00:00:00").toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
      </h2>

      {todayEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
          <CalendarDays className="mb-4 h-12 w-12" /><p>No events for this day</p>
        </div>
      ) : (
        <div className="space-y-2">
          {todayEvents.map((event) => (
            <div key={event.id} className={`flex items-center gap-3 rounded-lg border p-3 ${event.isCompleted ? "opacity-50" : ""}`}
              style={{ borderLeftWidth: "3px", borderLeftColor: event.class?.color || event.color || "#94a3b8" }}>
              <Checkbox checked={event.isCompleted} onCheckedChange={() => toggleComplete(event)} />
              <div className="flex-1">
                <p className={`font-medium ${event.isCompleted ? "line-through" : ""}`}>{event.title}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  {event.startTime && <span>{event.startTime}{event.endTime && ` - ${event.endTime}`}</span>}
                  {event.class && <span>| {event.class.name}</span>}
                </div>
              </div>
              <Badge className={TYPE_COLORS[event.eventType] || ""}>{t(event.eventType.toLowerCase() as "event")}</Badge>
              <Button variant="ghost" size="icon" onClick={() => handleDelete(event.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
