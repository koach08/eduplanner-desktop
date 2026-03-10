import type { IpcMain } from "electron";
import { getPrisma, getDefaultUser } from "../database";

export function registerTasksIpc(ipcMain: IpcMain) {
  ipcMain.handle("tasks:list", async () => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) return [];
    return db.task.findMany({
      where: { userId: user.id },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: {
        project: { select: { name: true, color: true } },
      },
    });
  });

  ipcMain.handle("tasks:create", async (_, data) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    return db.task.create({
      data: {
        title: data.title,
        description: data.description || null,
        projectId: data.projectId || null,
        priority: data.priority || "MEDIUM",
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        userId: user.id,
      },
    });
  });

  ipcMain.handle("tasks:update", async (_, id: string, data) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");

    const updateData: Record<string, unknown> = { ...data };
    if (data.dueDate) updateData.dueDate = new Date(data.dueDate);
    if (data.status === "DONE") updateData.completedAt = new Date();
    if (data.status === "TODO") updateData.completedAt = null;

    await db.task.updateMany({
      where: { id, userId: user.id },
      data: updateData,
    });
    return db.task.findUnique({ where: { id } });
  });

  ipcMain.handle("tasks:delete", async (_, id: string) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    await db.task.deleteMany({ where: { id, userId: user.id } });
    return { success: true };
  });

  // Projects
  ipcMain.handle("projects:list", async () => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) return [];
    return db.project.findMany({
      where: { userId: user.id, isArchived: false },
      orderBy: { name: "asc" },
    });
  });

  ipcMain.handle("projects:create", async (_, data) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    return db.project.create({
      data: {
        name: data.name,
        description: data.description || null,
        color: data.color || null,
        userId: user.id,
      },
    });
  });
}
