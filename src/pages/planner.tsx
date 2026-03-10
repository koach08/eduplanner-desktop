import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { PlannerView } from "@/components/modules/planner/planner-view";
import { ModuleHelp } from "@/components/shared/module-help";

export function PlannerPage() {
  const t = useTranslations("planner");
  const ht = useTranslations("help");
  const [events, setEvents] = useState<unknown[]>([]);
  const [classes, setClasses] = useState<unknown[]>([]);

  const load = useCallback(async () => {
    const [e, c] = await Promise.all([window.api.planner.list(), window.api.classes.list()]);
    setEvents(e); setClasses(c);
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-bold flex-1">{t("title")}</h1>
        <ModuleHelp moduleId="planner" text={ht("planner")} />
      </div>
      <PlannerView events={events as never[]} classes={classes as never[]} onRefresh={load} />
    </div>
  );
}
