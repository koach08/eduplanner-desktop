import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { StudentList } from "@/components/modules/students/student-list";
import { ModuleHelp } from "@/components/shared/module-help";

export function StudentsPage() {
  const t = useTranslations("students");
  const ht = useTranslations("help");
  const [students, setStudents] = useState<unknown[]>([]);

  const loadStudents = useCallback(async () => {
    const data = await window.api.students.list();
    setStudents(data);
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-bold flex-1">{t("title")}</h1>
        <ModuleHelp moduleId="students" text={ht("students")} />
      </div>
      <StudentList students={students as never[]} onRefresh={loadStudents} />
    </div>
  );
}
