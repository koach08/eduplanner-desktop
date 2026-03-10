import { contextBridge, ipcRenderer } from "electron";

const api = {
  students: {
    list: () => ipcRenderer.invoke("students:list"),
    get: (id: string) => ipcRenderer.invoke("students:get", id),
    create: (data: Record<string, unknown>) => ipcRenderer.invoke("students:create", data),
    update: (id: string, data: Record<string, unknown>) => ipcRenderer.invoke("students:update", id, data),
    delete: (id: string) => ipcRenderer.invoke("students:delete", id),
    importCsv: (rows: Record<string, string>[]) => ipcRenderer.invoke("students:importCsv", rows),
    getDetail: (id: string) => ipcRenderer.invoke("students:getDetail", id),
  },
  classes: {
    list: () => ipcRenderer.invoke("classes:list"),
    get: (id: string) => ipcRenderer.invoke("classes:get", id),
    create: (data: Record<string, unknown>) => ipcRenderer.invoke("classes:create", data),
    update: (id: string, data: Record<string, unknown>) => ipcRenderer.invoke("classes:update", id, data),
    delete: (id: string) => ipcRenderer.invoke("classes:delete", id),
    addStudent: (classId: string, studentId: string) => ipcRenderer.invoke("classes:addStudent", classId, studentId),
    removeStudent: (classId: string, studentId: string) => ipcRenderer.invoke("classes:removeStudent", classId, studentId),
    getWithStudents: () => ipcRenderer.invoke("classes:getWithStudents"),
    getDetail: (id: string) => ipcRenderer.invoke("classes:getDetail", id),
  },
  attendance: {
    get: (classId: string, date: string) => ipcRenderer.invoke("attendance:get", classId, date),
    save: (data: Record<string, unknown>) => ipcRenderer.invoke("attendance:save", data),
  },
  grades: {
    getTopics: () => ipcRenderer.invoke("grades:getTopics"),
    createTopic: (data: Record<string, unknown>) => ipcRenderer.invoke("grades:createTopic", data),
    saveScores: (topicId: string, scores: unknown[]) => ipcRenderer.invoke("grades:saveScores", topicId, scores),
  },
  lessons: {
    list: () => ipcRenderer.invoke("lessons:list"),
    create: (data: Record<string, unknown>) => ipcRenderer.invoke("lessons:create", data),
    update: (id: string, data: Record<string, unknown>) => ipcRenderer.invoke("lessons:update", id, data),
    delete: (id: string) => ipcRenderer.invoke("lessons:delete", id),
  },
  timetable: {
    list: () => ipcRenderer.invoke("timetable:list"),
    create: (data: Record<string, unknown>) => ipcRenderer.invoke("timetable:create", data),
    delete: (id: string) => ipcRenderer.invoke("timetable:delete", id),
  },
  tasks: {
    list: () => ipcRenderer.invoke("tasks:list"),
    create: (data: Record<string, unknown>) => ipcRenderer.invoke("tasks:create", data),
    update: (id: string, data: Record<string, unknown>) => ipcRenderer.invoke("tasks:update", id, data),
    delete: (id: string) => ipcRenderer.invoke("tasks:delete", id),
  },
  projects: {
    list: () => ipcRenderer.invoke("projects:list"),
    create: (data: Record<string, unknown>) => ipcRenderer.invoke("projects:create", data),
  },
  notes: {
    list: () => ipcRenderer.invoke("notes:list"),
    create: (data: Record<string, unknown>) => ipcRenderer.invoke("notes:create", data),
    update: (id: string, data: Record<string, unknown>) => ipcRenderer.invoke("notes:update", id, data),
    delete: (id: string) => ipcRenderer.invoke("notes:delete", id),
  },
  planner: {
    list: (start?: string, end?: string) => ipcRenderer.invoke("planner:list", start, end),
    create: (data: Record<string, unknown>) => ipcRenderer.invoke("planner:create", data),
    update: (id: string, data: Record<string, unknown>) => ipcRenderer.invoke("planner:update", id, data),
    delete: (id: string) => ipcRenderer.invoke("planner:delete", id),
  },
  settings: {
    getUser: () => ipcRenderer.invoke("settings:getUser"),
    updateUser: (data: Record<string, unknown>) => ipcRenderer.invoke("settings:updateUser", data),
    getDashboardStats: () => ipcRenderer.invoke("settings:getDashboardStats"),
    exportData: () => ipcRenderer.invoke("settings:exportData"),
    importData: (jsonData: string) => ipcRenderer.invoke("settings:importData", jsonData),
  },
};

contextBridge.exposeInMainWorld("api", api);

export type ElectronAPI = typeof api;
