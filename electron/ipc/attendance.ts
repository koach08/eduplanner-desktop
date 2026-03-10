import type { IpcMain } from "electron";
import { getPrisma, getDefaultUser } from "../database";

export function registerAttendanceIpc(ipcMain: IpcMain) {
  ipcMain.handle("attendance:get", async (_, classId: string, date: string) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) return [];
    return db.attendanceRecord.findMany({
      where: {
        userId: user.id,
        classId,
        date: new Date(date),
      },
      include: { student: true },
      orderBy: { student: { lastName: "asc" } },
    });
  });

  ipcMain.handle("attendance:save", async (_, data) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");

    const { classId, date, records } = data as {
      classId: string;
      date: string;
      records: { studentId: string; status: string; note?: string }[];
    };
    const dateObj = new Date(date);

    const results = await Promise.all(
      records.map((record) =>
        db.attendanceRecord.upsert({
          where: {
            classId_studentId_date: {
              classId,
              studentId: record.studentId,
              date: dateObj,
            },
          },
          update: { status: record.status, note: record.note },
          create: {
            userId: user.id,
            classId,
            studentId: record.studentId,
            date: dateObj,
            status: record.status,
            note: record.note,
          },
        })
      )
    );

    return results;
  });
}
