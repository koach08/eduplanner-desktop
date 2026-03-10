import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { GradesView } from "@/components/modules/grades/grades-view";
import { ModuleHelp } from "@/components/shared/module-help";

export function GradesPage() {
  const t = useTranslations("grades");
  const ht = useTranslations("help");
  const [classes, setClasses] = useState<unknown[]>([]);
  const [topics, setTopics] = useState<unknown[]>([]);

  const load = useCallback(async () => {
    const [c, tp] = await Promise.all([
      window.api.classes.list(),
      window.api.grades.getTopics(),
    ]);
    setClasses(c);
    setTopics(tp);
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-bold flex-1">{t("title")}</h1>
        <ModuleHelp moduleId="grades" text={ht("grades")} />
      </div>
      <GradesView classes={classes as never[]} topics={topics as never[]} onRefresh={load} />
    </div>
  );
}
