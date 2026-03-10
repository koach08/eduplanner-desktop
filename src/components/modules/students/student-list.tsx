import { useState, useRef } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Pencil, Trash2, Users, Upload, Download } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  studentId: string | null;
  notes: string | null;
  _count: { classEnrollments: number };
}

export function StudentList({
  students,
  onRefresh,
}: {
  students: Student[];
  onRefresh: () => void;
}) {
  const t = useTranslations("students");
  const ct = useTranslations("common");
  const csvT = useTranslations("csv");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [csvOpen, setCsvOpen] = useState(false);
  const [csvRows, setCsvRows] = useState<{ firstName: string; lastName: string; email?: string; studentId?: string }[]>([]);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    return (
      s.firstName.toLowerCase().includes(q) ||
      s.lastName.toLowerCase().includes(q) ||
      (s.email?.toLowerCase().includes(q) ?? false) ||
      (s.studentId?.toLowerCase().includes(q) ?? false)
    );
  });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      firstName: formData.get("firstName") as string,
      lastName: formData.get("lastName") as string,
      email: formData.get("email") as string,
      studentId: formData.get("studentId") as string,
      notes: formData.get("notes") as string,
    };

    try {
      if (editingId) {
        await window.api.students.update(editingId, data);
        toast.success("Updated");
      } else {
        await window.api.students.create(data);
        toast.success("Created");
      }
      setOpen(false);
      setEditingId(null);
      onRefresh();
    } catch {
      toast.error("Error");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm(t("deleteConfirm"))) return;
    await window.api.students.delete(id);
    toast.success("Deleted");
    onRefresh();
  }

  function openEdit(student: Student) {
    setEditingId(student.id);
    setOpen(true);
  }

  function handleCsvFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) {
        toast.error(csvT("noData"));
        return;
      }
      const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
      const firstNameIdx = headers.findIndex((h) => h.toLowerCase() === "firstname");
      const lastNameIdx = headers.findIndex((h) => h.toLowerCase() === "lastname");
      if (firstNameIdx === -1 || lastNameIdx === -1) {
        toast.error(csvT("invalidFormat"));
        return;
      }
      const emailIdx = headers.findIndex((h) => h.toLowerCase() === "email");
      const studentIdIdx = headers.findIndex((h) => h.toLowerCase() === "studentid");

      const rows: typeof csvRows = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
        const firstName = cols[firstNameIdx];
        const lastName = cols[lastNameIdx];
        if (!firstName || !lastName) continue;
        rows.push({
          firstName,
          lastName,
          email: emailIdx >= 0 ? cols[emailIdx] : undefined,
          studentId: studentIdIdx >= 0 ? cols[studentIdIdx] : undefined,
        });
      }
      if (rows.length === 0) {
        toast.error(csvT("noData"));
        return;
      }
      setCsvRows(rows);
      setCsvOpen(true);
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  async function handleCsvImport() {
    setImporting(true);
    try {
      const result = await window.api.students.importCsv(csvRows as Record<string, string>[]);
      toast.success(csvT("importSuccess", { count: String(result.count) }));
      setCsvOpen(false);
      setCsvRows([]);
      onRefresh();
    } catch {
      toast.error(csvT("importError"));
    } finally {
      setImporting(false);
    }
  }

  function downloadTemplate() {
    const csv = "firstName,lastName,email,studentId\n";
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "students-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const editingStudent = editingId ? students.find((s) => s.id === editingId) : null;

  return (
    <>
      <div className="flex items-center gap-3">
        <Input
          placeholder={ct("search")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={handleCsvFile}
        />
        <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
          <Upload className="mr-2 h-4 w-4" />
          {csvT("importCsv")}
        </Button>
        <Dialog
          open={open}
          onOpenChange={(v) => { setOpen(v); if (!v) setEditingId(null); }}
        >
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              {t("addStudent")}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingId ? t("editStudent") : t("addStudent")}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t("firstName")}</Label>
                  <Input name="firstName" required defaultValue={editingStudent?.firstName ?? ""} />
                </div>
                <div className="space-y-2">
                  <Label>{t("lastName")}</Label>
                  <Input name="lastName" required defaultValue={editingStudent?.lastName ?? ""} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t("email")}</Label>
                  <Input name="email" type="email" defaultValue={editingStudent?.email ?? ""} />
                </div>
                <div className="space-y-2">
                  <Label>{t("studentId")}</Label>
                  <Input name="studentId" defaultValue={editingStudent?.studentId ?? ""} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>{t("notes")}</Label>
                <Textarea name="notes" defaultValue={editingStudent?.notes ?? ""} />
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
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
          <Users className="mb-4 h-12 w-12" />
          <p>{search ? ct("noResults") : t("noStudents")}</p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("lastName")}</TableHead>
              <TableHead>{t("firstName")}</TableHead>
              <TableHead>{t("email")}</TableHead>
              <TableHead>{t("studentId")}</TableHead>
              <TableHead className="text-center">Classes</TableHead>
              <TableHead className="w-20">{ct("actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((student) => (
              <TableRow key={student.id}>
                <TableCell className="font-medium">
                  <Link to={`/students/${student.id}`} className="hover:underline text-primary">
                    {student.lastName}
                  </Link>
                </TableCell>
                <TableCell>
                  <Link to={`/students/${student.id}`} className="hover:underline text-primary">
                    {student.firstName}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">{student.email || "-"}</TableCell>
                <TableCell className="text-muted-foreground">{student.studentId || "-"}</TableCell>
                <TableCell className="text-center">{student._count.classEnrollments}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(student)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(student.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Dialog open={csvOpen} onOpenChange={setCsvOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{csvT("importTitle")}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {csvT("preview", { count: String(csvRows.length) })}
            </p>
            <div className="max-h-60 overflow-auto rounded border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("lastName")}</TableHead>
                    <TableHead>{t("firstName")}</TableHead>
                    <TableHead>{t("email")}</TableHead>
                    <TableHead>{t("studentId")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {csvRows.slice(0, 20).map((row, i) => (
                    <TableRow key={i}>
                      <TableCell>{row.lastName}</TableCell>
                      <TableCell>{row.firstName}</TableCell>
                      <TableCell className="text-muted-foreground">{row.email || "-"}</TableCell>
                      <TableCell className="text-muted-foreground">{row.studentId || "-"}</TableCell>
                    </TableRow>
                  ))}
                  {csvRows.length > 20 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground">
                        ...and {csvRows.length - 20} more
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            <div className="flex items-center justify-between">
              <Button variant="ghost" size="sm" onClick={downloadTemplate}>
                <Download className="mr-2 h-4 w-4" />
                {csvT("template")}
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setCsvOpen(false)}>
                  {ct("cancel")}
                </Button>
                <Button onClick={handleCsvImport} disabled={importing}>
                  {importing ? csvT("importing") : csvT("importCsv")}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
