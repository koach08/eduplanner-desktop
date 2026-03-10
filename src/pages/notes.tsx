import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { NotesView } from "@/components/modules/notes/notes-view";
import { ModuleHelp } from "@/components/shared/module-help";

export function NotesPage() {
  const t = useTranslations("notes");
  const ht = useTranslations("help");
  const [notes, setNotes] = useState<unknown[]>([]);

  const load = useCallback(async () => {
    const data = await window.api.notes.list();
    setNotes(data);
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-bold flex-1">{t("title")}</h1>
        <ModuleHelp moduleId="notes" text={ht("notes")} />
      </div>
      <NotesView notes={notes as never[]} onRefresh={load} />
    </div>
  );
}
