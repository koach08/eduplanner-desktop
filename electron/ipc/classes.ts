import type { IpcMain } from "electron";
import { getPrisma, getDefaultUser } from "../database";

export function registerClassesIpc(ipcMain: IpcMain) {
  ipcMain.handle("classes:list", async () => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) return [];
    return db.class.findMany({
      where: { userId: user.id, isActive: true },
      orderBy: { name: "asc" },
      include: {
        _count: { select: { enrollments: true, lessons: true } },
      },
    });
  });

  ipcMain.handle("classes:get", async (_, id: string) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) return null;
    return db.class.findFirst({
      where: { id, userId: user.id },
      include: {
        enrollments: { include: { student: true } },
        _count: { select: { enrollments: true, lessons: true } },
      },
    });
  });

  ipcMain.handle("classes:create", async (_, data) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    return db.class.create({
      data: {
        name: data.name,
        subject: data.subject || null,
        description: data.description || null,
        color: data.color || null,
        academicYear: data.academicYear || null,
        term: data.term || null,
        userId: user.id,
      },
    });
  });

  ipcMain.handle("classes:update", async (_, id: string, data) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    await db.class.updateMany({
      where: { id, userId: user.id },
      data,
    });
    return db.class.findUnique({ where: { id } });
  });

  ipcMain.handle("classes:delete", async (_, id: string) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    await db.class.updateMany({
      where: { id, userId: user.id },
      data: { isActive: false },
    });
    return { success: true };
  });

  ipcMain.handle("classes:addStudent", async (_, classId: string, studentId: string) => {
    const db = getPrisma();
    return db.classEnrollment.create({
      data: { classId, studentId },
    });
  });

  ipcMain.handle("classes:removeStudent", async (_, classId: string, studentId: string) => {
    const db = getPrisma();
    await db.classEnrollment.deleteMany({
      where: { classId, studentId },
    });
    return { success: true };
  });

  ipcMain.handle("classes:getDetail", async (_, id: string) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) return null;

    const cls = await db.class.findFirst({
      where: { id, userId: user.id },
      include: {
        enrollments: {
          include: {
            student: {
              select: { id: true, firstName: true, lastName: true, email: true, studentId: true },
            },
          },
        },
        lessons: {
          orderBy: { date: "desc" },
          take: 20,
          select: { id: true, title: true, date: true, status: true },
        },
        gradeTopics: {
          include: {
            grades: { include: { student: { select: { id: true, firstName: true, lastName: true } } } },
          },
        },
        noteLinks: {
          include: {
            note: { include: { tags: true } },
          },
        },
        _count: { select: { enrollments: true, lessons: true } },
      },
    });

    if (!cls) return null;

    // Calculate attendance stats
    const studentIds = cls.enrollments.map((e) => e.student.id);
    const attendanceRecords = await db.attendanceRecord.findMany({
      where: { classId: id, studentId: { in: studentIds } },
    });
    const totalRecords = attendanceRecords.length;
    const presentCount = attendanceRecords.filter((r) => r.status === "PRESENT").length;
    const attendanceRate = totalRecords > 0 ? Math.round((presentCount / totalRecords) * 100) : 0;

    // Calculate average grade
    const allScores = cls.gradeTopics.flatMap((t) =>
      t.grades.filter((g) => g.score !== null).map((g) => (g.score! / t.maxScore) * 100)
    );
    const averageGrade = allScores.length > 0 ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : null;

    return {
      ...cls,
      stats: {
        studentCount: cls._count.enrollments,
        attendanceRate,
        averageGrade,
      },
    };
  });

  ipcMain.handle("classes:getWithStudents", async () => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) return [];
    return db.class.findMany({
      where: { userId: user.id, isActive: true },
      include: {
        enrollments: {
          include: { student: true },
        },
      },
      orderBy: { name: "asc" },
    });
  });
}
