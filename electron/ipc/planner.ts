import type { IpcMain } from "electron";
import { getPrisma, getDefaultUser } from "../database";

export function registerPlannerIpc(ipcMain: IpcMain) {
  ipcMain.handle("planner:list", async (_, start?: string, end?: string) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) return [];

    const where: Record<string, unknown> = { userId: user.id };
    if (start && end) {
      where.date = { gte: new Date(start), lte: new Date(end) };
    }

    return db.plannerEvent.findMany({
      where,
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
      include: { class: { select: { name: true, color: true } } },
    });
  });

  ipcMain.handle("planner:create", async (_, data) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    return db.plannerEvent.create({
      data: {
        title: data.title,
        description: data.description || null,
        date: new Date(data.date),
        startTime: data.startTime || null,
        endTime: data.endTime || null,
        isAllDay: data.isAllDay || false,
        eventType: data.eventType || "EVENT",
        color: data.color || null,
        classId: data.classId || null,
        userId: user.id,
      },
    });
  });

  ipcMain.handle("planner:update", async (_, id: string, data) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");

    const updateData: Record<string, unknown> = { ...data };
    if (data.date) updateData.date = new Date(data.date);

    await db.plannerEvent.updateMany({
      where: { id, userId: user.id },
      data: updateData,
    });
    return db.plannerEvent.findUnique({ where: { id } });
  });

  ipcMain.handle("planner:delete", async (_, id: string) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    await db.plannerEvent.deleteMany({ where: { id, userId: user.id } });
    return { success: true };
  });
}
