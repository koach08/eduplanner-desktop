import type { IpcMain } from "electron";
import { getPrisma, getDefaultUser } from "../database";

export function registerTimetableIpc(ipcMain: IpcMain) {
  ipcMain.handle("timetable:list", async () => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) return [];
    return db.timetableSlot.findMany({
      where: { userId: user.id },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
      include: {
        class: { select: { name: true, color: true } },
      },
    });
  });

  ipcMain.handle("timetable:create", async (_, data) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    return db.timetableSlot.create({
      data: {
        classId: data.classId || null,
        dayOfWeek: data.dayOfWeek,
        startTime: data.startTime,
        endTime: data.endTime,
        room: data.room || null,
        label: data.label || null,
        color: data.color || null,
        userId: user.id,
      },
    });
  });

  ipcMain.handle("timetable:delete", async (_, id: string) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    await db.timetableSlot.deleteMany({ where: { id, userId: user.id } });
    return { success: true };
  });
}
