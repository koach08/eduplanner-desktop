import { useState, useEffect } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, School, ClipboardCheck, CheckSquare, StickyNote } from "lucide-react";
import { ModuleHelp } from "@/components/shared/module-help";

interface DashboardStats {
  totalStudents: number;
  totalClasses: number;
  todayAttendance: number;
  upcomingTasks: { id: string; title: string; dueDate: string | null; project: { name: string } | null }[];
  recentNotes: { id: string; title: string | null; content: string; tags: { tag: string }[] }[];
}

export function DashboardPage() {
  const t = useTranslations("dashboard");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    window.api.settings.getDashboardStats().then((data) => {
      setStats(data as DashboardStats);
    });
    window.api.settings.getUser().then((user) => {
      if (user) setUserName(user.name);
    });
  }, []);

  const ht = useTranslations("help");

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl font-bold flex-1">
          {t("welcome", { name: userName || "Teacher" })}
        </h1>
        <ModuleHelp moduleId="dashboard" text={ht("dashboard")} />
      </div>

      <h2 className="text-lg font-semibold text-muted-foreground">
        {t("quickStats")}
      </h2>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("totalStudents")}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats?.totalStudents ?? 0}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("totalClasses")}</CardTitle>
            <School className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats?.totalClasses ?? 0}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("todayAttendance")}</CardTitle>
            <ClipboardCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats?.todayAttendance ?? 0}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t("upcomingTasks")}</CardTitle>
            <CheckSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{stats?.upcomingTasks?.length ?? 0}</p>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Tasks */}
      {stats?.upcomingTasks && stats.upcomingTasks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5" />
              {t("upcomingTasks")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.upcomingTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between rounded-lg border p-3">
                  <span className="font-medium">{task.title}</span>
                  <span className="text-sm text-muted-foreground">
                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : ""}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Notes */}
      {stats?.recentNotes && stats.recentNotes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <StickyNote className="h-5 w-5" />
              {t("recentNotes")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.recentNotes.map((note) => (
                <div key={note.id} className="rounded-lg border p-3">
                  <p className="font-medium">{note.title || "Note"}</p>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {note.content}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
