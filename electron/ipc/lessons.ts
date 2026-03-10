import type { IpcMain } from "electron";
import { getPrisma, getDefaultUser } from "../database";

export function registerLessonsIpc(ipcMain: IpcMain) {
  ipcMain.handle("lessons:list", async () => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) return [];
    return db.lesson.findMany({
      where: { userId: user.id },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      include: {
        class: { select: { name: true, color: true } },
      },
    });
  });

  ipcMain.handle("lessons:create", async (_, data) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    return db.lesson.create({
      data: {
        title: data.title,
        classId: data.classId || null,
        objectives: data.objectives || null,
        materials: data.materials || null,
        procedure: data.procedure || null,
        reflection: data.reflection || null,
        unitName: data.unitName || null,
        duration: data.duration ? Number(data.duration) : null,
        date: data.date ? new Date(data.date) : null,
        status: data.status || "DRAFT",
        userId: user.id,
      },
    });
  });

  ipcMain.handle("lessons:update", async (_, id: string, data) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");

    const updateData: Record<string, unknown> = { ...data };
    if (data.date) updateData.date = new Date(data.date);
    if (data.duration) updateData.duration = Number(data.duration);

    await db.lesson.updateMany({
      where: { id, userId: user.id },
      data: updateData,
    });
    return db.lesson.findUnique({ where: { id } });
  });

  ipcMain.handle("lessons:delete", async (_, id: string) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    await db.lesson.deleteMany({ where: { id, userId: user.id } });
    return { success: true };
  });
}
