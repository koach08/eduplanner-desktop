import { useState } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"] as const;
const DAY_KEYS = { MONDAY: "monday", TUESDAY: "tuesday", WEDNESDAY: "wednesday", THURSDAY: "thursday", FRIDAY: "friday", SATURDAY: "saturday", SUNDAY: "sunday" } as const;

interface Slot { id: string; dayOfWeek: string; startTime: string; endTime: string; room: string | null; label: string | null; classId: string | null; class: { name: string; color: string | null } | null; }
interface ClassItem { id: string; name: string; color: string | null; }

export function TimetableView({ classes, slots, onRefresh }: { classes: ClassItem[]; slots: Slot[]; onRefresh: () => void }) {
  const t = useTranslations("timetable");
  const ct = useTranslations("common");
  const [open, setOpen] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      classId: (formData.get("classId") as string) || undefined,
      dayOfWeek: formData.get("dayOfWeek") as string,
      startTime: formData.get("startTime") as string,
      endTime: formData.get("endTime") as string,
      room: formData.get("room") as string,
      label: formData.get("label") as string,
    };
    try { await window.api.timetable.create(data); toast.success("Added"); setOpen(false); onRefresh(); }
    catch { toast.error("Error"); }
  }

  async function handleDelete(id: string) {
    await window.api.timetable.delete(id); toast.success("Deleted"); onRefresh();
  }

  const slotsByDay: Record<string, Slot[]> = {};
  DAYS.forEach((d) => { slotsByDay[d] = slots.filter((s) => s.dayOfWeek === d); });

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />{t("addSlot")}</Button></DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>{t("addSlot")}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Class</Label>
              <select name="classId" className="w-full rounded-md border px-3 py-2 text-sm">
                <option value="">-- Custom label --</option>
                {classes.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Day</Label>
              <select name="dayOfWeek" required className="w-full rounded-md border px-3 py-2 text-sm">
                {DAYS.map((d) => (<option key={d} value={d}>{t(DAY_KEYS[d])}</option>))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>{t("startTime")}</Label><Input name="startTime" type="time" required /></div>
              <div className="space-y-2"><Label>{t("endTime")}</Label><Input name="endTime" type="time" required /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>{t("room")}</Label><Input name="room" /></div>
              <div className="space-y-2"><Label>Label</Label><Input name="label" placeholder="e.g. Office Hours" /></div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>{ct("cancel")}</Button>
              <Button type="submit">{ct("save")}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <div className="overflow-x-auto">
        <div className="grid grid-cols-5 gap-2 min-w-[700px] lg:grid-cols-7">
          {DAYS.map((day) => (
            <div key={day} className="space-y-2">
              <h3 className="text-center text-sm font-semibold py-2 bg-muted rounded">{t(DAY_KEYS[day])}</h3>
              {slotsByDay[day].length === 0 ? (
                <div className="rounded border border-dashed p-4 text-center text-xs text-muted-foreground">--</div>
              ) : slotsByDay[day].map((slot) => (
                <div key={slot.id} className="group relative rounded-lg border p-3 text-sm" style={{ borderLeftWidth: "3px", borderLeftColor: slot.class?.color || "#94a3b8" }}>
                  <button onClick={() => handleDelete(slot.id)} className="absolute right-1 top-1 hidden group-hover:block"><Trash2 className="h-3 w-3 text-destructive" /></button>
                  <p className="font-medium">{slot.class?.name || slot.label || "--"}</p>
                  <p className="text-xs text-muted-foreground">{slot.startTime} - {slot.endTime}</p>
                  {slot.room && <p className="text-xs text-muted-foreground">{slot.room}</p>}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
