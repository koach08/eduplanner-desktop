import { useState } from "react";
import { useTranslations } from "@/hooks/use-translations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, GraduationCap } from "lucide-react";
import { toast } from "sonner";
import { EntityLink } from "@/components/shared/entity-link";

interface GradeEntry { studentId: string; score: number | null; student: { firstName: string; lastName: string }; }
interface GradeTopic { id: string; name: string; maxScore: number; weight: number; category: string | null; classId: string; class: { name: string; color: string | null }; grades: GradeEntry[]; }
interface ClassItem { id: string; name: string; color: string | null; }

export function GradesView({ classes, topics, onRefresh }: { classes: ClassItem[]; topics: GradeTopic[]; onRefresh: () => void }) {
  const t = useTranslations("grades");
  const ct = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [filterClass, setFilterClass] = useState("all");

  const filteredTopics = filterClass === "all" ? topics : topics.filter((tp) => tp.classId === filterClass);

  async function handleCreateTopic(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      classId: formData.get("classId") as string,
      name: formData.get("name") as string,
      maxScore: Number(formData.get("maxScore")) || 100,
      weight: Number(formData.get("weight")) || 1,
      category: formData.get("category") as string,
    };

    try {
      await window.api.grades.createTopic(data);
      toast.success("Created");
      setOpen(false);
      onRefresh();
    } catch { toast.error("Error"); }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Select value={filterClass} onValueChange={setFilterClass}>
          <SelectTrigger className="w-64"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{ct("all")}</SelectItem>
            {classes.map((cls) => (<SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>))}
          </SelectContent>
        </Select>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />{t("addTopic")}</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{t("addTopic")}</DialogTitle></DialogHeader>
            <form onSubmit={handleCreateTopic} className="space-y-4">
              <div className="space-y-2">
                <Label>Class</Label>
                <select name="classId" required className="w-full rounded-md border px-3 py-2 text-sm">
                  {classes.map((cls) => (<option key={cls.id} value={cls.id}>{cls.name}</option>))}
                </select>
              </div>
              <div className="space-y-2"><Label>{t("topicName")}</Label><Input name="name" required /></div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2"><Label>{t("maxScore")}</Label><Input name="maxScore" type="number" defaultValue={100} /></div>
                <div className="space-y-2"><Label>{t("weight")}</Label><Input name="weight" type="number" step="0.1" defaultValue={1} /></div>
                <div className="space-y-2"><Label>{t("category")}</Label><Input name="category" /></div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>{ct("cancel")}</Button>
                <Button type="submit">{ct("save")}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {filteredTopics.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
          <GraduationCap className="mb-4 h-12 w-12" /><p>{t("noTopics")}</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredTopics.map((topic) => {
            const scores = topic.grades.filter((g) => g.score !== null);
            const avg = scores.length > 0 ? scores.reduce((s, g) => s + (g.score || 0), 0) / scores.length : null;
            return (
              <Card key={topic.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{topic.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        <EntityLink moduleId="classes" to={`/classes/${topic.classId}`} className="hover:underline">
                          {topic.class.name}
                        </EntityLink>
                        {topic.category && <Badge variant="outline" className="ml-2">{topic.category}</Badge>}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">{t("maxScore")}: {topic.maxScore}</p>
                      {avg !== null && <p className="font-medium">{t("average")}: {avg.toFixed(1)}</p>}
                    </div>
                  </div>
                </CardHeader>
                {topic.grades.length > 0 && (
                  <CardContent>
                    <Table>
                      <TableHeader><TableRow><TableHead>Student</TableHead><TableHead className="text-right">{t("score")}</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {topic.grades.map((g) => (
                          <TableRow key={g.studentId}>
                            <TableCell>
                              <EntityLink moduleId="students" to={`/students/${g.studentId}`} className="hover:underline">
                                {g.student.lastName} {g.student.firstName}
                              </EntityLink>
                            </TableCell>
                            <TableCell className="text-right font-mono">{g.score !== null ? g.score : "-"} / {topic.maxScore}</TableCell>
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
      )}
    </div>
  );
}
