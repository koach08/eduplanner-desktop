import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { useTranslations } from "@/hooks/use-translations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { ArrowLeft, User, ClipboardCheck, GraduationCap, StickyNote, Plus } from "lucide-react";
import { toast } from "sonner";
import { EntityLink } from "@/components/shared/entity-link";

interface StudentDetail {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  studentId: string | null;
  notes: string | null;
  classEnrollments: { id: string; class: { id: string; name: string; subject: string | null } }[];
  grades: { id: string; score: number | null; gradeTopic: { name: string; maxScore: number; class: { name: string } | null } }[];
  attendanceRecords: { id: string; date: string; status: string; class: { name: string } }[];
  noteLinks: { id: string; note: { id: string; title: string | null; content: string; tags: { tag: string }[] } }[];
  attendanceStats: { total: number; present: number; rate: number };
}

type Tab = "attendance" | "grades" | "notes";

export function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const t = useTranslations("students");
  const dt = useTranslations("studentDetail");
  const ct = useTranslations("common");
  const [student, setStudent] = useState<StudentDetail | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("attendance");

  const load = useCallback(async () => {
    if (!id) return;
    const data = await window.api.students.getDetail(id);
    setStudent(data as StudentDetail);
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (!student) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">{ct("loading")}</p>
      </div>
    );
  }

  const tabs: { key: Tab; label: string; icon: React.ElementType }[] = [
    { key: "attendance", label: dt("attendanceTab"), icon: ClipboardCheck },
    { key: "grades", label: dt("gradesTab"), icon: GraduationCap },
    { key: "notes", label: dt("notesTab"), icon: StickyNote },
  ];

  const gradeAverage = student.grades.length > 0
    ? Math.round(
        student.grades
          .filter((g) => g.score !== null)
          .reduce((sum, g) => sum + ((g.score! / g.gradeTopic.maxScore) * 100), 0) /
        student.grades.filter((g) => g.score !== null).length
      )
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link to="/students">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">
            {student.lastName} {student.firstName}
          </h1>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {student.email && <span>{student.email}</span>}
            {student.studentId && <span>{t("studentId")}: {student.studentId}</span>}
          </div>
          {student.classEnrollments.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="text-sm text-muted-foreground">{dt("classes")}:</span>
              {student.classEnrollments.map((e) => (
                <EntityLink key={e.id} moduleId="classes" to={`/classes/${e.class.id}`}>
                  <Badge variant="secondary" className="cursor-pointer hover:bg-muted">
                    {e.class.name}
                  </Badge>
                </EntityLink>
              ))}
            </div>
          )}
        </div>
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <User className="h-8 w-8 text-muted-foreground" />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{dt("attendanceRate")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {student.attendanceStats.total > 0
                ? `${student.attendanceStats.rate}%`
                : "-"}
            </p>
            <p className="text-xs text-muted-foreground">
              {student.attendanceStats.present}/{student.attendanceStats.total}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{dt("averageScore")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{gradeAverage !== null ? `${gradeAverage}%` : "-"}</p>
            <p className="text-xs text-muted-foreground">
              {student.grades.filter((g) => g.score !== null).length} {dt("gradesTab").toLowerCase()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">{dt("notesTab")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{student.noteLinks.length}</p>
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
      {activeTab === "attendance" && (
        <AttendanceTab records={student.attendanceRecords} noDataText={dt("noAttendance")} dt={dt} />
      )}
      {activeTab === "grades" && (
        <GradesTab grades={student.grades} noDataText={dt("noGrades")} />
      )}
      {activeTab === "notes" && (
        <NotesTab
          noteLinks={student.noteLinks}
          noDataText={dt("noNotes")}
          studentId={student.id}
          addNoteText={dt("addNote")}
          onRefresh={load}
        />
      )}
    </div>
  );
}

function AttendanceTab({
  records,
  noDataText,
  dt,
}: {
  records: StudentDetail["attendanceRecords"];
  noDataText: string;
  dt: (key: string) => string;
}) {
  if (records.length === 0) {
    return <p className="py-8 text-center text-muted-foreground">{noDataText}</p>;
  }

  const statusColor: Record<string, string> = {
    PRESENT: "bg-green-100 text-green-800",
    ABSENT: "bg-red-100 text-red-800",
    LATE: "bg-yellow-100 text-yellow-800",
    EXCUSED: "bg-blue-100 text-blue-800",
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{dt("recentAttendance")}</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.map((r) => (
              <TableRow key={r.id}>
                <TableCell>{new Date(r.date).toLocaleDateString()}</TableCell>
                <TableCell>{r.class.name}</TableCell>
                <TableCell>
                  <Badge className={statusColor[r.status] || ""} variant="secondary">
                    {r.status}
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

function GradesTab({
  grades,
  noDataText,
}: {
  grades: StudentDetail["grades"];
  noDataText: string;
}) {
  if (grades.length === 0) {
    return <p className="py-8 text-center text-muted-foreground">{noDataText}</p>;
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Topic</TableHead>
              <TableHead>Class</TableHead>
              <TableHead className="text-right">Score</TableHead>
              <TableHead className="text-right">%</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {grades.map((g) => (
              <TableRow key={g.id}>
                <TableCell className="font-medium">{g.gradeTopic.name}</TableCell>
                <TableCell className="text-muted-foreground">{g.gradeTopic.class?.name || "-"}</TableCell>
                <TableCell className="text-right">
                  {g.score !== null ? `${g.score}/${g.gradeTopic.maxScore}` : "-"}
                </TableCell>
                <TableCell className="text-right">
                  {g.score !== null ? `${Math.round((g.score / g.gradeTopic.maxScore) * 100)}%` : "-"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

function NotesTab({
  noteLinks,
  noDataText,
  studentId,
  addNoteText,
  onRefresh,
}: {
  noteLinks: StudentDetail["noteLinks"];
  noDataText: string;
  studentId: string;
  addNoteText: string;
  onRefresh: () => void;
}) {
  const ct = useTranslations("common");
  const nt = useTranslations("notes");
  const [open, setOpen] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const tagsStr = formData.get("tags") as string;
    const data = {
      title: formData.get("title") as string,
      content: formData.get("content") as string,
      tags: tagsStr ? tagsStr.split(",").map((t) => t.trim()).filter(Boolean) : [],
      links: [{ linkType: "STUDENT", studentId }],
    };
    try {
      await window.api.notes.create(data);
      toast.success("Created");
      setOpen(false);
      onRefresh();
    } catch {
      toast.error("Error");
    }
  }

  return (
    <div className="space-y-4">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" />
            {addNoteText}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{addNoteText}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>{nt("noteTitle")}</Label>
              <Input name="title" />
            </div>
            <div className="space-y-2">
              <Label>{nt("content")}</Label>
              <Textarea name="content" required rows={5} />
            </div>
            <div className="space-y-2">
              <Label>{nt("tags")} (comma separated)</Label>
              <Input name="tags" />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                {ct("cancel")}
              </Button>
              <Button type="submit">{ct("save")}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {noteLinks.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">{noDataText}</p>
      ) : (
        <div className="space-y-3">
          {noteLinks.map((link) => (
            <Card key={link.id}>
              <CardContent className="pt-4">
                <p className="font-medium">{link.note.title || "Note"}</p>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-3">
                  {link.note.content}
                </p>
                {link.note.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {link.note.tags.map((t) => (
                      <Badge key={t.tag} variant="outline" className="text-xs">
                        {t.tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
