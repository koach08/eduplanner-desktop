export interface ElectronAPI {
  students: {
    list: () => Promise<unknown[]>;
    get: (id: string) => Promise<unknown>;
    create: (data: Record<string, unknown>) => Promise<unknown>;
    update: (id: string, data: Record<string, unknown>) => Promise<unknown>;
    delete: (id: string) => Promise<unknown>;
    importCsv: (rows: Record<string, string>[]) => Promise<{ success: boolean; count: number }>;
    getDetail: (id: string) => Promise<unknown>;
  };
  classes: {
    list: () => Promise<unknown[]>;
    get: (id: string) => Promise<unknown>;
    create: (data: Record<string, unknown>) => Promise<unknown>;
    update: (id: string, data: Record<string, unknown>) => Promise<unknown>;
    delete: (id: string) => Promise<unknown>;
    addStudent: (classId: string, studentId: string) => Promise<unknown>;
    removeStudent: (classId: string, studentId: string) => Promise<unknown>;
    getWithStudents: () => Promise<unknown[]>;
    getDetail: (id: string) => Promise<unknown>;
  };
  attendance: {
    get: (classId: string, date: string) => Promise<unknown[]>;
    save: (data: Record<string, unknown>) => Promise<unknown>;
  };
  grades: {
    getTopics: () => Promise<unknown[]>;
    createTopic: (data: Record<string, unknown>) => Promise<unknown>;
    saveScores: (topicId: string, scores: unknown[]) => Promise<unknown>;
  };
  lessons: {
    list: () => Promise<unknown[]>;
    create: (data: Record<string, unknown>) => Promise<unknown>;
    update: (id: string, data: Record<string, unknown>) => Promise<unknown>;
    delete: (id: string) => Promise<unknown>;
  };
  timetable: {
    list: () => Promise<unknown[]>;
    create: (data: Record<string, unknown>) => Promise<unknown>;
    delete: (id: string) => Promise<unknown>;
  };
  tasks: {
    list: () => Promise<unknown[]>;
    create: (data: Record<string, unknown>) => Promise<unknown>;
    update: (id: string, data: Record<string, unknown>) => Promise<unknown>;
    delete: (id: string) => Promise<unknown>;
  };
  projects: {
    list: () => Promise<unknown[]>;
    create: (data: Record<string, unknown>) => Promise<unknown>;
  };
  notes: {
    list: () => Promise<unknown[]>;
    create: (data: Record<string, unknown>) => Promise<unknown>;
    update: (id: string, data: Record<string, unknown>) => Promise<unknown>;
    delete: (id: string) => Promise<unknown>;
  };
  planner: {
    list: (start?: string, end?: string) => Promise<unknown[]>;
    create: (data: Record<string, unknown>) => Promise<unknown>;
    update: (id: string, data: Record<string, unknown>) => Promise<unknown>;
    delete: (id: string) => Promise<unknown>;
  };
  settings: {
    getUser: () => Promise<{ id: string; name: string; locale: string; institutionType: string; terminology: string | null } | null>;
    updateUser: (data: Record<string, unknown>) => Promise<unknown>;
    getDashboardStats: () => Promise<unknown>;
    exportData: () => Promise<string>;
    importData: (jsonData: string) => Promise<unknown>;
  };
}

declare global {
  interface Window {
    api: ElectronAPI;
  }
}
