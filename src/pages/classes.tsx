import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { ClassList } from "@/components/modules/classes/class-list";
import { ModuleHelp } from "@/components/shared/module-help";

export function ClassesPage() {
  const t = useTranslations("classes");
  const ht = useTranslations("help");
  const [classes, setClasses] = useState<unknown[]>([]);

  const loadClasses = useCallback(async () => {
    const data = await window.api.classes.list();
    setClasses(data);
  }, []);

  useEffect(() => { loadClasses(); }, [loadClasses]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-bold flex-1">{t("title")}</h1>
        <ModuleHelp moduleId="classes" text={ht("classes")} />
      </div>
      <ClassList classes={classes as never[]} onRefresh={loadClasses} />
    </div>
  );
}
