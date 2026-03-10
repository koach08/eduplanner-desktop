import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslations } from "@/hooks/use-translations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { ArrowLeft, Users, ClipboardCheck, GraduationCap, BookOpen } from "lucide-react";
import { EntityLink } from "@/components/shared/entity-link";

interface ClassDetail {
  id: string;
  name: string;
  subject: string | null;
  description: string | null;
  color: string | null;
  academicYear: string | null;
  term: string | null;
  enrollments: {
    id: string;
    student: { id: string; firstName: string; lastName: string; email: string | null; studentId: string | null };
  }[];
  lessons: { id: string; title: string; date: string | null; status: string }[];
  gradeTopics: {
    id: string;
    name: string;
    maxScore: number;
    grades: { studentId: string; score: number | null; student: { id: string; firstName: string; lastName: string } }[];
  }[];
  noteLinks: {
    id: string;
    note: { id: string; title: string | null; content: string; tags: { tag: string }[] };
  }[];
  stats: {
    studentCount: number;
    attendanceRate: number;
    averageGrade: number | null;
  };
}

type Tab = "students" | "attendance" | "grades" | "lessons";

export function ClassDetailPage() {
  const { id } = useParams<{ id: string }>();
  const dt = useTranslations("classDetail");
  const ct = useTranslations("common");
  const [cls, setCls] = useState<ClassDetail | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("students");

  const load = useCallback(async () => {
    if (!id) return;
    const data = await window.api.classes.getDetail(id);
    setCls(data as ClassDetail);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (!cls) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">{ct("loading")}</p>
      </div>
    );
  }

  const tabs: { key: Tab; label: string; icon: React.ElementType }[] = [
    { key: "students", label: dt("students"), icon: Users },
    { key: "grades", label: dt("grades"), icon: GraduationCap },
    { key: "lessons", label: dt("lessons"), icon: BookOpen },
  ];

  const STATUS_COLORS: Record<string, string> = {
    DRAFT: "bg-gray-100 text-gray-700",
    PLANNED: "bg-blue-100 text-blue-700",
    COMPLETED: "bg-green-100 text-green-700",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link to="/classes">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            {cls.color && (
              <div className="h-4 w-4 rounded-full" style={{ backgroundColor: cls.color }} />
            )}
            <h1 className="text-2xl font-bold">{cls.name}</h1>
          </div>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {cls.subject && <span>{cls.subject}</span>}
            {(cls.academicYear || cls.term) && (
              <span>{[cls.academicYear, cls.term].filter(Boolean).join(" - ")}</span>
            )}
          </div>
          {cls.description && (
            <p className="mt-2 text-sm text-muted-foreground">{cls.description}</p>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{dt("studentCount")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{cls.stats.studentCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{dt("attendanceRate")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {cls.stats.studentCount > 0 ? `${cls.stats.attendanceRate}%` : "-"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{dt("averageGrade")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {cls.stats.averageGrade !== null ? `${cls.stats.averageGrade}%` : "-"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === key
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "students" && (
        <StudentsTab enrollments={cls.enrollments} noDataText={dt("noStudents")} />
      )}
      {activeTab === "grades" && (
        <GradesTab topics={cls.gradeTopics} noDataText={dt("noGrades")} />
      )}
      {activeTab === "lessons" && (
        <LessonsTab lessons={cls.lessons} noDataText={dt("noLessons")} statusColors={STATUS_COLORS} />
      )}
    </div>
  );
}

function StudentsTab({
  enrollments,
  noDataText,
}: {
  enrollments: ClassDetail["enrollments"];
  noDataText: string;
}) {
  if (enrollments.length === 0) {
    return <p className="py-8 text-center text-muted-foreground">{noDataText}</p>;
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>ID</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {enrollments.map((e) => (
              <TableRow key={e.id}>
                <TableCell>
                  <EntityLink moduleId="students" to={`/students/${e.student.id}`} className="font-medium hover:underline">
                    {e.student.lastName} {e.student.firstName}
                  </EntityLink>
                </TableCell>
                <TableCell className="text-muted-foreground">{e.student.email || "-"}</TableCell>
                <TableCell className="text-muted-foreground">{e.student.studentId || "-"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function GradesTab({
  topics,
  noDataText,
}: {
  topics: ClassDetail["gradeTopics"];
  noDataText: string;
}) {
  if (topics.length === 0) {
    return <p className="py-8 text-center text-muted-foreground">{noDataText}</p>;
  }

  return (
    <div className="space-y-4">
      {topics.map((topic) => {
        const scores = topic.grades.filter((g) => g.score !== null);
        const avg = scores.length > 0
          ? scores.reduce((s, g) => s + (g.score || 0), 0) / scores.length
          : null;

        return (
          <Card key={topic.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{topic.name}</CardTitle>
                {avg !== null && (
                  <span className="text-sm text-muted-foreground">
                    Avg: {avg.toFixed(1)} / {topic.maxScore}
                  </span>
                )}
              </div>
            </CardHeader>
            {topic.grades.length > 0 && (
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead className="text-right">Score</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topic.grades.map((g) => (
                      <TableRow key={g.studentId}>
                        <TableCell>
                          <EntityLink moduleId="students" to={`/students/${g.student.id}`} className="hover:underline">
                            {g.student.lastName} {g.student.firstName}
                          </EntityLink>
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {g.score !== null ? `${g.score}/${topic.maxScore}` : "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            )}
          </Card>
        );
      })}
    </div>
  );
}

function LessonsTab({
  lessons,
  noDataText,
  statusColors,
}: {
  lessons: ClassDetail["lessons"];
  noDataText: string;
  statusColors: Record<string, string>;
}) {
  if (lessons.length === 0) {
    return <p className="py-8 text-center text-muted-foreground">{noDataText}</p>;
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lessons.map((l) => (
              <TableRow key={l.id}>
                <TableCell className="font-medium">{l.title}</TableCell>
                <TableCell className="text-muted-foreground">
                  {l.date ? new Date(l.date).toLocaleDateString() : "-"}
                </TableCell>
                <TableCell>
                  <Badge className={statusColors[l.status] || ""} variant="secondary">
                    {l.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
