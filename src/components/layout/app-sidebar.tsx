import {
  Users,
  School,
  ClipboardCheck,
  GraduationCap,
  BookOpen,
  Calendar,
  CheckSquare,
  StickyNote,
  CalendarDays,
  Settings,
  LayoutDashboard,
} from "lucide-react";
import { useTranslations } from "@/hooks/use-translations";
import { useLocation, Link } from "react-router-dom";
import type { ModuleId } from "@/types/modules";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const ICON_MAP = {
  students: Users,
  classes: School,
  attendance: ClipboardCheck,
  grades: GraduationCap,
  lessons: BookOpen,
  timetable: Calendar,
  tasks: CheckSquare,
  notes: StickyNote,
  planner: CalendarDays,
} as const;

const MODULE_ITEMS: { id: ModuleId; href: string }[] = [
  { id: "students", href: "/students" },
  { id: "classes", href: "/classes" },
  { id: "attendance", href: "/attendance" },
  { id: "grades", href: "/grades" },
  { id: "lessons", href: "/lessons" },
  { id: "timetable", href: "/timetable" },
  { id: "tasks", href: "/tasks" },
  { id: "notes", href: "/notes" },
  { id: "planner", href: "/planner" },
];

export function AppSidebar() {
  const t = useTranslations("nav");
  const location = useLocation();
  const pathname = location.pathname;

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg">
          <GraduationCap className="h-6 w-6 text-primary" />
          <span>EduPlanner</span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={pathname === "/"}>
                  <Link to="/">
                    <LayoutDashboard className="h-4 w-4" />
                    <span>{t("dashboard")}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Modules</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {MODULE_ITEMS.map((item) => {
                const Icon = ICON_MAP[item.id];
                const isActive = pathname.startsWith(item.href);

                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link to={item.href}>
                        <Icon className="h-4 w-4" />
                        <span>{t(item.id)}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname === "/settings"}>
              <Link to="/settings">
                <Settings className="h-4 w-4" />
                <span>{t("settings")}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
