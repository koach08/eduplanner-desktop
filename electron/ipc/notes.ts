import type { IpcMain } from "electron";
import { getPrisma, getDefaultUser } from "../database";

export function registerNotesIpc(ipcMain: IpcMain) {
  ipcMain.handle("notes:list", async () => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) return [];
    return db.note.findMany({
      where: { userId: user.id },
      orderBy: [{ isPinned: "desc" }, { updatedAt: "desc" }],
      include: {
        tags: true,
        links: {
          include: {
            student: { select: { id: true, firstName: true, lastName: true } },
            class: { select: { id: true, name: true } },
            lesson: { select: { id: true, title: true } },
          },
        },
      },
    });
  });

  ipcMain.handle("notes:create", async (_, data) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");

    const tags = (data.tags as string[] | undefined) || [];
    const links = (data.links as { linkType: string; studentId?: string; classId?: string; lessonId?: string }[] | undefined) || [];

    return db.note.create({
      data: {
        title: data.title || null,
        content: data.content,
        userId: user.id,
        tags: {
          create: tags.map((tag: string) => ({ tag })),
        },
        links: {
          create: links.map((link) => ({
            linkType: link.linkType,
            studentId: link.studentId || null,
            classId: link.classId || null,
            lessonId: link.lessonId || null,
          })),
        },
      },
      include: { tags: true, links: true },
    });
  });

  ipcMain.handle("notes:update", async (_, id: string, data) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");

    const updateData: Record<string, unknown> = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.content !== undefined) updateData.content = data.content;
    if (data.isPinned !== undefined) updateData.isPinned = data.isPinned;

    await db.note.updateMany({
      where: { id, userId: user.id },
      data: updateData,
    });

    if (data.tags) {
      await db.noteTag.deleteMany({ where: { noteId: id } });
      await Promise.all(
        (data.tags as string[]).map((tag) =>
          db.noteTag.create({ data: { noteId: id, tag } })
        )
      );
    }

    return db.note.findUnique({
      where: { id },
      include: { tags: true },
    });
  });

  ipcMain.handle("notes:delete", async (_, id: string) => {
    const db = getPrisma();
    const user = await getDefaultUser();
    if (!user) throw new Error("No user");
    await db.note.deleteMany({ where: { id, userId: user.id } });
    return { success: true };
  });
}
