import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { LessonsView } from "@/components/modules/lessons/lessons-view";
import { ModuleHelp } from "@/components/shared/module-help";

export function LessonsPage() {
  const t = useTranslations("lessons");
  const ht = useTranslations("help");
  const [classes, setClasses] = useState<unknown[]>([]);
  const [lessons, setLessons] = useState<unknown[]>([]);

  const load = useCallback(async () => {
    const [c, l] = await Promise.all([window.api.classes.list(), window.api.lessons.list()]);
    setClasses(c);
    setLessons(l);
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-bold flex-1">{t("title")}</h1>
        <ModuleHelp moduleId="lessons" text={ht("lessons")} />
      </div>
      <LessonsView classes={classes as never[]} lessons={lessons as never[]} onRefresh={load} />
    </div>
  );
}
