import type { IpcMain } from "electron";
import { getPrisma, getDefaultUser } from "../database";

export function registerGradesIpc(ipcMain: IpcMain) {
  ipcMain.handle("grades:getTopics", async () => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) return [];
    return db.gradeTopic.findMany({
      where: { userId: user.id },
      orderBy: { sortOrder: "asc" },
      include: {
        class: { select: { name: true, color: true } },
        grades: {
          include: {
            student: { select: { firstName: true, lastName: true } },
          },
        },
      },
    });
  });

  ipcMain.handle("grades:createTopic", async (_, data) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    return db.gradeTopic.create({
      data: {
        classId: data.classId,
        name: data.name,
        maxScore: data.maxScore || 100,
        weight: data.weight || 1,
        category: data.category || null,
        date: data.date ? new Date(data.date) : null,
        userId: user.id,
      },
    });
  });

  ipcMain.handle("grades:saveScores", async (_, topicId: string, scores: { studentId: string; score: number | null }[]) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");

    const results = await Promise.all(
      scores.map((s) =>
        db.grade.upsert({
          where: {
            gradeTopicId_studentId: {
              gradeTopicId: topicId,
              studentId: s.studentId,
            },
          },
          update: { score: s.score },
          create: {
            userId: user.id,
            gradeTopicId: topicId,
            studentId: s.studentId,
            score: s.score,
          },
        })
      )
    );
    return results;
  });
}
