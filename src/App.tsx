import { Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Toaster } from "sonner";
import { DashboardLayout } from "./components/layout/dashboard-layout";
import { DashboardPage } from "./pages/dashboard";
import { StudentsPage } from "./pages/students";
import { StudentDetailPage } from "./pages/student-detail";
import { ClassesPage } from "./pages/classes";
import { ClassDetailPage } from "./pages/class-detail";
import { AttendancePage } from "./pages/attendance";
import { GradesPage } from "./pages/grades";
import { LessonsPage } from "./pages/lessons";
import { TimetablePage } from "./pages/timetable";
import { TasksPage } from "./pages/tasks";
import { NotesPage } from "./pages/notes";
import { PlannerPage } from "./pages/planner";
import { SettingsPage } from "./pages/settings";
import { WelcomePage } from "./pages/welcome";
import { SidebarProvider } from "./components/ui/sidebar";
import {
  useInstitutionTypeState,
  InstitutionTypeProvider,
  SetInstitutionTypeProvider,
  useTerminologyState,
} from "./hooks/use-institution-type";
import { TerminologyProvider } from "./hooks/use-terminology";

export function App() {
  const { i18n } = useTranslation();
  const { institutionType, setInstitutionType } = useInstitutionTypeState();
  const { terms } = useTerminologyState();

  useEffect(() => {
    // Load user locale on startup
    window.api.settings.getUser().then((user) => {
      if (user?.locale && user.locale !== i18n.language) {
        i18n.changeLanguage(user.locale);
      }
    });
  }, [i18n]);

  return (
    <InstitutionTypeProvider value={institutionType}>
      <SetInstitutionTypeProvider value={setInstitutionType}>
        <TerminologyProvider value={terms}>
          <SidebarProvider>
            <Routes>
              <Route path="/welcome" element={<WelcomePage />} />
              <Route element={<DashboardLayout />}>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/students" element={<StudentsPage />} />
                <Route path="/students/:id" element={<StudentDetailPage />} />
                <Route path="/classes" element={<ClassesPage />} />
                <Route path="/classes/:id" element={<ClassDetailPage />} />
                <Route path="/attendance" element={<AttendancePage />} />
                <Route path="/grades" element={<GradesPage />} />
                <Route path="/lessons" element={<LessonsPage />} />
                <Route path="/timetable" element={<TimetablePage />} />
                <Route path="/tasks" element={<TasksPage />} />
                <Route path="/notes" element={<NotesPage />} />
                <Route path="/planner" element={<PlannerPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
            </Routes>
          </SidebarProvider>
          <Toaster />
        </TerminologyProvider>
      </SetInstitutionTypeProvider>
    </InstitutionTypeProvider>
  );
}
