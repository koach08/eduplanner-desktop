import type { IpcMain } from "electron";
import { getPrisma, getDefaultUser } from "../database";

export function registerSettingsIpc(ipcMain: IpcMain) {
  ipcMain.handle("settings:getUser", async () => {
    return getDefaultUser();
  });

  ipcMain.handle("settings:updateUser", async (_, data) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    const updateData: Record<string, unknown> = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.locale !== undefined) updateData.locale = data.locale;
    if (data.institutionType !== undefined) updateData.institutionType = data.institutionType;
    if (data.terminology !== undefined) updateData.terminology = data.terminology;

    return db.user.update({
      where: { id: user.id },
      data: updateData,
    });
  });

  ipcMain.handle("settings:getDashboardStats", async () => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [totalStudents, totalClasses, todayAttendance, upcomingTasks, recentNotes] =
      await Promise.all([
        db.student.count({ where: { userId: user.id, isActive: true } }),
        db.class.count({ where: { userId: user.id, isActive: true } }),
        db.attendanceRecord.count({
          where: {
            userId: user.id,
            date: { gte: today, lt: tomorrow },
            status: "PRESENT",
          },
        }),
        db.task.findMany({
          where: {
            userId: user.id,
            status: { in: ["TODO", "IN_PROGRESS"] },
          },
          orderBy: { dueDate: "asc" },
          take: 5,
          include: { project: { select: { name: true } } },
        }),
        db.note.findMany({
          where: { userId: user.id },
          orderBy: { updatedAt: "desc" },
          take: 5,
          include: { tags: true },
        }),
      ]);

    return {
      totalStudents,
      totalClasses,
      todayAttendance,
      upcomingTasks,
      recentNotes,
    };
  });

  ipcMain.handle("settings:exportData", async () => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");

    const data = {
      user: await db.user.findFirst({ where: { id: user.id } }),
      students: await db.student.findMany({ where: { userId: user.id } }),
      classes: await db.class.findMany({ where: { userId: user.id } }),
      classEnrollments: await db.classEnrollment.findMany({
        where: { class: { userId: user.id } },
      }),
      attendanceRecords: await db.attendanceRecord.findMany({ where: { userId: user.id } }),
      gradeTopics: await db.gradeTopic.findMany({ where: { userId: user.id } }),
      grades: await db.grade.findMany({ where: { userId: user.id } }),
      lessons: await db.lesson.findMany({ where: { userId: user.id } }),
      timetableSlots: await db.timetableSlot.findMany({ where: { userId: user.id } }),
      projects: await db.project.findMany({ where: { userId: user.id } }),
      tasks: await db.task.findMany({ where: { userId: user.id } }),
      notes: await db.note.findMany({
        where: { userId: user.id },
        include: { tags: true },
      }),
      plannerEvents: await db.plannerEvent.findMany({ where: { userId: user.id } }),
      exportedAt: new Date().toISOString(),
    };

    return JSON.stringify(data, null, 2);
  });

  ipcMain.handle("settings:importData", async (_, jsonData: string) => {
    // Import is a complex operation - for now return a placeholder
    // Full implementation would parse JSON and insert all records
    return { success: true, message: "Import not yet implemented" };
  });
}
