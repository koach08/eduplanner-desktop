import type { IpcMain } from "electron";
import { getPrisma, getDefaultUser } from "../database";

export function registerStudentsIpc(ipcMain: IpcMain) {
  ipcMain.handle("students:list", async () => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) return [];
    return db.student.findMany({
      where: { userId: user.id, isActive: true },
      orderBy: { lastName: "asc" },
      include: {
        _count: { select: { classEnrollments: true } },
      },
    });
  });

  ipcMain.handle("students:get", async (_, id: string) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) return null;
    return db.student.findFirst({
      where: { id, userId: user.id },
      include: {
        classEnrollments: { include: { class: true } },
        grades: { include: { gradeTopic: true } },
      },
    });
  });

  ipcMain.handle("students:create", async (_, data) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    return db.student.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email || null,
        studentId: data.studentId || null,
        notes: data.notes || null,
        userId: user.id,
      },
    });
  });

  ipcMain.handle("students:update", async (_, id: string, data) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    await db.student.updateMany({
      where: { id, userId: user.id },
      data,
    });
    return db.student.findUnique({ where: { id } });
  });

  ipcMain.handle("students:delete", async (_, id: string) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    await db.student.updateMany({
      where: { id, userId: user.id },
      data: { isActive: false },
    });
    return { success: true };
  });

  ipcMain.handle("students:importCsv", async (_, rows: { firstName: string; lastName: string; email?: string; studentId?: string }[]) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");

    let created = 0;
    for (const row of rows) {
      await db.student.create({
        data: {
          firstName: row.firstName,
          lastName: row.lastName,
          email: row.email || null,
          studentId: row.studentId || null,
          userId: user.id,
        },
      });
      created++;
    }
    return { success: true, count: created };
  });

  ipcMain.handle("students:getDetail", async (_, id: string) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) return null;

    const student = await db.student.findFirst({
      where: { id, userId: user.id },
      include: {
        classEnrollments: { include: { class: true } },
        grades: { include: { gradeTopic: { include: { class: true } } } },
        attendanceRecords: {
          orderBy: { date: "desc" },
          take: 50,
          include: { class: true },
        },
        noteLinks: {
          include: { note: { include: { tags: true } } },
        },
      },
    });

    if (!student) return null;

    const totalAttendance = await db.attendanceRecord.count({
      where: { studentId: id, userId: user.id },
    });
    const presentCount = await db.attendanceRecord.count({
      where: { studentId: id, userId: user.id, status: "PRESENT" },
    });

    return {
      ...student,
      attendanceStats: {
        total: totalAttendance,
        present: presentCount,
        rate: totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0,
      },
    };
  });
}
