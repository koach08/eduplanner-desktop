import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { TasksView } from "@/components/modules/tasks/tasks-view";
import { ModuleHelp } from "@/components/shared/module-help";

export function TasksPage() {
  const t = useTranslations("tasks");
  const ht = useTranslations("help");
  const [tasks, setTasks] = useState<unknown[]>([]);
  const [projects, setProjects] = useState<unknown[]>([]);

  const load = useCallback(async () => {
    const [tk, pj] = await Promise.all([window.api.tasks.list(), window.api.projects.list()]);
    setTasks(tk); setProjects(pj);
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-bold flex-1">{t("title")}</h1>
        <ModuleHelp moduleId="tasks" text={ht("tasks")} />
      </div>
      <TasksView tasks={tasks as never[]} projects={projects as never[]} onRefresh={load} />
    </div>
  );
}
