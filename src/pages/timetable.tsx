import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { TimetableView } from "@/components/modules/timetable/timetable-view";
import { ModuleHelp } from "@/components/shared/module-help";

export function TimetablePage() {
  const t = useTranslations("timetable");
  const ht = useTranslations("help");
  const [classes, setClasses] = useState<unknown[]>([]);
  const [slots, setSlots] = useState<unknown[]>([]);

  const load = useCallback(async () => {
    const [c, s] = await Promise.all([window.api.classes.list(), window.api.timetable.list()]);
    setClasses(c); setSlots(s);
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-bold flex-1">{t("title")}</h1>
        <ModuleHelp moduleId="timetable" text={ht("timetable")} />
      </div>
      <TimetableView classes={classes as never[]} slots={slots as never[]} onRefresh={load} />
    </div>
  );
}
