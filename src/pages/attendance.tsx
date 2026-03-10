import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { AttendanceView } from "@/components/modules/attendance/attendance-view";
import { ModuleHelp } from "@/components/shared/module-help";

export function AttendancePage() {
  const t = useTranslations("attendance");
  const ht = useTranslations("help");
  const [classes, setClasses] = useState<unknown[]>([]);

  const loadClasses = useCallback(async () => {
    const data = await window.api.classes.getWithStudents();
    setClasses(data);
  }, []);

  useEffect(() => { loadClasses(); }, [loadClasses]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-bold flex-1">{t("title")}</h1>
        <ModuleHelp moduleId="attendance" text={ht("attendance")} />
      </div>
      <AttendanceView classes={classes as never[]} />
    </div>
  );
}
