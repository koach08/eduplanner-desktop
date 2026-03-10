import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Check, X, Clock, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { EntityLink } from "@/components/shared/entity-link";

type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";

interface Student { id: string; firstName: string; lastName: string; }

interface ClassWithStudents {
  id: string;
  name: string;
  color: string | null;
  enrollments: { student: Student }[];
}

const STATUS_CONFIG: Record<
  AttendanceStatus,
  { icon: React.ComponentType<{ className?: string }>; color: string; bg: string }
> = {
  PRESENT: { icon: Check, color: "text-green-600", bg: "bg-green-100 hover:bg-green-200" },
  ABSENT: { icon: X, color: "text-red-600", bg: "bg-red-100 hover:bg-red-200" },
  LATE: { icon: Clock, color: "text-yellow-600", bg: "bg-yellow-100 hover:bg-yellow-200" },
  EXCUSED: { icon: AlertCircle, color: "text-blue-600", bg: "bg-blue-100 hover:bg-blue-200" },
};

export function AttendanceView({ classes }: { classes: ClassWithStudents[] }) {
  const t = useTranslations("attendance");
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || "");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [records, setRecords] = useState<Record<string, AttendanceStatus>>({});
  const [saving, setSaving] = useState(false);

  const selectedClass = classes.find((c) => c.id === selectedClassId);
  const students = selectedClass?.enrollments.map((e) => e.student) || [];

  // Update selectedClassId when classes load
  useEffect(() => {
    if (classes.length > 0 && !selectedClassId) {
      setSelectedClassId(classes[0].id);
    }
  }, [classes, selectedClassId]);

  const loadRecords = useCallback(async () => {
    if (!selectedClassId || !date) return;
    const data = await window.api.attendance.get(selectedClassId, date) as { studentId: string; status: AttendanceStatus }[];
    const map: Record<string, AttendanceStatus> = {};
    data.forEach((r) => { map[r.studentId] = r.status; });
    setRecords(map);
  }, [selectedClassId, date]);

  useEffect(() => { loadRecords(); }, [loadRecords]);

  function toggleStatus(studentId: string) {
    const current = records[studentId];
    const order: AttendanceStatus[] = ["PRESENT", "ABSENT", "LATE", "EXCUSED"];
    const nextIdx = current ? (order.indexOf(current) + 1) % order.length : 0;
    setRecords((prev) => ({ ...prev, [studentId]: order[nextIdx] }));
  }

  function markAll(status: AttendanceStatus) {
    const map: Record<string, AttendanceStatus> = {};
    students.forEach((s) => { map[s.id] = status; });
    setRecords(map);
  }

  async function save() {
    setSaving(true);
    const recordsArray = Object.entries(records).map(([studentId, status]) => ({ studentId, status }));
    try {
      await window.api.attendance.save({ classId: selectedClassId, date, records: recordsArray });
      toast.success("Saved");
    } catch {
      toast.error("Error");
    }
    setSaving(false);
  }

  const stats = {
    present: Object.values(records).filter((s) => s === "PRESENT").length,
    absent: Object.values(records).filter((s) => s === "ABSENT").length,
    late: Object.values(records).filter((s) => s === "LATE").length,
    excused: Object.values(records).filter((s) => s === "EXCUSED").length,
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select value={selectedClassId} onValueChange={setSelectedClassId}>
          <SelectTrigger className="w-64"><SelectValue placeholder={t("selectClass")} /></SelectTrigger>
          <SelectContent>
            {classes.map((cls) => (
              <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-44" />
        <div className="ml-auto flex gap-2">
          {(["PRESENT", "ABSENT", "LATE", "EXCUSED"] as const).map((status) => (
            <Button key={status} variant="outline" size="sm" onClick={() => markAll(status)}>
              {t(status.toLowerCase() as "present" | "absent" | "late" | "excused")}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {(["present", "absent", "late", "excused"] as const).map((key) => (
          <Card key={key}>
            <CardContent className="py-3 text-center">
              <p className="text-2xl font-bold">{stats[key]}</p>
              <p className="text-xs text-muted-foreground">{t(key)}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {students.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">{t("noRecords")}</p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {students.map((student) => {
            const status = records[student.id];
            const config = status ? STATUS_CONFIG[status] : null;
            const Icon = config?.icon;
            return (
              <button
                key={student.id}
                onClick={() => toggleStatus(student.id)}
                className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${config?.bg || "hover:bg-muted"}`}
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-full ${config ? config.bg : "bg-muted"}`}>
                  {Icon ? <Icon className={`h-5 w-5 ${config!.color}`} /> : <span className="text-sm text-muted-foreground">?</span>}
                </div>
                <div className="flex-1">
                  <EntityLink
                    moduleId="students"
                    to={`/students/${student.id}`}
                    className="font-medium hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {student.lastName} {student.firstName}
                  </EntityLink>
                  {status && <p className={`text-xs ${config!.color}`}>{t(status.toLowerCase() as "present")}</p>}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {students.length > 0 && (
        <div className="flex justify-end">
          <Button onClick={save} disabled={saving} size="lg">
            {saving ? "..." : "Save"}
          </Button>
        </div>
      )}
    </div>
  );
}
